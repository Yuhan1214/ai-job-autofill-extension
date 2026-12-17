/**
 * Multi-protocol AI Client & Provider Presets
 * Supports:
 *   - OpenAI-compatible (/chat/completions): DeepSeek, Qwen, Kimi, GLM, OpenAI, OpenRouter, SiliconFlow, Doubao, Ollama, Custom Relay
 *   - Google Gemini native (generateContent)
 *   - Anthropic Claude native (/v1/messages)
 *
 * Works in MV3 Service Worker (importScripts), Popup (<script>), and Node.js (require).
 */
(function (root) {
  'use strict';

  const AI_PRESETS = {
    deepseek: {
      id: 'deepseek',
      name: 'DeepSeek',
      protocol: 'openai',
      baseUrl: 'https://api.deepseek.com/v1/chat/completions',
      defaultModel: 'deepseek-chat',
      requiresKey: true,
      keyHint: '在 platform.deepseek.com 获取 Key',
      keyUrl: 'https://platform.deepseek.com/api_keys',
    },
    qwen: {
      id: 'qwen',
      name: '通义千问 (阿里 DashScope)',
      protocol: 'openai',
      baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
      defaultModel: 'qwen-plus',
      requiresKey: true,
      keyHint: '在 dashscope.console.aliyun.com 获取 Key',
      keyUrl: 'https://dashscope.console.aliyun.com/apiKey',
    },
    kimi: {
      id: 'kimi',
      name: 'Kimi (月之暗面)',
      protocol: 'openai',
      baseUrl: 'https://api.moonshot.cn/v1/chat/completions',
      defaultModel: 'moonshot-v1-8k',
      requiresKey: true,
      keyHint: '在 platform.moonshot.cn 获取 Key',
      keyUrl: 'https://platform.moonshot.cn/console/api-keys',
    },
    glm: {
      id: 'glm',
      name: '智谱 GLM',
      protocol: 'openai',
      baseUrl: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
      defaultModel: 'glm-4-flash',
      requiresKey: true,
      keyHint: '在 open.bigmodel.cn 获取 Key (glm-4-flash 免费)',
      keyUrl: 'https://open.bigmodel.cn/usercenter/apikeys',
    },
    openai: {
      id: 'openai',
      name: 'OpenAI',
      protocol: 'openai',
      baseUrl: 'https://api.openai.com/v1/chat/completions',
      defaultModel: 'gpt-4o-mini',
      requiresKey: true,
      keyHint: '在 platform.openai.com 获取 Key',
      keyUrl: 'https://platform.openai.com/api-keys',
    },
    mimo: {
      id: 'mimo',
      name: '小米 MiMo',
      protocol: 'openai',
      baseUrl: 'https://api.xiaomimimo.com/v1/chat/completions',
      defaultModel: 'mimo-v2.6-flash',
      requiresKey: true,
      keyHint: '在 mimo.mi.com 控制台获取 API Key（Token Plan 请改填 token-plan-cn 域名）',
      keyUrl: 'https://mimo.mi.com/',
    },
    gemini: {
      id: 'gemini',
      name: 'Google Gemini (原生)',
      protocol: 'gemini',
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
      defaultModel: 'gemini-2.5-flash',
      requiresKey: true,
      keyHint: '在 aistudio.google.com 获取 Gemini API Key',
      keyUrl: 'https://aistudio.google.com/apikey',
    },
    claude: {
      id: 'claude',
      name: 'Claude (Anthropic 原生)',
      protocol: 'anthropic',
      baseUrl: 'https://api.anthropic.com/v1/messages',
      defaultModel: 'claude-3-5-haiku-latest',
      requiresKey: true,
      keyHint: '在 console.anthropic.com 获取 Key',
      keyUrl: 'https://console.anthropic.com/settings/keys',
    },
    openrouter: {
      id: 'openrouter',
      name: 'OpenRouter',
      protocol: 'openai',
      baseUrl: 'https://openrouter.ai/api/v1/chat/completions',
      defaultModel: 'openai/gpt-4o-mini',
      requiresKey: true,
      keyHint: '在 openrouter.ai 获取统一聚合 Key',
      keyUrl: 'https://openrouter.ai/keys',
    },
    siliconflow: {
      id: 'siliconflow',
      name: '硅基流动 SiliconFlow',
      protocol: 'openai',
      baseUrl: 'https://api.siliconflow.cn/v1/chat/completions',
      defaultModel: 'Qwen/Qwen2.5-7B-Instruct',
      requiresKey: true,
      keyHint: '在 cloud.siliconflow.cn 获取 Key',
      keyUrl: 'https://cloud.siliconflow.cn/account/ak',
    },
    doubao: {
      id: 'doubao',
      name: '豆包 (火山引擎)',
      protocol: 'openai',
      baseUrl: 'https://ark.cn-beijing.volces.com/api/v3/chat/completions',
      defaultModel: 'doubao-lite-32k',
      requiresKey: true,
      keyHint: '填写火山方舟推理接入点 ID 作为模型名',
      keyUrl: 'https://console.volcengine.com/ark/region:ark+cn-beijing/apiKey',
    },
    ollama: {
      id: 'ollama',
      name: '本地 Ollama / LM Studio',
      protocol: 'openai',
      baseUrl: 'http://localhost:11434/v1/chat/completions',
      defaultModel: 'qwen2.5:7b',
      requiresKey: false,
      keyHint: '本地运行无需 API Key（可留空），确保服务已启动',
      keyUrl: '',
    },
    custom: {
      id: 'custom',
      name: '自定义中转站 (OneAPI / NewAPI)',
      protocol: 'openai',
      baseUrl: '',
      defaultModel: '',
      requiresKey: true,
      keyHint: '支持任意 OpenAI / Gemini / Claude 兼容中转地址',
      keyUrl: '',
    },
  };

  function isLocalUrl(url) {
    return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(String(url || '').trim());
  }

  /**
   * Normalize OpenAI-compatible URL:
   * - If user entered https://relay.example.com or https://relay.example.com/v1,
   *   automatically append /v1/chat/completions or /chat/completions.
   */
  function normalizeOpenAIUrl(rawUrl) {
    const u = String(rawUrl || '').trim().replace(/\/+$/, '');
    if (!u) return '';
    if (/\/chat\/completions$/i.test(u)) return u;
    if (/\/v\d+$/i.test(u)) return `${u}/chat/completions`;
    return `${u}/v1/chat/completions`;
  }

  function normalizeAnthropicUrl(rawUrl) {
    const u = String(rawUrl || '').trim().replace(/\/+$/, '');
    if (!u) return 'https://api.anthropic.com/v1/messages';
    if (/\/messages$/i.test(u)) return u;
    if (/\/v1$/i.test(u)) return `${u}/messages`;
    return `${u}/v1/messages`;
  }

  function normalizeGeminiEndpoint(rawBaseUrl, model, apiKey) {
    const base = String(rawBaseUrl || 'https://generativelanguage.googleapis.com/v1beta')
      .trim()
      .replace(/\/+$/, '');
    const m = String(model || 'gemini-2.5-flash').trim().replace(/^models\//, '');
    if (base.includes(':generateContent')) {
      const sep = base.includes('?') ? '&' : '?';
      return apiKey && !base.includes('key=') ? `${base}${sep}key=${encodeURIComponent(apiKey)}` : base;
    }
    const versioned = /\/v1(beta|alpha)?$/i.test(base) ? base : `${base}/v1beta`;
    return `${versioned}/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(apiKey || '')}`;
  }

  /**
   * Resolve a provider profile or legacy llmSettings into concrete call config.
   */
  function resolveProfile(profileOrLegacy) {
    const p = profileOrLegacy || {};
    const provider = p.provider || 'deepseek';
    const preset = AI_PRESETS[provider] || AI_PRESETS.custom;
    const protocol = p.protocol || preset.protocol || 'openai';
    const rawUrl = (p.baseUrl || p.customUrl || preset.baseUrl || '').trim();
    const model = (p.model || preset.defaultModel || '').trim();
    const apiKey = (p.apiKey || '').trim();

    let url = rawUrl;
    if (protocol === 'openai') url = normalizeOpenAIUrl(rawUrl || preset.baseUrl);
    else if (protocol === 'anthropic') url = normalizeAnthropicUrl(rawUrl || preset.baseUrl);
    else if (protocol === 'gemini') url = rawUrl || preset.baseUrl;

    return {
      id: p.id || 'default',
      name: p.name || preset.name,
      provider,
      protocol,
      baseUrl: url,
      model,
      apiKey,
      allowEmptyKey: isLocalUrl(url) || preset.requiresKey === false,
    };
  }

  /**
   * Build { url, headers, body } for fetch() given a resolved profile and messages.
   */
  function buildRequest(profileInput, messages, options = {}) {
    const cfg = resolveProfile(profileInput);
    const maxTokens = options.maxTokens || 1500;
    const temperature = typeof options.temperature === 'number' ? options.temperature : 0.1;

    if (!cfg.baseUrl) {
      throw new Error('请填写 API 地址 (Base URL)');
    }
    if (!cfg.apiKey && !cfg.allowEmptyKey) {
      throw new Error('请填写 API Key');
    }

    if (cfg.protocol === 'gemini') {
      const systemMsgs = messages.filter(m => m.role === 'system').map(m => m.content).join('\n');
      const chatMsgs = messages.filter(m => m.role !== 'system').map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(m.content || '') }],
      }));
      const payload = {
        contents: chatMsgs.length ? chatMsgs : [{ role: 'user', parts: [{ text: '' }] }],
        generationConfig: {
          temperature,
          maxOutputTokens: maxTokens,
        },
      };
      if (systemMsgs) {
        payload.systemInstruction = { parts: [{ text: systemMsgs }] };
      }
      if (options.jsonMode) {
        payload.generationConfig.responseMimeType = 'application/json';
      }
      return {
        protocol: 'gemini',
        model: cfg.model,
        url: normalizeGeminiEndpoint(cfg.baseUrl, cfg.model, cfg.apiKey),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      };
    }

    if (cfg.protocol === 'anthropic') {
      const systemMsgs = messages.filter(m => m.role === 'system').map(m => m.content).join('\n');
      const chatMsgs = messages.filter(m => m.role !== 'system').map(m => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: String(m.content || ''),
      }));
      const payload = {
        model: cfg.model || 'claude-3-5-haiku-latest',
        max_tokens: maxTokens,
        temperature,
        messages: chatMsgs.length ? chatMsgs : [{ role: 'user', content: '' }],
      };
      if (systemMsgs) payload.system = systemMsgs;
      const headers = {
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      };
      if (cfg.apiKey) headers['x-api-key'] = cfg.apiKey;
      return {
        protocol: 'anthropic',
        model: payload.model,
        url: cfg.baseUrl,
        headers,
        body: JSON.stringify(payload),
      };
    }

    // Default: OpenAI-compatible
    const headers = { 'Content-Type': 'application/json' };
    if (cfg.apiKey) headers['Authorization'] = `Bearer ${cfg.apiKey}`;
    const payload = {
      model: cfg.model || 'deepseek-chat',
      messages: messages.map(m => ({ role: m.role, content: String(m.content || '') })),
      temperature,
      max_tokens: maxTokens,
    };
    return {
      protocol: 'openai',
      model: payload.model,
      url: cfg.baseUrl,
      headers,
      body: JSON.stringify(payload),
    };
  }

  /**
   * Extract plain text reply from protocol-specific JSON response.
   */
  function extractResponseText(protocol, data) {
    if (!data || typeof data !== 'object') return '';
    if (protocol === 'gemini') {
      const parts = data.candidates?.[0]?.content?.parts;
      if (Array.isArray(parts)) return parts.map(p => p.text || '').join('');
      return '';
    }
    if (protocol === 'anthropic') {
      const blocks = data.content;
      if (Array.isArray(blocks)) return blocks.map(b => b.text || '').join('');
      return '';
    }
    return data.choices?.[0]?.message?.content || '';
  }

  /**
   * Parse JSON safely out of LLM text (handles markdown code fences and trailing prose).
   */
  function extractJSON(text) {
    if (!text) return null;
    let cleaned = String(text).trim();
    const fence = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fence) cleaned = fence[1].trim();
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      cleaned = cleaned.substring(start, end + 1);
    }
    try {
      return JSON.parse(cleaned);
    } catch (e) {
      return null;
    }
  }

  /**
   * Execute an AI completion call using fetch().
   */
  async function callAI(profileInput, messages, options = {}) {
    const req = buildRequest(profileInput, messages, options);
    const fetchImpl = options.fetchImpl || globalThis.fetch;
    if (typeof fetchImpl !== 'function') {
      throw new Error('当前环境不支持 fetch');
    }
    const resp = await fetchImpl(req.url, {
      method: 'POST',
      headers: req.headers,
      body: req.body,
    });
    const raw = await resp.json().catch(() => null);
    if (!resp.ok) {
      const errMsg = raw?.error?.message || raw?.message || raw?.msg || `HTTP ${resp.status}`;
      throw new Error(errMsg);
    }
    const text = extractResponseText(req.protocol, raw);
    const model = raw?.model || raw?.modelVersion || req.model;
    return { text, model, protocol: req.protocol, raw };
  }

  async function callAIJson(profileInput, messages, options = {}) {
    const res = await callAI(profileInput, messages, { ...options, jsonMode: true });
    const parsed = extractJSON(res.text);
    if (!parsed) {
      throw new Error('AI 返回内容不是有效 JSON');
    }
    return { data: parsed, text: res.text, model: res.model, protocol: res.protocol };
  }

  async function testConnection(profileInput, options = {}) {
    const t0 = Date.now();
    try {
      const res = await callAI(
        profileInput,
        [{ role: 'user', content: 'Reply OK' }],
        { maxTokens: 16, temperature: 0, ...options }
      );
      return {
        ok: true,
        latencyMs: Date.now() - t0,
        model: res.model,
        protocol: res.protocol,
        reply: (res.text || '').trim().slice(0, 60),
      };
    } catch (e) {
      return {
        ok: false,
        latencyMs: Date.now() - t0,
        error: e.message || String(e),
      };
    }
  }

  /**
   * Storage migration & active profile lookup helper.
   * Storage keys:
   *   - apiProfiles: [{ id, name, provider, protocol, baseUrl, model, apiKey }]
   *   - activeApiProfileId: string
   *   - llmSettings: { provider, apiKey, model, customUrl, smartFill, aiDraft, fillMode, piiMaskingEnabled }
   */
  function getActiveProfileFromStorage(storageObj) {
    const s = storageObj || {};
    const profiles = Array.isArray(s.apiProfiles) ? s.apiProfiles : [];
    const activeId = s.activeApiProfileId;
    if (profiles.length > 0) {
      const found = profiles.find(p => p.id === activeId) || profiles[0];
      if (found) return found;
    }
    if (s.llmSettings) {
      return {
        id: 'legacy-default',
        name: (AI_PRESETS[s.llmSettings.provider]?.name) || '默认配置',
        provider: s.llmSettings.provider || 'deepseek',
        protocol: s.llmSettings.protocol || AI_PRESETS[s.llmSettings.provider]?.protocol || 'openai',
        baseUrl: s.llmSettings.customUrl || '',
        model: s.llmSettings.model || '',
        apiKey: s.llmSettings.apiKey || '',
      };
    }
    return null;
  }

  const exported = {
    AI_PRESETS,
    isLocalUrl,
    normalizeOpenAIUrl,
    normalizeAnthropicUrl,
    normalizeGeminiEndpoint,
    resolveProfile,
    buildRequest,
    extractResponseText,
    extractJSON,
    callAI,
    callAIJson,
    testConnection,
    getActiveProfileFromStorage,
  };

  root.__RF_AI_CLIENT__ = exported;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
