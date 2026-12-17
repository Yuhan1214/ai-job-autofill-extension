/**
 * Resume Parser — Upload resume (PDF/DOCX/MD/TXT) → Extract text → AI parse (via multi-protocol client + PII masking) → Structured data
 */
(function (root) {
  'use strict';

  // Configure PDF.js worker without inline <script> (MV3 CSP compliant)
  if (typeof pdfjsLib !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = '../lib/pdf.worker.min.js';
  }

  // ============ Text Extraction ============

  async function extractTextFromPDF(file) {
    if (typeof pdfjsLib === 'undefined') {
      throw new Error('PDF 解析组件未加载');
    }
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const pages = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const text = content.items.map(item => item.str).join(' ');
      pages.push(text);
    }
    return pages.join('\n');
  }

  function extractTextFromTxt(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  }

  async function extractTextFromFile(file) {
    const ext = file.name.split('.').pop().toLowerCase();
    if (ext === 'pdf') return extractTextFromPDF(file);
    if (ext === 'txt' || ext === 'md' || ext === 'markdown') return extractTextFromTxt(file);
    if (ext === 'docx') {
      const arrayBuffer = await file.arrayBuffer();
      return extractDocxText(arrayBuffer);
    }
    if (ext === 'doc') {
      throw new Error('暂不支持旧版 .doc 二进制格式，请另存为 .docx 或 .pdf 后上传');
    }
    throw new Error('不支持的文件格式，请上传 PDF、DOCX、MD 或 TXT');
  }

  /**
   * Decompress raw deflate bytes using native DecompressionStream (Chrome 80+ / Node 18+).
   */
  async function inflateRawBytes(compressedBytes) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('当前环境不支持 DecompressionStream');
    }
    const ds = new DecompressionStream('deflate-raw');
    const writer = ds.writable.getWriter();
    writer.write(compressedBytes);
    writer.close();
    const reader = ds.readable.getReader();
    const chunks = [];
    let total = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      chunks.push(value);
      total += value.byteLength;
    }
    const merged = new Uint8Array(total);
    let offset = 0;
    for (const c of chunks) {
      merged.set(c, offset);
      offset += c.byteLength;
    }
    return merged;
  }

  function decodeXmlEntities(str) {
    return String(str || '')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n, 10)))
      .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
  }

  function docxXmlToText(xml) {
    const withBreaks = String(xml || '')
      .replace(/<w:tab[^>]*\/>/gi, '\t')
      .replace(/<w:br[^>]*\/>/gi, '\n')
      .replace(/<\/w:p>/gi, '\n')
      .replace(/<\/w:tr>/gi, '\n')
      .replace(/<\/w:tc>/gi, '  ');
    const stripped = withBreaks.replace(/<[^>]+>/g, '');
    return decodeXmlEntities(stripped)
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  /**
   * Zero-dependency ZIP parser for .docx (reads Central Directory / Local File Headers)
   * Locates word/document.xml, extracts & inflates it, and returns clean plain text.
   */
  async function extractDocxText(arrayBuffer) {
    const bytes = arrayBuffer instanceof Uint8Array ? arrayBuffer : new Uint8Array(arrayBuffer);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const dec = new TextDecoder('utf-8');

    // Locate End of Central Directory record (signature 0x06054b50)
    let eocdOffset = -1;
    const minOff = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= minOff; i--) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocdOffset = i;
        break;
      }
    }

    const xmlContents = [];

    if (eocdOffset !== -1) {
      const cdOffset = view.getUint32(eocdOffset + 16, true);
      const totalEntries = view.getUint16(eocdOffset + 10, true);
      let ptr = cdOffset;

      for (let idx = 0; idx < totalEntries && ptr + 46 <= bytes.length; idx++) {
        if (view.getUint32(ptr, true) !== 0x02014b50) break;
        const method = view.getUint16(ptr + 10, true);
        const compSize = view.getUint32(ptr + 20, true);
        const nameLen = view.getUint16(ptr + 28, true);
        const extraLen = view.getUint16(ptr + 30, true);
        const commentLen = view.getUint16(ptr + 32, true);
        const localHeaderOffset = view.getUint32(ptr + 42, true);
        const fileName = dec.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
        ptr += 46 + nameLen + extraLen + commentLen;

        if (fileName === 'word/document.xml' || /^word\/(header|footer)\d*\.xml$/i.test(fileName)) {
          if (localHeaderOffset + 30 > bytes.length) continue;
          if (view.getUint32(localHeaderOffset, true) !== 0x04034b50) continue;
          const lhNameLen = view.getUint16(localHeaderOffset + 26, true);
          const lhExtraLen = view.getUint16(localHeaderOffset + 28, true);
          const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
          const compData = bytes.subarray(dataStart, dataStart + compSize);

          let rawBytes = null;
          if (method === 0) {
            rawBytes = compData;
          } else if (method === 8) {
            rawBytes = await inflateRawBytes(compData);
          }
          if (rawBytes) {
            xmlContents.push({ name: fileName, text: docxXmlToText(dec.decode(rawBytes)) });
          }
        }
      }
    } else {
      // Fallback: scan local file headers (0x04034b50) directly if EOCD is missing
      let ptr = 0;
      while (ptr + 30 <= bytes.length) {
        if (view.getUint32(ptr, true) !== 0x04034b50) { ptr++; continue; }
        const method = view.getUint16(ptr + 8, true);
        const compSize = view.getUint32(ptr + 18, true);
        const nameLen = view.getUint16(ptr + 26, true);
        const extraLen = view.getUint16(ptr + 28, true);
        const fileName = dec.decode(bytes.subarray(ptr + 30, ptr + 30 + nameLen));
        const dataStart = ptr + 30 + nameLen + extraLen;
        if (compSize > 0 && dataStart + compSize <= bytes.length) {
          if (fileName === 'word/document.xml') {
            const compData = bytes.subarray(dataStart, dataStart + compSize);
            const rawBytes = method === 0 ? compData : (method === 8 ? await inflateRawBytes(compData) : null);
            if (rawBytes) xmlContents.push({ name: fileName, text: docxXmlToText(dec.decode(rawBytes)) });
          }
          ptr = dataStart + compSize;
        } else {
          ptr += 4;
        }
      }
    }

    // Put document.xml first, then headers/footers
    xmlContents.sort((a, b) => (a.name === 'word/document.xml' ? -1 : b.name === 'word/document.xml' ? 1 : 0));
    const joined = xmlContents.map(x => x.text).filter(Boolean).join('\n');
    if (!joined) {
      throw new Error('DOCX 解析失败或文档内容为空，建议转为 PDF 或直接粘贴文本');
    }
    return joined;
  }

  // ============ LLM Parsing ============

  const RESUME_PARSE_PROMPT = `你是一个精确的中英文简历解析器。请将以下简历文本解析为结构化 JSON。

## 严格分类规则（最重要！）

### 工作/实习经历 (works) 的判定标准：
- 提到了 **公司/企业/机构名称** + **职位/岗位**
- 有明确的 **入职/离职时间**
- 描述的是在某个 **组织中担任的角色和工作内容**
- "实习/Intern"出现 → 归类为实习 (workType: "实习")
- 没有"实习"但有公司 → 归类为全职 (workType: "全职")

### 项目经历 (projects) 的判定标准：
- 以 **项目名称** 为主体（不以公司为主体）
- 描述的是某个 **具体项目的技术实现、成果**
- 可能提到技术栈、项目背景、个人贡献
- 即使在实习期间做的项目，如果简历中放在"项目经历"板块，也归为项目

### 关键区分原则：
- 同一段经历如果同时有公司名和项目名 → 看简历原文的**板块标题**来判断
- 每一段独立的经历都要提取，**绝对不能合并或遗漏**
- 注意：敏感信息可能已脱敏为 [PHONE]、[EMAIL]、[ID_CARD] 占位符，请原样保留这些占位符！

## 输出 JSON Schema（严格遵守，空值用空字符串）：

{
  "name": "姓名",
  "firstName": "英文名/名(选填)",
  "lastName": "英文姓/姓(选填)",
  "gender": "性别(男/女)",
  "birthday": "YYYY-MM-DD",
  "idCard": "身份证号",
  "phone": "手机号",
  "email": "邮箱",
  "city": "现居城市",
  "address": "详细地址",
  "ethnicity": "民族",
  "nationality": "国籍",
  "hometown": "籍贯",
  "hukou": "户口所在地",
  "height": "身高cm",
  "weight": "体重kg",
  "politicalStatus": "政治面貌",
  "maritalStatus": "婚姻状况",
  "expectedJob": "期望职位",
  "expectedSalary": "期望薪资",
  "workYears": "工作年限",
  "industry": "期望行业",
  "skills": "技能特长（逗号分隔）",
  "englishLevel": "英语水平(CET-4/CET-6/TEM-4/TEM-8/IELTS/TOEFL等)",
  "englishScore": "英语成绩分数",
  "otherLanguage": "其他语言",
  "computerLevel": "计算机等级",
  "selfEvaluation": "自我评价",
  "website": "个人网站/GitHub",
  "wechat": "微信号",
  "qq": "QQ号",
  "linkedin": "LinkedIn",
  "educations": [
    {
      "school": "学校全称",
      "degree": "学历(高中/大专/本科/硕士/博士)",
      "major": "专业",
      "gpa": "GPA",
      "startDate": "YYYY-MM",
      "endDate": "YYYY-MM 或 至今",
      "description": "在校经历/奖学金/社团"
    }
  ],
  "works": [
    {
      "company": "公司全称",
      "jobTitle": "职位名称",
      "workType": "全职/实习/兼职",
      "startDate": "YYYY-MM",
      "endDate": "YYYY-MM 或 至今",
      "description": "工作描述（保留原文要点）"
    }
  ],
  "projects": [
    {
      "projectName": "项目名称",
      "role": "担任角色",
      "startDate": "YYYY-MM",
      "endDate": "YYYY-MM 或 至今",
      "description": "项目描述（保留原文要点）",
      "link": "项目链接"
    }
  ],
  "competitions": [
    {
      "competitionName": "竞赛/荣誉名称",
      "awardLevel": "获奖等级",
      "awardDate": "YYYY-MM",
      "issuer": "颁发机构",
      "description": "描述"
    }
  ],
  "certificates": [
    {
      "certName": "证书名称",
      "certDate": "YYYY-MM",
      "certIssuer": "颁发机构",
      "certNo": "证书编号"
    }
  ]
}

## 注意事项：
1. 只输出 JSON，不要任何其他文字
2. 简历中没有的信息用空字符串 ""
3. 日期尽量转为 YYYY-MM-DD 或 YYYY-MM 格式
4. 每一段独立的经历都必须单独提取为一个条目
5. 保留原文的关键信息，不要过度压缩描述

---

简历文本：
`;

  async function parseResumeWithLLM(text, profile) {
    const api = globalThis.browser || globalThis.chrome;
    const truncated = String(text || '').substring(0, 14000);

    // Primary path: delegate to background.js so PII masking + multi-protocol client are used uniformly
    if (api && api.runtime && api.runtime.sendMessage) {
      const resp = await new Promise((resolve) => {
        api.runtime.sendMessage(
          {
            action: 'aiParseResume',
            text: truncated,
            promptPrefix: RESUME_PARSE_PROMPT,
            profile: profile || null,
          },
          (r) => {
            if (api.runtime.lastError) {
              resolve({ ok: false, error: api.runtime.lastError.message });
              return;
            }
            resolve(r || { ok: false, error: '后台未响应' });
          }
        );
      });
      if (resp && resp.ok && resp.data) return resp.data;
      throw new Error((resp && resp.error) || 'AI 解析失败');
    }

    // Fallback path: direct call via __RF_AI_CLIENT__
    const AI = root.__RF_AI_CLIENT__;
    const PII = root.__RF_PII_MASKER__;
    if (!AI) throw new Error('AI 客户端未加载');
    const { maskedText, maskMap } = PII ? PII.maskTextForAI(truncated, null, true) : { maskedText: truncated, maskMap: {} };
    const { data } = await AI.callAIJson(
      profile,
      [
        { role: 'system', content: '你是一个精确的中英文简历解析器，只输出 JSON。' },
        { role: 'user', content: RESUME_PARSE_PROMPT + maskedText },
      ],
      { maxTokens: 4096, temperature: 0.1 }
    );
    return PII ? PII.unmaskObject(data, maskMap) : data;
  }

  // Keep global compatibility for popup.js
  root.extractTextFromFile = extractTextFromFile;
  root.extractDocxText = extractDocxText;
  root.parseResumeWithLLM = parseResumeWithLLM;
  root.RESUME_PARSE_PROMPT = RESUME_PARSE_PROMPT;

  const exported = {
    extractTextFromFile,
    extractDocxText,
    docxXmlToText,
    parseResumeWithLLM,
  };
  root.__RF_RESUME_PARSER__ = exported;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
