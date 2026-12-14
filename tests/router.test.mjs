// Router and tag filter run for real against a tiny fake DOM; nav buttons match the pages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const fn = (re) => html.match(re)[0];

const pageIds = [...html.matchAll(/class="page[^"]*"\s+id="page-([\w-]+)"|id="page-([\w-]+)"\s+class="page/g)].map((m) => m[1] || m[2]);
const navPages = [...html.matchAll(/class="nav-btn[^"]*"[^>]*data-page="([\w-]+)"|data-page="([\w-]+)"[^>]*class="nav-btn/g)].map((m) => m[1] || m[2]);

test('every nav button targets an existing page', () => {
  assert.ok(pageIds.length > 0 && navPages.length > 0);
  for (const p of navPages) assert.ok(pageIds.includes(p), `nav button without page: ${p}`);
});

const el = (props) => {
  const set = new Set();
  return { ...props, style: {}, classList: { toggle: (c, on) => (on ? set.add(c) : set.delete(c)), has: (c) => set.has(c) } };
};

test('applyRoute activates the page of the hash and defaults to expressions', () => {
  const src = fn(/function applyRoute\(\) \{[\s\S]*?\n\}/);
  const run = (hash) => {
    const pages = pageIds.map((id) => el({ id: 'page-' + id }));
    const navs = navPages.map((p) => el({ dataset: { page: p } }));
    const counter = el({});
    const doc = { querySelectorAll: (s) => (s === '.page' ? pages : navs) };
    new Function('document', 'window', '$', src + '; applyRoute();')(doc, { location: { hash } }, () => counter);
    return { pages, navs, counter };
  };
  const a = run('');
  assert.ok(a.pages.find((p) => p.id === 'page-expressions').classList.has('active'));
  assert.equal(a.counter.style.display, '');
  const other = pageIds.find((p) => p !== 'expressions');
  const b = run('#' + other);
  assert.deepEqual(b.pages.filter((p) => p.classList.has('active')).map((p) => p.id), ['page-' + other]);
  assert.equal(b.counter.style.display, 'none');
});

test('ftag toggles the active tag and re-lights the "Tout" tab', () => {
  const src = fn(/function ftag\(t\) \{[\s\S]*?\n\}/);
  const tabs = ['', 'boucle', 'wiggle'].map((t) => el({ dataset: { tag: t } }));
  const doc = { querySelectorAll: () => tabs, querySelector: () => tabs[0] };
  let renders = 0;
  const st = new Function('document', 'render', `var activeTag = null; ${src}
    return { ftag, get: () => activeTag };`)(doc, () => renders++);
  st.ftag('wiggle');
  assert.equal(st.get(), 'wiggle');
  assert.ok(tabs[2].classList.has('on') && !tabs[0].classList.has('on'));
  st.ftag('wiggle');
  assert.equal(st.get(), null);
  assert.ok(tabs[0].classList.has('on') && !tabs[2].classList.has('on'));
  assert.equal(renders, 2);
});
