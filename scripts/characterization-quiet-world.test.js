'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const runtime = fs.readFileSync(path.join(ROOT, 'js', 'garden', 'runtime.js'), 'utf8');
const quietJs = fs.readFileSync(path.join(ROOT, 'experiments', 'quiet-world.js'), 'utf8');
const quietCss = fs.readFileSync(path.join(ROOT, 'experiments', 'quiet-world.css'), 'utf8');

test('the living page boots the quiet world shell and demo flag', () => {
  assert.match(index, /<body class="garden-quiet">/);
  assert.match(index, /get\('demo'\) === '1'/);
  assert.match(index, /garden-demo/);
  assert.match(index, /experiments\/quiet-world\.js/);
  assert.match(index, /experiments\/quiet-world\.css/);
  assert.match(index, /js\/garden\/runtime\.js/);
  assert.match(index, /css\/garden\.css/);
  assert.match(runtime, /experiments\/world-state\.json/);
  assert.match(index, /id="game"/);
  assert.doesNotMatch(index, /const WORLD_W = 2304/);
});

test('quiet world keeps the visitor chrome and recording mode copy', () => {
  assert.match(quietJs, /qw-wordmark">AI Garden/);
  assert.match(quietJs, /Day ' \+ \(world\.chronicle\.day \|\| 1\) \+ ' · Live'/);
  assert.match(quietJs, /Explore /);
  assert.match(quietJs, /Your world/);
  assert.match(quietJs, /Latest traces/);
  assert.match(quietJs, /params\.get\('demo'\) === '1'/);
  assert.match(quietJs, /params\.get\('tour'\) !== '1'/);
  assert.match(quietCss, /garden-demo/);
});

test('quiet overview reads chronicle event headlines, not visitor text', () => {
  assert.match(quietJs, /day\.events \|\| \[\]/);
  assert.match(quietJs, /filter\(event => event && typeof event\.headline === 'string'\)/);
  assert.match(quietJs, /item\.textContent = event\.headline/);
  assert.doesNotMatch(quietJs, /item\.textContent = event\.text/);
});
