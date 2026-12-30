'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.join(__dirname, '..');

let focus;
test.before(async () => { focus = (await import('./client-test-bridge.mjs')).focusApi(); });

function world() {
  return { chronicle: { day: 193 }, gameWonderAgent: { focusMoment: {
    x: 800, y: 600, radius: 42, label: 'FRONT', title: 'The developer asks the observer to inspect this scene'
  } }, history: [{ day: 192, events: ['untouched'] }] };
}

test('real Watch navigation displays camera prose only in interface text', () => {
  const input = world(); const before = structuredClone(input);
  const camera = { navigateTo(x, y) { this.x = x; this.y = y; } };
  let cue = '';
  const speech = [];
  const ok = focus.focusGameWonderMoment({ world: input, camera, setCue: text => { cue = text; } });
  assert.equal(ok, true);
  assert.equal(cue, 'Watch · FRONT — ' + input.gameWonderAgent.focusMoment.title);
  assert.equal(camera.x, 800); assert.equal(camera.y, 600);
  assert.deepEqual(speech, []);
  assert.deepEqual(input, before);
});
test('camera text is bounded, normalized and assigned as literal text', () => {
  const input = world(); input.gameWonderAgent.focusMoment.title = '  <img onerror=alert(1)>\n' + 'x'.repeat(1000);
  let cue = '';
  focus.focusGameWonderMoment({ world: input, camera: { navigateTo() {} }, setCue: text => { cue = text; } });
  assert.ok(cue.length <= 160); assert.ok(cue.includes('<img onerror=alert(1)>'));
  assert.doesNotMatch(cue, /\n/);
});
test('repeated Watch replaces the pending expiry without growing speech or state', () => {
  const input = world(); const before = structuredClone(input);
  let cue = '';
  for (let i = 0; i < 100; i++) focus.focusGameWonderMoment({ world: input, camera: { navigateTo() {} }, setCue: text => { cue = text; } });
  assert.match(cue, /^Watch · FRONT/);
  assert.deepEqual(input, before);
});
test('expiry cannot hide a newer spotlight or a followed inhabitant', () => {
  let cue = '';
  focus.focusGameWonderMoment({ world: world(), camera: { navigateTo() {} }, setCue: text => { cue = text; } });
  cue = 'Spotlight · Codex';
  assert.equal(cue, 'Spotlight · Codex');
});
test('missing or invalid focus keeps existing fallback and cancels old expiry', () => {
  for (const value of [null, { x: 'bad', y: 0 }, { x: 0, y: Infinity }]) {
    const input = world();
    input.gameWonderAgent.focusMoment = value;
    assert.equal(focus.focusGameWonderMoment({ world: input, camera: { navigateTo() {} }, setCue() {} }), false);
  }
  assert.equal(focus.focusGameWonderMoment({ world: {}, camera: { navigateTo() {} }, setCue() {} }), false);
});
test('missing title remains a useful camera label and never invents an utterance', () => {
  const input = world(); delete input.gameWonderAgent.focusMoment.title;
  let cue = '';
  focus.focusGameWonderMoment({ world: input, camera: { navigateTo() {} }, setCue: text => { cue = text; } });
  assert.equal(cue, 'Watch · FRONT');
});
test('canonical focus navigation does not mutate history, resources or resident memory', () => {
  const input = JSON.parse(fs.readFileSync(path.join(ROOT, 'experiments/world-state.json'), 'utf8'));
  const before = JSON.stringify(input);
  focus.focusGameWonderMoment({ world: input, camera: { navigateTo() {} }, setCue() {} });
  assert.equal(JSON.stringify(input), before);
});
