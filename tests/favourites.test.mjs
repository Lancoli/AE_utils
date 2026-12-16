// Favourite toggling and small pure helpers of the page, run for real with a stubbed DOM.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const grab = (re) => { const m = html.match(re); assert.ok(m, 'not found: ' + re); return m[0]; };

function load(storage) {
  const src = [
    grab(/const esc = [^\n]+/),
    grab(/const FAV_KEY = [^\n]+/),
    grab(/function loadFavs\(\)[^\n]+/),
    grab(/function saveFavs\(s\)[^\n]+/),
    grab(/function isFav\(e\)[^\n]+/),
    grab(/function toggleFav\(\) \{[\s\S]*?\n\}/),
    grab(/function starSVG\(filled\) \{[\s\S]*?\n\}/),
  ].join('\n');
  return new Function('localStorage', 'syncPanelFav', 'render',
    `let favs = new Set(); let activeExpr = null; ${src}
     return { esc, isFav, toggleFav, starSVG, setActive(e){activeExpr=e;}, favs(){return favs;} };`)(storage, () => {}, () => {});
}
const stub = () => { const m = {}; return { getItem: () => m.v ?? null, setItem: (_, v) => { m.v = v; }, m }; };

test('esc escapes &, < and >', () => {
  assert.equal(load(stub()).esc('a<b>&c'), 'a&lt;b&gt;&amp;c');
});

test('toggleFav adds then removes the active title and persists it', () => {
  const s = stub();
  const p = load(s);
  p.toggleFav(); // no active expression: no-op
  assert.equal(s.m.v, undefined);
  const e = { title: 'Wiggle' };
  p.setActive(e);
  p.toggleFav();
  assert.ok(p.isFav(e));
  assert.deepEqual(JSON.parse(s.m.v), ['Wiggle']);
  p.toggleFav();
  assert.ok(!p.isFav(e));
  assert.deepEqual(JSON.parse(s.m.v), []);
});

test('starSVG is filled only for a favourite', () => {
  const p = load(stub());
  assert.match(p.starSVG(true), /fill="#f4c430"/);
  assert.match(p.starSVG(false), /fill="none"/);
});
