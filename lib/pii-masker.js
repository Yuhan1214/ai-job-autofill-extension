/**
 * Local PII Desensitization (Masking & Restoration)
 * Replaces phone, ID card, email, and street address with deterministic placeholders
 * before sending resume data or text to external AI APIs, then restores locally.
 *
 * Works in MV3 Service Worker (importScripts), Content Scripts, Popup, and Node.js.
 */
(function (root) {
  'use strict';

  const SENSITIVE_FIELD_TAGS = [
    { key: 'phone', tag: 'PHONE' },
    { key: 'emergencyPhone', tag: 'EMERGENCY_PHONE' },
    { key: 'idCard', tag: 'ID_CARD' },
    { key: 'email', tag: 'EMAIL' },
    { key: 'address', tag: 'ADDRESS' },
  ];

  function escapeRegExp(str) {
    return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  /**
   * Register a sensitive value in maskMap and return its placeholder.
   * Reuses the same placeholder if the exact same original value was already registered.
   */
  function registerMask(maskMap, reverseMap, tag, originalValue) {
    const val = String(originalValue || '').trim();
    if (!val) return '';
    if (reverseMap.has(val)) return reverseMap.get(val);

    let placeholder = `[${tag}]`;
    let idx = 1;
    while (maskMap[placeholder] !== undefined && maskMap[placeholder] !== val) {
      placeholder = `[${tag}_${idx++}]`;
    }
    maskMap[placeholder] = val;
    reverseMap.set(val, placeholder);
    return placeholder;
  }

  /**
   * Mask regex-detected PII patterns inside arbitrary text (phones, emails, 18-digit ID cards).
   */
  function maskRegexPatterns(text, maskMap, reverseMap) {
    let out = String(text || '');
    if (!out) return out;

    // 18-digit Chinese ID card (must run before generic number rules)
    out = out.replace(/(?<![A-Za-z0-9])[1-9]\d{5}(?:19|20)\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\d{3}[\dXx](?![A-Za-z0-9])/g, (m) => {
      return registerMask(maskMap, reverseMap, 'ID_CARD', m);
    });

    // Email addresses
    out = out.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, (m) => {
      return registerMask(maskMap, reverseMap, 'EMAIL', m);
    });

    // Chinese mainland mobile numbers (with optional +86 / dashes / spaces) & international phone-like 10-15 digits
    out = out.replace(/(?:\+?86[\s-]?)?1[3-9]\d[\s-]?\d{4}[\s-]?\d{4}(?!\d)/g, (m) => {
      return registerMask(maskMap, reverseMap, 'PHONE', m);
    });

    return out;
  }

  /**
   * Deep-clone and mask a resume object for AI consumption.
   * @param {Object} resumeData
   * @param {boolean} enabled (default true)
   * @returns {{ maskedResume: Object, maskMap: Object }}
   */
  function maskResumeForAI(resumeData, enabled = true) {
    const clone = JSON.parse(JSON.stringify(resumeData || {}));
    if (!enabled) {
      return { maskedResume: clone, maskMap: {} };
    }

    const maskMap = {};
    const reverseMap = new Map();

    // 1. Mask explicit sensitive top-level fields first so placeholders are canonical ([PHONE], [EMAIL], ...)
    for (const { key, tag } of SENSITIVE_FIELD_TAGS) {
      if (clone[key] && String(clone[key]).trim()) {
        clone[key] = registerMask(maskMap, reverseMap, tag, clone[key]);
      }
    }

    // 2. Build literal replacement pairs (longest first) to scrub occurrences inside descriptions / selfEvaluation
    function scrubString(str) {
      if (typeof str !== 'string' || !str) return str;
      // If string is already exactly one of our placeholders, leave it
      if (maskMap[str]) return str;
      let s = str;
      const literals = Array.from(reverseMap.keys()).sort((a, b) => b.length - a.length);
      for (const lit of literals) {
        if (lit.length >= 4) {
          s = s.replace(new RegExp(escapeRegExp(lit), 'g'), reverseMap.get(lit));
        }
      }
      return maskRegexPatterns(s, maskMap, reverseMap);
    }

    function walk(node) {
      if (Array.isArray(node)) {
        return node.map(item => walk(item));
      }
      if (node && typeof node === 'object') {
        const out = {};
        for (const [k, v] of Object.entries(node)) {
          if (typeof v === 'string') {
            out[k] = maskMap[v] ? v : scrubString(v);
          } else {
            out[k] = walk(v);
          }
        }
        return out;
      }
      return typeof node === 'string' ? scrubString(node) : node;
    }

    const maskedResume = walk(clone);
    return { maskedResume, maskMap };
  }

  /**
   * Mask raw text (e.g. uploaded resume text or open-ended prompt context) before sending to AI.
   */
  function maskTextForAI(text, resumeData = null, enabled = true) {
    const raw = String(text || '');
    if (!enabled) return { maskedText: raw, maskMap: {} };

    const { maskMap } = maskResumeForAI(resumeData || {}, true);
    const reverseMap = new Map();
    for (const [ph, orig] of Object.entries(maskMap)) {
      reverseMap.set(orig, ph);
    }

    let out = raw;
    const literals = Array.from(reverseMap.keys()).sort((a, b) => b.length - a.length);
    for (const lit of literals) {
      if (lit.length >= 4) {
        out = out.replace(new RegExp(escapeRegExp(lit), 'g'), reverseMap.get(lit));
      }
    }
    out = maskRegexPatterns(out, maskMap, reverseMap);
    return { maskedText: out, maskMap };
  }

  /**
   * Restore placeholders in a string value back to original PII locally.
   */
  function unmaskValue(value, maskMap) {
    if (typeof value !== 'string' || !value || !maskMap) return value;
    let out = value;
    // Sort keys longest first to avoid partial collisions
    const keys = Object.keys(maskMap).sort((a, b) => b.length - a.length);
    for (const ph of keys) {
      if (out.includes(ph)) {
        out = out.split(ph).join(maskMap[ph]);
      }
    }
    return out;
  }

  /**
   * Recursively restore placeholders inside any parsed AI JSON object or array.
   */
  function unmaskObject(obj, maskMap) {
    if (!maskMap || Object.keys(maskMap).length === 0) return obj;
    if (typeof obj === 'string') return unmaskValue(obj, maskMap);
    if (Array.isArray(obj)) return obj.map(item => unmaskObject(item, maskMap));
    if (obj && typeof obj === 'object') {
      const out = {};
      for (const [k, v] of Object.entries(obj)) {
        out[k] = unmaskObject(v, maskMap);
      }
      return out;
    }
    return obj;
  }

  const exported = {
    maskResumeForAI,
    maskTextForAI,
    unmaskValue,
    unmaskObject,
  };

  root.__RF_PII_MASKER__ = exported;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
