'use strict';

const assert = require('assert');
const eng = require('../src/vaultsafe-engine');

const raw = 'Contact alice@example.com or 010-1234-5678. Key: sk-proj-1234567890abcdefghijklmnop.';
const red = eng.redactReversible(raw);
assert.strictEqual(red.totalRedacted, 3);
assert.ok(red.redactedText.includes('[EMAIL_1]') && red.redactedText.includes('[PHONE_1]') && red.redactedText.includes('[API_KEY_1]'));
assert.ok(!red.redactedText.includes('alice@example.com'));

const restored = eng.restoreTokens('Reply to [EMAIL_1] with [API_KEY_1]', red.tokenMap);
assert.ok(restored.includes('alice@example.com') && restored.includes('sk-proj-1234567890abcdefghijklmnop'));

const bundle = eng.buildVaultLlmsTxt('MyVault', [
  { path: 'public.md', content: '---\ntitle: Public\n---\nEmail bob@test.io' },
  { path: 'secret.md', content: '---\nai-exclude: true\n---\nTop secret journal' }
], true);
assert.strictEqual(bundle.includedCount, 1);
assert.strictEqual(bundle.skippedCount, 1);
assert.strictEqual(bundle.totalRedactions, 1);
assert.ok(!bundle.text.includes('Top secret journal'));
assert.ok(bundle.text.includes('[EMAIL_1]'));

console.log('VAULTSAFE_TESTS_PASSED:', JSON.stringify({ redacted: red.totalRedacted, included: bundle.includedCount, skipped: bundle.skippedCount }));
