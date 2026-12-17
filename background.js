// Background service worker — Edge & Chrome MV3 compatible
const api = globalThis.browser || globalThis.chrome;

importScripts('lib/pii-masker.js', 'lib/ai-client.js');

const AI = globalThis.__RF_AI_CLIENT__;
const PII = globalThis.__RF_PII_MASKER__;

function ensureSidePanelBehavior() {
  if (api.sidePanel && api.sidePanel.setPanelBehavior) {
    api.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
  }
}
ensureSidePanelBehavior();

api.runtime.onInstalled.addListener(() => {
  console.log('AI Job Autofill v2.2 installed');
  ensureSidePanelBehavior();
});

if (api.action && api.action.onClicked && api.sidePanel && api.sidePanel.open) {
  api.action.onClicked.addListener((tab) => {
    if (tab && tab.windowId) {
      api.sidePanel.open({ windowId: tab.windowId }).catch(() => {});
    }
  });
}

async function getActiveResumeData() {
  const store = await api.storage.local.get(['resumeProfilesV2', 'activeResumeProfileId', 'resumeData']);
  const profiles = Array.isArray(store.resumeProfilesV2) ? store.resumeProfilesV2 : [];
  if (profiles.length > 0) {
    const active = profiles.find(p => p.id === store.activeResumeProfileId) || profiles[0];
    if (active && active.data) return active.data;
  }
  return store.resumeData || {};
}

async function getAISettingsAndProfile() {
  const store = await api.storage.local.get(['apiProfiles', 'activeApiProfileId', 'llmSettings']);
  const settings = store.llmSettings || {};
  const profile = AI.getActiveProfileFromStorage(store);
  const piiMaskingEnabled = settings.piiMaskingEnabled !== false; // default true
  return { settings, profile, piiMaskingEnabled };
}

function isProfileUsable(profile) {
  if (!profile) return false;
  try {
    const cfg = AI.resolveProfile(profile);
    return !!cfg.baseUrl && (!!cfg.apiKey || cfg.allowEmptyKey);
  } catch (e) {
    return false;
  }
}

// Keyboard shortcut: Alt+Shift+F to fill current page
api.commands.onCommand.addListener(async (command) => {
  if (command !== 'fill-form') return;

  const [tab] = await api.tabs.query({ active: true, currentWindow: true });
  if (!tab) return;

  const resumeData = await getActiveResumeData();
  if (!resumeData || Object.keys(resumeData).length === 0) return;

  try {
    await api.scripting.executeScript({
      target: { tabId: tab.id, allFrames: true },
      files: ['content/adapters.js', 'content/primitives.js', 'content/content.js']
    });
  } catch (e) {}

  api.tabs.sendMessage(tab.id, { action: 'fillForm', data: resumeData });
});

// ============ Message Router ============

api.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || !msg.action) return false;

  if (msg.action === 'autoRecordSubmit') {
    handleAutoRecord(msg.data);
    return true;
  }
  if (msg.action === 'testAIConnection') {
    handleTestAIConnection(msg.profile).then(sendResponse).catch(err => sendResponse({ ok: false, error: err.message }));
    return true;
  }
  if (msg.action === 'aiParseResume') {
    handleAIParseResume(msg).then(sendResponse).catch(err => sendResponse({ ok: false, error: err.message }));
    return true;
  }
  if (msg.action === 'aiPureFillPage') {
    handleAIPureFillPage(msg).then(sendResponse).catch(err => sendResponse({ ok: false, error: err.message, fills: [] }));
    return true;
  }
  if (msg.action === 'llmExtractPageInfo') {
    llmExtractPageInfo(msg.snippet).then(info => sendResponse(info)).catch(() => sendResponse(null));
    return true;
  }
  if (msg.action === 'llmMapFields') {
    llmMapFields(msg).then(r => sendResponse(r)).catch(() => sendResponse({ mappings: [] }));
    return true;
  }
  if (msg.action === 'llmDraftAnswer') {
    llmDraftAnswer(msg).then(r => sendResponse(r)).catch(() => sendResponse({ answer: '' }));
    return true;
  }
  return false;
});

async function handleTestAIConnection(overrideProfile) {
  const { profile } = await getAISettingsAndProfile();
  const target = overrideProfile || profile;
  if (!target) return { ok: false, error: '尚未配置 AI API' };
  return AI.testConnection(target);
}

// ============ AI Resume Text -> Structured JSON ============

