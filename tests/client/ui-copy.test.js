'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const root = path.join(__dirname, '../..');
const enPath = path.join(root, 'client/i18n/en.js');
const cssPath = path.join(root, 'client/styles/quiet.css');

const SPANISH = /[áéíóúñÁÉÍÓÚÑ¿¡]|Sin conexión|mostrando última versión/;
const ENGLISH_HINT = /[A-Za-z]/;

function collectCopy(value, bag) {
  if (typeof value === 'string') {
    bag.push(value);
    return;
  }
  if (typeof value === 'function') {
    const result = value(221);
    if (typeof result === 'string') bag.push(result);
  }
}

test('every value in client/i18n/en.js is English', async () => {
  const mod = await import(pathToFileURL(enPath).href);
  assert.equal(typeof mod.en, 'object');
  const values = [];
  for (const value of Object.values(mod.en)) collectCopy(value, values);
  assert.ok(values.length > 0, 'en.js exports copy');
  for (const text of values) {
    assert.equal(typeof text, 'string');
    assert.equal(SPANISH.test(text), false, 'Spanish copy: ' + text);
    if (text.trim() && /[^\d×x+\-./: ]/.test(text)) {
      assert.equal(ENGLISH_HINT.test(text), true, 'copy is not English: ' + text);
    }
  }
  assert.equal(mod.en.wordmark, 'AI Garden');
  assert.equal(mod.en.hint, 'Drag to look around. Tap to discover.');
  assert.equal(mod.en.offlineToast, "The shared world didn't load. Use http://localhost:8000 for the live version.");
  assert.equal(mod.en.dayLive(221), 'Day 221 · Live');
  assert.equal(mod.en.localWorld, 'Local world');
  assert.equal(mod.en.historyEmpty, 'History begins with what happens here.');
});

test('quiet.css contains garden-demo hide rules and the 600px bottom sheet rule', () => {
  const css = fs.readFileSync(cssPath, 'utf8');
  assert.match(css, /body\.garden-demo/);
  assert.match(css, /body\.garden-demo[\s\S]*\.garden-sound/);
  assert.match(css, /body\.garden-demo[\s\S]*\.garden-world/);
  assert.match(css, /body\.garden-demo[\s\S]*\.garden-zoom/);
  assert.match(css, /body\.garden-demo[\s\S]*\.garden-explore/);
  assert.match(css, /body\.garden-demo[\s\S]*\.garden-hint/);
  assert.match(css, /body\.garden-demo[\s\S]*\.garden-offline/);
  assert.match(css, /body\.garden-demo[\s\S]*#offline-toast/);
  assert.match(css, /display:\s*none\s*!important/);
  assert.match(css, /@media\s*\(\s*max-width:\s*600px\s*\)/);
  assert.match(css, /bottom sheet/);
  assert.match(css, /@media\s*\(\s*max-width:\s*600px\s*\)[\s\S]*\.garden-panel[\s\S]*margin:\s*auto 0 0/);
  assert.match(css, /@media\s*\(\s*max-width:\s*600px\s*\)[\s\S]*\.garden-zoom[\s\S]*display:\s*none/);
});

test('overview traces never yield the string undefined', async () => {
  const panels = await import(pathToFileURL(path.join(root, 'client/ui/panels.js')).href);
  const traces = panels.overviewTraceHeadlines([
    { day: 221, headline: 'Construction paused', events: [{ headline: 'Orchard rests' }] },
    { day: 220, text: 'Older note' },
    { day: 219, headline: undefined, events: [{ headline: undefined }] }
  ]);
  assert.ok(traces.every((line) => typeof line === 'string' && line !== 'undefined' && !/\bundefined\b/.test(line)));
  assert.deepEqual(panels.overviewTraceHeadlines([]), []);
  assert.equal(panels.dayStatusText({ worldReady: true, sharedWorldLoaded: true }, { chronicle: { day: 221 } }), 'Day 221 · Live');
  assert.equal(panels.dayStatusText({ worldReady: true, offline: true }, { day: 1 }), 'Local world');
});
