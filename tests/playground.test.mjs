import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = (name) => readFileSync(new URL('../playground/' + name, import.meta.url), 'utf8');

test('Playground has no API calls, remote widgets or absolute asset paths', () => {
  const html = source('index.html');
  assert.match(html, /connect-src 'none'/);
  assert.match(html, /img-src 'self' blob:/);
  assert.doesNotMatch(html, /<(?:iframe|form|object|embed)\b/i);
  for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    assert.ok(url.startsWith('./') || url === 'https://github.com/manuel-512/tide-community');
  }
  const js = source('app.js');
  assert.doesNotMatch(js, /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|\/api\//);
  assert.match(js, /\.\/studio\.js/);
  assert.match(js, /\.\/library\.js/);
});

test('The public editor wires all referenced elements to unique IDs', () => {
  const ids = Array.from(source('index.html').matchAll(/\bid="([^"]+)"/g), (m) => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, id] of source('app.js').matchAll(/\$\(['"]([^'"]+)['"]\)/g)) {
    assert.ok(ids.includes(id), id);
  }
});
