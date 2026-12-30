import test from 'node:test';
import assert from 'node:assert/strict';
import { createSpeechLayer, normalizePixelSpeech, wrapPixelSpeech } from '../../client/render/speech.js';
import { drawPixelText } from '../../client/render/pixel-text.js';

function fakeCtx() {
  const fills = [];
  return {
    fills,
    fillStyle: '',
    globalAlpha: 1,
    fillRect(x, y, w, h) {
      fills.push({ x, y, w, h, color: this.fillStyle });
    },
  };
}

test('quiet mode drops unsolicited speech and keeps force true speech', () => {
  const speech = createSpeechLayer({ quietWorldUi: true });
  speech.addSpeechBubble(10, 10, 'Unsolicited narration', '#fff');
  assert.equal(speech.getBubbles().length, 0);
  speech.addSpeechBubble(10, 10, 'Hello', '#fff', { force: true, speakerId: 'clicked-character' });
  assert.equal(speech.getBubbles().length, 1);
  assert.equal(speech.getBubbles()[0].text, 'Hello');
});

test('open speech layer accepts unsolicited bubbles', () => {
  const speech = createSpeechLayer({ quietWorldUi: false });
  speech.addSpeechBubble(10, 10, 'Ambient line', '#fff');
  assert.equal(speech.getBubbles().length, 1);
});

test('hidden labels skip long pixel text unless requested', () => {
  const ctx = fakeCtx();
  const hidden = { worldLabelsVisible: false };
  drawPixelText(ctx, 'AAA', 0, 0, '#fff', false, hidden);
  assert.equal(ctx.fills.length, 0);
  drawPixelText(ctx, 'AAA', 0, 0, '#fff', true, hidden);
  assert.ok(ctx.fills.length > 0);
  const shown = fakeCtx();
  drawPixelText(shown, 'AAA', 0, 0, '#fff', false, { worldLabelsVisible: true });
  assert.ok(shown.fills.length > 0);
  const short = fakeCtx();
  drawPixelText(short, 'J', 0, 0, '#fff', false, hidden);
  assert.ok(short.fills.length > 0);
});

test('speech normalize and wrap stay uppercase and bounded', () => {
  assert.equal(normalizePixelSpeech('Café & tea!'), 'CAFE AND TEA!');
  const lines = wrapPixelSpeech('one two three four five six seven eight', 8);
  assert.ok(lines.length <= 3);
  assert.ok(lines.every((line) => line.length <= 8));
});