async function handleAIParseResume(msg) {
  const { profile, piiMaskingEnabled } = await getAISettingsAndProfile();
  const targetProfile = msg.profile || profile;
  if (!isProfileUsable(targetProfile)) {
    return { ok: false, error: '请先配置并保存有效的 AI API（或使用本地解析）' };
  }

  const rawText = String(msg.text || '').substring(0, 14000);
  const { maskedText, maskMap } = PII.maskTextForAI(rawText, null, piiMaskingEnabled);

  const systemPrompt = '你是一个精确的中英文简历解析引擎。只输出严格合法的 JSON，不要任何 Markdown 说明或额外文字。';
  const userPrompt = String(msg.promptPrefix || '') + maskedText;

  const { data } = await AI.callAIJson(
    targetProfile,
    [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    { maxTokens: 4096, temperature: 0.1 }
  );

  const restored = PII.unmaskObject(data, maskMap);
  return { ok: true, data: restored, masked: piiMaskingEnabled };
}

// ============ Pure-AI Full-Page Fill ============

const PURE_AI_SYSTEM_PROMPT = `你是求职招聘网申表单的智能自动填写引擎。你会收到：
1) 当前网页的职位上下文（如有公司名、职位名、JD片段）
2) 网页上提取的待填表单控件列表（每个控件带 fieldIndex、tag、type、label、section、name/id、options 候选项、当前值）
3) 求职者的结构化简历档案（注意：敏感信息可能已脱敏为 [PHONE]、[EMAIL]、[ID_CARD]、[ADDRESS] 等占位符，如需填入对应字段，请原样保留这些占位符！）

严格规则：
1. 只能填写你从简历中能直接对应或合理推理的值；不确定的字段宁可不返回，禁止胡编经历。
2. 如果是 <select>、radio 或给出了 options 列表的自定义下拉框，value 必须严格匹配 options 中最接近的某一项文本（或直接输出可匹配的文本）。
3. 日期控件请按页面常见格式输出（如 YYYY-MM-DD 或 YYYY-MM；若控件 placeholder 提示格式则按其格式）。
4. 若某块是第 2 段教育/工作/项目经历，请结合控件的 section 和排序位置对应到 educations[1]/works[1]/projects[1] 等对应条目。
5. 如果简历顶层或各经历条目中含有 customFields（用户自定义字段，如“项目最终结果”、“小红书账号”、“亲友信息”等），请一并对照页面控件 label 填入最匹配的自定义字段值。
6. 若是开放性问答题（如“为什么申请本岗位/自我介绍/个人优势”），结合简历与页面 JD 用第一人称撰写真诚、具体、不空洞的 100~220 字草稿，并将 confidence 设为 "medium"。
7. 严禁为搜索框、验证码、推荐码/邀请码生成值。
8. confidence 取值：
   - "high"：简历里有明确直接对应值（如姓名、学校、公司、脱敏占位符 [PHONE] 等）
   - "medium"：AI 推理映射、选项对齐或撰写的开放题草稿

只返回严格 JSON：
{"fills":[{"fieldIndex":0,"value":"...","confidence":"high","reason":"简要原因"}]}`;

async function handleAIPureFillPage(msg) {
  const { profile, piiMaskingEnabled } = await getAISettingsAndProfile();
  if (!isProfileUsable(profile)) {
    return { ok: false, error: '未配置可用的 AI API', fills: [] };
  }

  const fields = Array.isArray(msg.fields) ? msg.fields.slice(0, 90) : [];
  if (fields.length === 0) return { ok: true, fills: [] };

  const resume = msg.resume || (await getActiveResumeData());
  const { maskedResume, maskMap } = PII.maskResumeForAI(resume, piiMaskingEnabled);

  const userPrompt = JSON.stringify({
    pageContext: msg.pageContext || {},
    resume: maskedResume,
    fields,
  });

  const { data } = await AI.callAIJson(
    profile,
    [
      { role: 'system', content: PURE_AI_SYSTEM_PROMPT },
      { role: 'user', content: userPrompt },
    ],
    { maxTokens: 3200, temperature: 0.1 }
  );

  const rawFills = Array.isArray(data && data.fills) ? data.fills : [];
  const validIndexSet = new Set(fields.map(f => f.fieldIndex));
  const fills = [];

  for (const item of rawFills) {
    if (!item || typeof item.fieldIndex !== 'number' || !validIndexSet.has(item.fieldIndex)) continue;
    if (item.value === undefined || item.value === null || String(item.value).trim() === '') continue;
    const restoredVal = PII.unmaskValue(String(item.value), maskMap);
    fills.push({
      fieldIndex: item.fieldIndex,
      value: restoredVal,
      confidence: item.confidence === 'high' ? 'high' : 'medium',
      reason: item.reason ? String(item.reason).slice(0, 80) : '',
    });
  }

  return { ok: true, fills, masked: piiMaskingEnabled };
}

// ============ Auto-detect submission → record + sync ============

async function handleAutoRecord(record) {
  if (record._needsLLM && record._pageSnippet && (!record.company || record.company === '未知公司')) {
    const llmInfo = await llmExtractPageInfo(record._pageSnippet).catch(() => null);
    if (llmInfo) {
      if (llmInfo.company) record.company = llmInfo.company;
      if (llmInfo.job && !record.job) record.job = llmInfo.job;
    }
  }
  delete record._needsLLM;
  delete record._pageSnippet;

  const result = await api.storage.local.get('applicationHistory');
  const history = result.applicationHistory || [];
  const oneHour = 3600000;
  if (history.some(h => h.url === record.url && record.date - h.date < oneHour)) return;

  history.unshift(record);
  api.storage.local.set({ applicationHistory: history });
  syncToOnline(record);
}

async function llmExtractPageInfo(snippet) {
  const { profile } = await getAISettingsAndProfile();
  if (!isProfileUsable(profile)) return null;

  try {
    const { data } = await AI.callAIJson(
      profile,
      [{
        role: 'user',
        content: `从以下网页文本中提取招聘公司名称和职位名称，只返回JSON：{"company":"公司名","job":"职位名"}\n\n${String(snippet || '').substring(0, 500)}`
      }],
      { maxTokens: 120, temperature: 0 }
    );
    return data || null;
  } catch (e) {
    return null;
  }
}

// ============ L2: Semantic field mapping via LLM ============

function hashString(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

function formSignature(host, fields) {
  const parts = fields
    .map(f => `${f.tag}:${f.type}:${f.name}:${f.id}:${f.label}`)
    .sort();
  return hashString(host + '|' + parts.join('|'));
}

const LLM_CACHE_KEY = 'rfLLMCache';
const LLM_CACHE_MAX = 300;

async function getLLMCache() {
  const r = await api.storage.local.get(LLM_CACHE_KEY);
  return (r && r[LLM_CACHE_KEY]) || {};
}

async function putLLMCacheEntry(sig, mappings) {
  const cache = await getLLMCache();
  cache[sig] = { mappings, ts: Date.now() };
  const keys = Object.keys(cache);
  if (keys.length > LLM_CACHE_MAX) {
    keys.sort((a, b) => (cache[a].ts || 0) - (cache[b].ts || 0));
    keys.slice(0, keys.length - LLM_CACHE_MAX).forEach(k => delete cache[k]);
  }
  await api.storage.local.set({ [LLM_CACHE_KEY]: cache });
}

const FIELD_MAP_SYSTEM_PROMPT = `你是求职网申表单的字段语义分析引擎（支持中英文）。给你一批表单控件的结构信息(label文本、name/id、候选选项、所属分区),以及一份简历档案可用的字段清单。请判断每个控件应该填入简历中的哪个字段。

规则:
1. 只输出你确定语义的映射;不确定就跳过,宁缺毋滥
2. key 必须严格从字段清单中选择,禁止编造
3. 忽略:验证码、搜索框、登录信息、与个人简历无关的企业自定义问题
4. 注意中英文与体制内表达示例:"政治面貌"→politicalStatus,"籍贯"→hometown,"户口"→hukou,"First Name"→firstName,"Last Name"→lastName,"University"→school,"Major"→major,"Company"→company,"Job Title"→jobTitle
5. 下拉框若有选项,可借助选项语义辅助判断(如选项为"群众/党员"说明是政治面貌)
6. conf 为置信度 0~1 的小数

只返回 JSON,格式:{"mappings":[{"i":0,"key":"name","conf":0.95}]},无匹配返回 {"mappings":[]}`;

async function llmMapFields(msg) {
  const { settings, profile } = await getAISettingsAndProfile();
  if (settings.smartFill === false || !isProfileUsable(profile)) {
    return { mappings: [] };
  }
  const fields = (msg.fields || []).slice(0, 60);
  if (fields.length === 0) return { mappings: [] };
  const validKeys = new Set(Object.keys(msg.keyLabels || {}));

  const sig = formSignature(msg.host || '', fields);
  const cache = await getLLMCache();
  if (cache[sig] && Date.now() - (cache[sig].ts || 0) < 30 * 24 * 3600 * 1000) {
    return { mappings: cache[sig].mappings, cached: true };
  }

  const keyList = Object.entries(msg.keyLabels || {})
    .map(([k, v]) => `${k}(${v})`).join('、');
  const userPrompt =
    `## 简历字段清单\n${keyList}\n\n## 表单控件列表(JSON,i为编号)\n` +
    JSON.stringify(fields) +
    `\n\n## 任务\n返回映射 JSON。`;

  let data = null;
  try {
    const res = await AI.callAIJson(
      profile,
      [
        { role: 'system', content: FIELD_MAP_SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
      { maxTokens: 1200, temperature: 0 }
    );
    data = res.data;
  } catch (e) {
    return { mappings: [] };
  }

  if (!data || !Array.isArray(data.mappings)) return { mappings: [] };

  const mappings = data.mappings
    .filter(m => m && typeof m.i === 'number' && fields[m.i] && validKeys.has(m.key))
    .map(m => ({ i: m.i, key: m.key, conf: typeof m.conf === 'number' ? m.conf : 0.7 }));

  await putLLMCacheEntry(sig, mappings);
  return { mappings };
}

// ============ L2+: AI-drafted answers for open-ended questions ============

async function llmDraftAnswer(msg) {
  const { settings, profile, piiMaskingEnabled } = await getAISettingsAndProfile();
  if (!settings.aiDraft || !isProfileUsable(profile)) return { answer: '' };

  const rawProfile = msg.profile || {};
  const { maskedResume, maskMap } = PII.maskResumeForAI(rawProfile, piiMaskingEnabled);
  const jdSnippet = msg.jdSnippet ? `\n岗位上下文：${String(msg.jdSnippet).substring(0, 400)}` : '';
  const prompt = `你是求职者本人，正在填写求职网申的开放题（请使用与问题相同的语言作答，中文问题用中文，英文问题用英文）。请以第一人称写一段真诚、具体、不喊口号的回答，120~240字（或英文 80~160 words），不要编造经历。

问题:${msg.question || '(未提供)'}${jdSnippet}

求职者信息(可参考,不要逐句照搬):
- 姓名/意向:${maskedResume.expectedJob || '未填写'}
- 技能特长:${maskedResume.skills || '未填写'}
- 自我评价:${maskedResume.selfEvaluation || '未填写'}
- 工作年限:${maskedResume.workYears || '未填写'}

只返回 JSON:{"answer":"回答全文"}`;

  try {
    const { data } = await AI.callAIJson(profile, [{ role: 'user', content: prompt }], { maxTokens: 700, temperature: 0.3 });
    const rawAns = (data && data.answer) || '';
    return { answer: PII.unmaskValue(rawAns, maskMap) };
  } catch (e) {
    return { answer: '' };
  }
}

// ============ Online Sync (Webhook) ============

async function syncToOnline(record) {
  const { syncSettings } = await api.storage.local.get('syncSettings');
  if (!syncSettings || !syncSettings.enabled) return;

  const type = syncSettings.type || 'feishu_bitable';
  if (type === 'feishu_bitable') return syncToBitable(record, syncSettings);
  if (type === 'wecom_sheet') return syncToWecomSheet(record, syncSettings);
  if (!syncSettings.webhookUrl) return;

  const date = new Date(record.date).toLocaleString('zh-CN');
  try {
    let body;
    if (type === 'feishu') {
      body = JSON.stringify({
        msg_type: 'interactive',
        card: {
          header: { title: { tag: 'plain_text', content: '📋 新投递记录' }, template: 'blue' },
          elements: [{
            tag: 'div', fields: [
              { is_short: true, text: { tag: 'lark_md', content: `**公司**\n${record.company}` } },
              { is_short: true, text: { tag: 'lark_md', content: `**职位**\n${record.job || '-'}` } },
              { is_short: true, text: { tag: 'lark_md', content: `**时间**\n${date}` } },
              { is_short: true, text: { tag: 'lark_md', content: `**状态**\n${record.status}` } },
            ]
          }, {
            tag: 'action', actions: [{
              tag: 'button', text: { tag: 'plain_text', content: '查看职位' },
              url: record.url, type: 'primary'
            }]
          }]
        }
      });
    } else if (type === 'dingtalk') {
      body = JSON.stringify({
        msgtype: 'markdown',
        markdown: {
          title: '新投递记录',
          text: `### 📋 新投递记录\n- **公司**: ${record.company}\n- **职位**: ${record.job || '-'}\n- **时间**: ${date}\n- **状态**: ${record.status}\n- [查看职位](${record.url})`
        }
      });
    } else if (type === 'wecom') {
      body = JSON.stringify({
        msgtype: 'markdown',
        markdown: {
          content: `### 新投递记录\n> **公司**: ${record.company}\n> **职位**: ${record.job || '-'}\n> **时间**: ${date}\n> **状态**: ${record.status}\n> [查看职位](${record.url})`
        }
      });
    } else {
      body = JSON.stringify({
        company: record.company,
        job: record.job,
        url: record.url,
        date: date,
        status: record.status,
        note: record.note || '',
      });
    }

    await fetch(syncSettings.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    });
  } catch (e) {
    console.error('[Resume Filler] Sync failed:', e.message);
  }
}

let _feishuTokenCache = { token: '', expiresAt: 0 };

async function getFeishuToken(appId, appSecret) {
  if (_feishuTokenCache.token && Date.now() < _feishuTokenCache.expiresAt) {
    return _feishuTokenCache.token;
  }
  const resp = await fetch('https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ app_id: appId, app_secret: appSecret }),
  });
  const data = await resp.json();
  if (data.code !== 0) throw new Error('飞书认证失败: ' + data.msg);
  _feishuTokenCache = { token: data.tenant_access_token, expiresAt: Date.now() + (data.expire - 60) * 1000 };
  return data.tenant_access_token;
}

async function syncToBitable(record, settings) {
  if (!settings.feishuAppId || !settings.feishuAppSecret || !settings.bitableAppToken || !settings.bitableTableId) return;
  try {
    const token = await getFeishuToken(settings.feishuAppId, settings.feishuAppSecret);
    const url = `https://open.feishu.cn/open-apis/bitable/v1/apps/${settings.bitableAppToken}/tables/${settings.bitableTableId}/records`;
    await fetch(url, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: {
          '公司': record.company || '',
          '职位': record.job || '',
          '投递时间': record.date,
          '状态': record.status || '已投递',
          '备注': record.note || '',
          '链接': record.url ? { link: record.url, text: '查看职位' } : '',
        },
      }),
    });
  } catch (e) {
    console.error('[Resume Filler] Bitable sync failed:', e.message);
  }
}

