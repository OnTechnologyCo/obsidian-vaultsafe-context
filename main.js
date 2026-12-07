'use strict';

const { Plugin, Notice } = require('obsidian');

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
    out = out.replace(p.re, (match) => {
      if (originalToToken[match]) return originalToToken[match];
      counters[p.type] = (counters[p.type] || 0) + 1;
      const tok = '[' + p.type + '_' + counters[p.type] + ']';
      originalToToken[match] = tok;
      tokenToOriginal[tok] = match;
      return tok;
    });
  }
  return {
    redactedText: out,
    tokenMap: tokenToOriginal,
    totalRedacted: Object.keys(tokenToOriginal).length,
    estimatedTokens: Math.ceil(out.length / 4)
  };
}

function restoreTokens(text, tokenMap) {
  let out = String(text || '');
  const map = tokenMap || {};
  for (const tok of Object.keys(map)) {
    out = out.split(tok).join(map[tok]);
  }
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
  for (const n of Array.isArray(notes) ? notes : []) {
    const content = String((n && n.content) || '');
    if (hasAiExcludeFrontmatter(content)) {
      skipped += 1;
      continue;
    }
    const processed = redactFlag ? redactReversible(content) : { redactedText: content, totalRedacted: 0 };
    totalRedactions += processed.totalRedacted;
    included.push({
      path: String((n && n.path) || 'note.md'),
      body: processed.redactedText.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '').trim()
    });
  }
  const lines = [
    '# ' + String(vaultName || 'Obsidian Vault') + ' — AI Context (llms.txt)',
    '',
    '> Exported offline by VaultSafe Context (' + included.length + ' notes included, ' + skipped + ' excluded via ai-exclude: true, ' + totalRedactions + ' sensitive items redacted).',
    ''
  ];
  for (const item of included) {
    lines.push('## ' + item.path, '', item.body, '');
  }
  const text = lines.join('\n').trim() + '\n';
  return { text, includedCount: included.length, skippedCount: skipped, totalRedactions, estimatedTokens: Math.ceil(text.length / 4) };
}

class VaultSafeContextPlugin extends Plugin {
  async onload() {
    this.lastTokenMap = {};

    this.addRibbonIcon('shield', 'VaultSafe: Copy active note safely', () => {
      this.copyActiveNoteSafely();
    });

    this.addCommand({
      id: 'copy-active-note-safely',
      name: 'Copy active note safely (redact PII & secrets)',
      callback: () => this.copyActiveNoteSafely()
    });

    this.addCommand({
      id: 'restore-clipboard-tokens',
      name: 'Restore redacted tokens in clipboard from last copy',
      callback: async () => {
        if (!Object.keys(this.lastTokenMap).length) {
          new Notice('VaultSafe: No recent redaction map in memory.');
          return;
        }
        const clip = await navigator.clipboard.readText();
        const restored = restoreTokens(clip, this.lastTokenMap);
        await navigator.clipboard.writeText(restored);
        new Notice('VaultSafe: Restored original values to clipboard.');
      }
    });

    this.addCommand({
      id: 'export-vault-llms-txt',
      name: 'Export non-excluded vault notes to llms.txt',
      callback: async () => {
        const files = this.app.vault.getMarkdownFiles().slice(0, 50);
        const notes = [];
        for (const f of files) {
          notes.push({ path: f.path, content: await this.app.vault.cachedRead(f) });
        }
        const res = buildVaultLlmsTxt(this.app.vault.getName(), notes, true);
        await navigator.clipboard.writeText(res.text);
        new Notice('VaultSafe: Copied llms.txt (' + res.includedCount + ' notes, ' + res.skippedCount + ' excluded, ' + res.totalRedactions + ' redacted).');
      }
    });
  }

  async copyActiveNoteSafely() {
    const file = this.app.workspace.getActiveFile();
    if (!file) {
      new Notice('VaultSafe: Open a Markdown note first.');
      return;
    }
    const raw = await this.app.vault.cachedRead(file);
    if (hasAiExcludeFrontmatter(raw)) {
      new Notice('VaultSafe: Blocked — note has ai-exclude: true in frontmatter.');
      return;
    }
    const res = redactReversible(raw);
    this.lastTokenMap = res.tokenMap;
    await navigator.clipboard.writeText(res.redactedText);
    new Notice('VaultSafe: Copied safely (' + res.totalRedacted + ' items redacted, ~' + res.estimatedTokens + ' tokens).');
  }
}

module.exports = VaultSafeContextPlugin;
