// Pages and files: the page loads its script and data, links resolve, the panel stays ES3.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const path = (f) => fileURLToPath(new URL('../' + f, import.meta.url));
const read = (f) => readFileSync(path(f), 'utf8');
const html = read('index.html');

test('local links and fetched files of index.html exist', () => {
  const refs = [...html.matchAll(/(?:href|src)="([^"#]+)"/g)].map((m) => m[1])
    .filter((r) => !/^(https?:|data:|\.\/?$)/.test(r));
  const fetched = [...html.matchAll(/fetch\('([^']+)'\)/g)].map((m) => m[1]);
  assert.ok(fetched.includes('expressions.json'), 'page fetches expressions.json');
  for (const r of [...refs, ...fetched]) assert.ok(existsSync(path(r)), `missing file: ${r}`);
});

test('inline script of index.html is valid JavaScript', () => {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  assert.ok(scripts.length > 0);
  for (const s of scripts) assert.doesNotThrow(() => new Function(s));
});

test('panel is ExtendScript ES3 (no let, const, arrow, template literal)', () => {
  const code = read('AE_Expressions_Panel.jsx')
    .replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
    .replace(/"(?:[^"\\n]|\.)*"|'(?:[^'\\n]|\.)*'/g, '""');
  assert.doesNotMatch(code, /\b(let|const)\s/);
  assert.doesNotMatch(code, /=>/);
  assert.doesNotMatch(code, /`/);
});

test('package.json and jalons.json are valid JSON', () => {
  for (const f of ['package.json', 'jalons.json', 'hal.json']) assert.doesNotThrow(() => JSON.parse(read(f)), f);
});
