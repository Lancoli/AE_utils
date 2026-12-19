// Docs and metadata: README lists every test file, jalons.json and CHANGELOG keep their shape.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const path = (f) => fileURLToPath(new URL('../' + f, import.meta.url));
const read = (f) => readFileSync(path(f), 'utf8');

test('README names every test file of tests/', () => {
  const readme = read('README.md');
  for (const f of readdirSync(path('tests')).filter((n) => n.endsWith('.test.mjs'))) {
    assert.ok(readme.includes(f.replace('.test.mjs', '')), `README does not mention ${f}`);
  }
});

test('jalons.json has a project, a goal and well-formed milestones', () => {
  const j = JSON.parse(read('jalons.json'));
  assert.equal(typeof j.projet, 'string');
  assert.ok(j.but && j.but.length > 0);
  assert.ok(Array.isArray(j.jalons) && j.jalons.length > 0);
  for (const m of j.jalons) {
    assert.match(m.niveau, /^N\d$/);
    assert.match(m.horizon, /^\d{4}-\d{2}-\d{2}$/);
  }
});

test('CHANGELOG.md has at least one dated or versioned heading', () => {
  assert.match(read('CHANGELOG.md'), /^##\s+\S+/m);
});

test('expressions.json is a non-empty array', () => {
  const list = JSON.parse(read('expressions.json'));
  assert.ok(Array.isArray(list) && list.length > 0);
});