let _wecomTokenCache = { token: '', expiresAt: 0 };

async function getWecomToken(corpId, corpSecret) {
  if (_wecomTokenCache.token && Date.now() < _wecomTokenCache.expiresAt) {
    return _wecomTokenCache.token;
  }
  const resp = await fetch(`https://qyapi.weixin.qq.com/cgi-bin/gettoken?corpid=${encodeURIComponent(corpId)}&corpsecret=${encodeURIComponent(corpSecret)}`);
  const data = await resp.json();
  if (data.errcode !== 0) throw new Error('企微认证失败: ' + data.errmsg);
  _wecomTokenCache = { token: data.access_token, expiresAt: Date.now() + (data.expires_in - 60) * 1000 };
  return data.access_token;
}

async function syncToWecomSheet(record, settings) {
  if (!settings.wecomCorpId || !settings.wecomCorpSecret || !settings.wecomDocId || !settings.wecomSheetId) return;
  try {
    const token = await getWecomToken(settings.wecomCorpId, settings.wecomCorpSecret);
    const date = new Date(record.date).toLocaleString('zh-CN');
    const url = `https://qyapi.weixin.qq.com/cgi-bin/wedoc/smartsheet/add_sheet_records?access_token=${token}`;
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        docid: settings.wecomDocId,
        sheet_id: settings.wecomSheetId,
        records: [{
          values: {
            '公司': [{ type: 'text', text: record.company || '' }],
            '职位': [{ type: 'text', text: record.job || '' }],
            '日期': [{ type: 'text', text: date }],
            '状态': [{ type: 'text', text: record.status || '已投递' }],
            '备注': [{ type: 'text', text: record.note || '' }],
            '链接': [{ type: 'url', text: '查看', link: record.url || '' }],
          },
        }],
      }),
    });
  } catch (e) {
    console.error('[Resume Filler] WeCom sheet sync failed:', e.message);
  }
}
