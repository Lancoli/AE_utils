// Consistency between the list, the page and the panel; pure page functions run for real.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const list = JSON.parse(read('expressions.json'));
const html = read('index.html');
const panel = read('AE_Expressions_Panel.jsx');
const used = [...new Set(list.map((e) => e.tag))];

test('every tag of the list is a section tab of the page', () => {
  const order = html.match(/var order = \[([^\]]*)\]/)[1].match(/'([^']+)'/g).map((s) => s.slice(1, -1));
  for (const t of used) assert.ok(order.includes(t), `page tabs miss tag: ${t}`);
});

test('every tag of the list has a label in the panel', () => {
  const block = panel.match(/var TAGS = \{([\s\S]*?)\};/)[1];
  const keys = [...block.matchAll(/(\w+)\s*:/g)].map((m) => m[1]);
  for (const t of used) assert.ok(keys.includes(t), `panel misses tag: ${t}`);
});

test('hi() escapes HTML and highlights code (pure function)', () => {
  const esc = new Function('return ' + html.match(/const esc = [^\n]+/)[0].replace('const esc = ', '').replace(/;$/, ''))();
  const src = html.match(/function hi\(code\) \{[\s\S]*?\n\}/)[0];
  const hi = new Function('esc', src + '; return hi;')(esc);
  const out = hi('wiggle(2, 30) // <b>');
  assert.match(out, /<span class="fn">wiggle<\/span>/);
  assert.match(out, /<span class="nb">30<\/span>/);
  assert.match(out, /&lt;b&gt;/);
  assert.doesNotMatch(out, /<b>/);
});
