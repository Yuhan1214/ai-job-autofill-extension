# AI网申助手（AI Job Autofill v2.2）

接入自有 AI API 的 **Chrome / Edge 侧边栏（Side Panel）网申自动填表插件（Manifest V3）**，基于 MIT 开源项目 [`erdayi/auto-fill-resume`](https://github.com/erdayi/auto-fill-resume) 二次开发重构。

支持一键将个人基本信息、教育背景、工作/实习经历、项目经历、自定义信息项、开放题答案与附件材料自动填入各类招聘官网（涵盖国内北森 / Moka / 飞书招聘 / 大易 / 国聘 / 央国企自建系统，以及外企 Workday / Greenhouse / Lever / Ashby）。

---

## 核心特性

### 1. 侧边栏场景分离架构（Side Panel）
- 点击浏览器扩展图标直接打开 **100% 屏幕高度侧边栏**，对照左侧招聘网页填表不遮挡、无需反复弹窗。
- 顶部三大场景清晰分离：
  - **网申填表**：聚焦一键填表、结果反馈与页面扫描。
  - **我的简历**：聚焦简历导入/解析、多版本档案与信息维护。
  - **投递记录**：聚焦投递状态追踪、筛选导出与表格同步。
- 右上角固定 **「配置 AI 接口」** 按钮（带绿/灰配置状态圆点），随时打开配置抽屉。

### 2. 多协议 AI 接口 & 多配置切换
支持保存多套 AI 接口配置（`+ 新增 AI API`），内置必填校验与一键 **「测试连接」**。

| 平台预设 | 接口协议 | 默认模型 | 说明 |
| :--- | :--- | :--- | :--- |
| DeepSeek | OpenAI 兼容 | `deepseek-chat` | `api.deepseek.com` |
| 小米 MiMo | OpenAI 兼容 | `mimo-v2.6-flash` | 支持标准 API 与 Token Plan 地址 |
| 通义千问 (阿里 DashScope) | OpenAI 兼容 | `qwen-plus` | `dashscope.aliyuncs.com` |
| Kimi (月之暗面) | OpenAI 兼容 | `moonshot-v1-8k` | `api.moonshot.cn` |
| 智谱 GLM | OpenAI 兼容 | `glm-4-flash` | `open.bigmodel.cn` |
| OpenAI | OpenAI 兼容 | `gpt-4o-mini` | `api.openai.com` |
| Google Gemini | Gemini 原生 | `gemini-2.5-flash` | `generativelanguage.googleapis.com` |
| Claude | Anthropic 原生 | `claude-3-5-haiku-latest` | `api.anthropic.com` |
| OpenRouter | OpenAI 兼容 | `openai/gpt-4o-mini` | 统一聚合路由 |
| 硅基流动 SiliconFlow | OpenAI 兼容 | `Qwen/Qwen2.5-7B-Instruct` | `api.siliconflow.cn` |
| 豆包 (火山引擎) | OpenAI 兼容 | `doubao-lite-32k` | 填入火山方舟推理接入点 ID |
| 本地 Ollama / LM Studio | OpenAI 兼容 | `qwen2.5:7b` | `localhost:11434`，本地运行免 API Key |
| 自定义中转站 | OpenAI / Gemini / Claude | 自定义填写 | 支持任意 OneAPI / NewAPI 中转 |

### 3. 智能填写、结果反馈区与安全红线
- **双策略开关**（右侧 `?` 悬停提示）：
  - **隐私保护模式**（默认开启）：发送给 AI 前在本地将手机号、紧急联系人电话、身份证号、邮箱、住址替换为占位符，返回后在浏览器本地还原写入网页。
  - **复杂页面深度识别**：开启后整页结构交由 AI 深度理解并统一填写，适合高度定制官网或外企英文 ATS。
- **填写结果反馈区 & 三色高亮**：
  - 主按钮下方实时展示 **已填字段数** 与 **未匹配/需人工确认字段清单**（支持点击定位到网页对应输入框）。
  - 网页内三色边框反馈：**绿框**（规则/高置信度填入）、**黄框**（AI 推理或开放题起草待核对）、**红框**（未匹配空置字段，支持手动指认并记忆）。
  - 执行 **「一键填写当前页面」** 后自动出现 **「一键撤销」**，支持瞬时还原网页原值并清除高亮；另提供 **「扫描当前页面」** 与 **「标记已投递」**。
- **提交安全红线**：严格禁止插件点击任何「提交申请 / 立即投递 / Submit / Apply / 登录」按钮，仅在需要展开多段经历时安全点击「+添加」。

### 4. AI 简历解析、多档案管理与自定义信息项
- **导入 / AI 解析简历**：支持上传 **PDF / DOCX / MD / TXT** 或粘贴纯文本，提供免费本地解析与 AI 增强解析（约 30～45 秒），解析后若检测到关键字段缺失会自动弹出引导补充。
- **多档案与自动保存**：顶部支持切换档案与 **`+ 新增简历`**，编辑实时显示 **「已自动保存」**，可通过 **`⋯`** 更多菜单完成复制、重命名、清空、删除及 JSON 备份导入/导出。
- **自定义信息项 & 开放题 & 附件**：
  - 支持 **全局自定义信息项**（如小红书账号、亲友信息等）及 **单条经历自定义信息项**（如项目最终结果），填表时自动语义匹配填写。
  - 支持本地开放题题库、AI 自动草拟未覆盖的开放题，以及预存证件照（自动压缩 JPG ≤ 200KB）、身份证、简历 PDF 自动上传。

### 5. 投递记录与多维表格同步
- **「投递记录」** 场景支持按状态筛选（已投递 / 待投递 / 已面试 / 已录用 / 已拒绝）、手动添加及 **导出 CSV**。
- 底部内置默认收起的 **「投递检测与多维表格同步」** 折叠面板，支持自定义投递按钮关键词，同步到 **飞书多维表格**、**企微文档表格**、**飞书/钉钉/企微机器人** 及 **自定义 Webhook**。

---

## 安装与使用指南

### 1. 加载到 Chrome / Edge 浏览器
1. 下载或克隆本仓库到本地固定目录（安装后请勿删除或移动该目录）。
2. 打开浏览器扩展管理页：
   - Chrome 访问：`chrome://extensions/`
   - Edge 访问：`edge://extensions/`
3. 开启右上角 **「开发者模式」**。
4. 点击 **「加载已解压的扩展程序」**，选择包含 `manifest.json` 的文件夹即可。

### 2. 配置 AI 接口
1. 点击浏览器工具栏扩展图标打开侧边栏，点击右上角 **「配置 AI 接口」**。
2. 选择平台预设，填写配置名称、模型 ID（如 `deepseek-chat`、`mimo-v2.6-flash`）、`API Base URL` 与 `API Key`。
3. 点击 **「测试连接」** 确认无误后，点击 **「保存并启用」**。

### 3. 导入简历并一键填表
1. 切换到 **「我的简历」**，点击 **「导入 / AI 解析简历」** 上传 PDF/DOCX/TXT 简历，补充或微调信息（自动保存）。
2. 打开任意公司招聘官网填写页面，切回 **「网申填表」** 点击 **「一键填写当前页面」**（或使用快捷键 `Alt+Shift+F`）。
3. 根据反馈区与黄/红框高亮核对内容，确认无误后自行在官网提交，点击 **「标记已投递」** 即可留存记录。

---

## 目录结构

```text
ai-job-autofill-extension/
├── manifest.json          # MV3 扩展清单（Side Panel、快捷键、权限声明）
├── background.js          # Service Worker（侧边栏调度、AI 请求代理、多维表格同步）
├── popup/                 # 侧边栏 UI 与简历/记录/解析核心逻辑
│   ├── popup.html
│   ├── popup.css
│   ├── popup.js
│   ├── resume-parser.js
│   └── resume-local-parser.js
├── content/               # 网页表单识别、ATS 适配器、安全填充与页面高亮
│   ├── adapters.js
│   ├── primitives.js
│   ├── content.js
│   └── content.css
├── lib/                   # 多协议 AI 客户端、本地脱敏器与 PDF.js
│   ├── ai-client.js
│   ├── pii-masker.js
│   ├── pdf.min.js
│   └── pdf.worker.min.js
└── icons/                 # 扩展图标（16 / 48 / 128）
```

---

## 隐私与安全

- **零后端架构**：不设任何自有服务器，所有个人简历、API Key、附件材料与投递记录均仅保存在本机浏览器的 `chrome.storage.local` 中。
- **直连自有模型接口**：AI 请求由浏览器直接发往你配置的模型服务商或本地 Ollama，默认开启隐私保护模式脱敏敏感字段。

---

## 开源致谢与协议

本项目基于 MIT 协议开源项目 [`erdayi/auto-fill-resume`](https://github.com/erdayi/auto-fill-resume) 进行二次开发，完整源码遵循 [MIT License](LICENSE) 开源。
