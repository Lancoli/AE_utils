// Integrity: hal.json, no duplicated expression code, panel braces/parentheses balanced.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const read = (f) => readFileSync(fileURLToPath(new URL('../' + f, import.meta.url)), 'utf8');

test('hal.json is valid and carries a hex hue', () => {
  const hal = JSON.parse(read('hal.json'));
  assert.match(hal.hue, /^#[0-9a-f]{6}$/i);
});

test('ids are kebab-case and no two expressions share the same code', () => {
  const list = JSON.parse(read('expressions.json'));
  const seen = new Map();
  for (const e of list) {
    assert.match(e.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, `bad id: ${e.id}`);
    if (typeof e.code === 'string' && e.code.trim()) {
      assert.ok(!seen.has(e.code), `${e.id} duplicates the code of ${seen.get(e.code)}`);
      seen.set(e.code, e.id);
    }
  }
});

test('panel braces and parentheses are balanced', () => {
  const src = read('AE_Expressions_Panel.jsx')
    .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
    .replace(/"(?:\.|[^"\\n])*"|'(?:\.|[^'\\n])*'/g, '""');
  for (const [o, c] of [['{', '}'], ['(', ')'], ['[', ']']]) {
    const n = (ch) => src.split(ch).length - 1;
    assert.equal(n(o), n(c), `unbalanced ${o}${c}`);
  }
});
