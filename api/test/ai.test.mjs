import test from 'node:test';
import assert from 'node:assert/strict';
import { generateSessionSummary } from '../src/ai.mjs';

test('OpenAI provider uses Responses API and parses output_text', async () => {
  let request;
  const response = await generateSessionSummary(
    { mode: 'study', wpm: 50, accuracy: 95, kills: 10 },
    {
      aiProvider: 'openai',
      openaiApiKey: 'test-key',
      openaiModel: 'gpt-6-luna'
    },
    async (url, options) => {
      request = { url, options };
      return {
        ok: true,
        async json() {
          return { output_text: '{"summary":"Good pacing.","tips":["Keep your rhythm."]}' };
        }
      };
    }
  );

  assert.equal(request.url, 'https://api.openai.com/v1/responses');
  assert.equal(request.options.headers.Authorization, 'Bearer test-key');
  const body = JSON.parse(request.options.body);
  assert.equal(body.model, 'gpt-6-luna');
  assert.equal(body.text.format.type, 'json_object');
  assert.equal(response.summary, 'Good pacing.');
  assert.deepEqual(response.tips, ['Keep your rhythm.']);
  assert.equal(response.provider, 'openai:gpt-6-luna');
});
