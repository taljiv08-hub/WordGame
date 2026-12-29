import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../src/js/input.js', import.meta.url), 'utf8');
const context = { window: {} };
vm.runInNewContext(source, context);
const input = context.window.WordwardenInput;

test('ordinary word case stays forgiving', () => {
  assert.equal(input.matches('C', 'c', input.strictFor('waves', 'common', 'Cat', 'word')), true);
});
test('strict Study commands distinguish case', () => {
  assert.equal(input.matches('S', 's', input.strictFor('study', 'study_cisco', 'SHOW', 'cmd')), false);
  assert.equal(input.matches('C', 'c', input.strictFor('study', 'study_linux', 'chmod', 'cmd')), false);
});
test('Git term casing is strict', () => {
  assert.equal(input.matches('G', 'g', input.strictFor('study', 'study_git', 'Git', 'term')), false);
});
test('formula and term capitalization remains forgiving outside strict decks', () => {
  assert.equal(input.matches('G', 'g', input.strictFor('study', 'study_cyber', 'Git', 'term')), true);
});
