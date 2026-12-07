(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.VaultSafeEngine = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const PATTERNS = [
    { type: 'API_KEY', re: /\b(?:sk-ant-[A-Za-z0-9_-]{20,}|sk-[A-Za-z0-9_-]{20,}|(?:ghp|gho|ghu|ghs)_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16})\b/g },
    { type: 'EMAIL', re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g },
    { type: 'KR_RRN', re: /\b\d{6}-[1-4]\d{6}\b/g },
    { type: 'SSN', re: /\b\d{3}-\d{2}-\d{4}\b/g },
    { type: 'PHONE', re: /\b(?:\+?82-?10|\b010|\+?1[-.\s]?\(?\d{3}\)?)[-.\s]?\d{3,4}[-.\s]?\d{4}\b/g }
  ];

  function redactReversible(text) {
    let out = String(text || '');
    const tokenToOriginal = {};
    const originalToToken = {};
    const counters = {};

    for (const p of PATTERNS) {
      p.re.lastIndex = 0;
      out = out.replace(p.re, function (match) {
        if (originalToToken[match]) return originalToToken[match];
        counters[p.type] = (counters[p.type] || 0) + 1;
        const tok = '[' + p.type + '_' + counters[p.type] + ']';
        originalToToken[match] = tok;
        tokenToOriginal[tok] = match;
        return tok;
      });
    }

    const totalRedacted = Object.keys(tokenToOriginal).length;
    return {
      redactedText: out,
      tokenMap: tokenToOriginal,
      totalRedacted,
      estimatedTokens: Math.ceil(out.length / 4)
    };
  }

  function restoreTokens(text, tokenMap) {
    let out = String(text || '');
    const map = tokenMap || {};
    Object.keys(map).forEach(function (tok) {
      out = out.split(tok).join(map[tok]);
    });
    return out;
  }

  function hasAiExcludeFrontmatter(markdown) {
    const m = String(markdown || '').match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!m) return false;
    return /^\s*ai-exclude\s*:\s*true\s*$/im.test(m[1]);
  }

  function buildVaultLlmsTxt(vaultName, notes, redactFlag) {
    const included = [];
    let skipped = 0;
    let totalRedactions = 0;

    (Array.isArray(notes) ? notes : []).forEach(function (n) {
      const content = String(n && n.content || '');
      if (hasAiExcludeFrontmatter(content)) {
        skipped += 1;
        return;
      }
      const processed = redactFlag ? redactReversible(content) : { redactedText: content, totalRedacted: 0 };
      totalRedactions += processed.totalRedacted;
      included.push({
        path: String(n && n.path || 'note.md'),
        body: processed.redactedText.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '').trim()
      });
    });

    const lines = [
      '# ' + String(vaultName || 'Obsidian Vault') + ' — AI Context (llms.txt)',
      '',
      '> Exported offline by VaultSafe Context (' + included.length + ' notes included, ' + skipped + ' excluded via ai-exclude: true, ' + totalRedactions + ' sensitive items redacted).',
      ''
    ];
    included.forEach(function (item) {
      lines.push('## ' + item.path, '', item.body, '');
    });

    const text = lines.join('\n').trim() + '\n';
    return { text, includedCount: included.length, skippedCount: skipped, totalRedactions, estimatedTokens: Math.ceil(text.length / 4) };
  }

  return {
    redactReversible,
    restoreTokens,
    hasAiExcludeFrontmatter,
    buildVaultLlmsTxt
  };
}));
