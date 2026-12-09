// The one list read by the page and the AE panel: every entry complete, ids unique, tags known.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const list = JSON.parse(readFileSync(new URL('../expressions.json', import.meta.url), 'utf8'));
const TAGS = ['boucle', 'wiggle', 'mouvement', 'utilitaire', 'temps'];

test('every expression is complete', () => {
  for (const e of list) {
    for (const k of ['id', 'title', 'tag', 'desc', 'code']) assert.ok(typeof e[k] === 'string' && e[k].trim(), `${e.id}: ${k}`);
    assert.ok(Array.isArray(e.props) && e.props.length, `${e.id}: props`);
    assert.ok(Array.isArray(e.how), `${e.id}: how`);
  }
});

test('ids are unique and tags known', () => {
  const ids = list.map((e) => e.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const e of list) assert.ok(TAGS.includes(e.tag), `${e.id}: unknown tag ${e.tag}`);
});
