'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
function slice(name) {
  const start = html.indexOf('function ' + name + '(');
  return html.slice(start, html.indexOf('\n}\n', start) + 3);
}
function render(history) {
  const el = { innerHTML: '' };
  const scope = { world: { history }, AGENT_COLORS: {}, document: { getElementById: () => el } };
  vm.runInNewContext(slice('escapeTickerText') + slice('renderHistory') + '\nrenderHistory();', scope);
  return el.innerHTML;
}
test('history panel shows chronicle headlines instead of undefined', () => {
  const out = render([{ day: 215, headline: 'Fennel Tokenwright was born' }]);
  assert.match(out, /Fennel Tokenwright was born/);
  assert.doesNotMatch(out, /undefined/);
  assert.match(out, /Day 215/);
});
test('history panel keeps visitor text and escapes markup', () => {
  const out = render([{ day: 3, text: '<b>visit</b>', headline: 'ignored' }, { day: 4 }]);
  assert.match(out, /&lt;b&gt;visit&lt;\/b&gt;/);
  assert.doesNotMatch(out, /ignored|<b>|undefined/);
  const evil = render([{ day: 5, headline: '<img src=x onerror=alert(1)>' }]);
  assert.doesNotMatch(evil, /<img/);
  assert.match(evil, /&lt;img/);
});
