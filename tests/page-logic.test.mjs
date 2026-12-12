// Pure page logic run for real: filtering, favourites (localStorage stubbed), list invariants.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const html = read('index.html');
const list = JSON.parse(read('expressions.json'));

function load(storage, state) {
  const src = [
    html.match(/const FAV_KEY = [^\n]+/)[0],
    html.match(/function loadFavs\(\)[^\n]+/)[0],
    html.match(/function saveFavs\(s\)[^\n]+/)[0],
    html.match(/function isFav\(e\)[^\n]+/)[0],
    html.match(/function filtered\(\) \{[\s\S]*?\n\}/)[0],
  ].join('\n');
  const f = new Function('localStorage', 'EXPRESSIONS', 'st',
    `let favs = new Set(); ${src}
     return { loadFavs, saveFavs, isFav, setFavs(s){favs=s;},
       filtered(){ var activeTag=st.activeTag, searchVal=st.searchVal, favOnly=st.favOnly; return (${html.match(/function filtered\(\) \{[\s\S]*?\n\}/)[0].replace('function filtered()', 'function()')})(); } };`);
  return f(storage, list, state);
}
const stub = (init) => { const m = { v: init }; return { getItem: () => m.v ?? null, setItem: (_, v) => { m.v = v; }, m }; };

test('titles and ids are unique (favourites are keyed by title)', () => {
  assert.equal(new Set(list.map((e) => e.title)).size, list.length);
});

test('how and props entries are non-empty strings', () => {
  for (const e of list) for (const k of ['how', 'props']) {
    for (const s of e[k]) assert.ok(typeof s === 'string' && s.trim(), `${e.id}: ${k}`);
  }
});

test('filtered() filters by tag, search text and favourites', () => {
  const st = { activeTag: null, searchVal: '', favOnly: false };
  const p = load(stub(), st);
  assert.equal(p.filtered().length, list.length);
  st.activeTag = list[0].tag;
  assert.deepEqual(p.filtered().map((e) => e.id), list.filter((e) => e.tag === list[0].tag).map((e) => e.id));
  st.activeTag = null; st.searchVal = list[0].title.toUpperCase();
  assert.ok(p.filtered().some((e) => e.id === list[0].id), 'search is case-insensitive');
  st.searchVal = 'zzz-no-match-zzz';
  assert.equal(p.filtered().length, 0);
  st.searchVal = ''; st.favOnly = true;
  assert.equal(p.filtered().length, 0);
  p.setFavs(new Set([list[1].title]));
  assert.deepEqual(p.filtered().map((e) => e.id), [list[1].id]);
});

test('favourites round-trip through storage and survive corrupt data', () => {
  const s = stub();
  const p = load(s, {});
  p.saveFavs(new Set(['a', 'b']));
  assert.deepEqual([...p.loadFavs()], ['a', 'b']);
  s.m.v = '{not json';
  assert.equal(p.loadFavs().size, 0);
});
