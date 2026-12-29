import test from 'node:test';
import assert from 'node:assert/strict';
import { loadConfig } from '../src/config.mjs';

test('loadConfig uses current high-volume AI model defaults', () => {
  const config = loadConfig({ PLAYER_TOKEN_SECRET: 'test-secret' });
  assert.equal(config.ollamaModel, 'gemma4:e4b');
  assert.equal(config.geminiModel, 'gemini-helium');
  assert.equal(config.openaiModel, 'gpt-6-luna');
});

test('loadConfig rejects an empty player token secret', () => {
  assert.throws(() => loadConfig({ PLAYER_TOKEN_SECRET: '   ' }), /PLAYER_TOKEN_SECRET is required/);
});
