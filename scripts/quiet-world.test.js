'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');

let api;
test.before(async () => {
  api = await import('./client-test-bridge.mjs');
});

test('enlarged drawer map maps its visual center to the center of the world', () => {
  const quiet = api.quietWorldApi();
  const context = { MC: { width: 176, height: 132, getBoundingClientRect: () => ({ width: 352, height: 264 }) },
    WORLD_W: 2304, WORLD_H: 1728, minimapZoomed: false };
  const center = quiet.minimapToWorld(context, 176, 132);
  assert.equal(center.x, 1152); assert.ok(Math.abs(center.y - 864) < 1e-9);
  const edge = quiet.minimapToWorld(context, 352, 264);
  assert.equal(edge.x, 2304); assert.ok(Math.abs(edge.y - 1728) < 1e-9);
});
test('zoomed map retains the camera-centered mapping after CSS scaling', () => {
  const quiet = api.quietWorldApi();
  const context = { MC: { width: 176, height: 132, getBoundingClientRect: () => ({ width: 264, height: 198 }) },
    WORLD_W: 2304, WORLD_H: 1728, minimapZoomed: true, camX: 200, camY: 100, screenW: 1200, screenH: 720, SCALE: 3 };
  const center = quiet.minimapToWorld(context, 132, 99);
  assert.equal(center.x, 400); assert.equal(center.y, 220);
});
test('quiet world suppresses unsolicited speech but retains requested character speech', () => {
  const quiet = api.quietWorldApi();
  const speech = quiet.createSpeechLayer({ quietWorldUi: true });
  speech.addSpeechBubble(10, 10, 'Unsolicited narration', '#fff');
  assert.equal(speech.getBubbles().length, 0);
  speech.addSpeechBubble(10, 10, 'Hello', '#fff', { force: true, speakerId: 'clicked-character' });
  assert.equal(speech.getBubbles().length, 1);
  assert.equal(speech.getBubbles()[0].text, 'Hello');
});
test('quiet labels preserve requested speech and can be turned back on', () => {
  const quiet = api.quietWorldApi();
  let pixels = 0;
  const ctx = { fillRect() { pixels++; }, set fillStyle(_) {} };
  quiet.drawPixelText(ctx, 'AAA', 0, 0, '#fff', false, { worldLabelsVisible: false });
  assert.equal(pixels, 0);
  quiet.drawPixelText(ctx, 'AAA', 0, 0, '#fff', true, { worldLabelsVisible: false });
  assert.ok(pixels > 0);
  pixels = 0;
  quiet.drawPixelText(ctx, 'AAA', 0, 0, '#fff', false, { worldLabelsVisible: true });
  assert.ok(pixels > 0);
});
