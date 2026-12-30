import { drawPixelText } from './pixel-text.js';

/**
 * @param {string} text
 * @returns {string}
 */
export function normalizePixelSpeech(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' AND ')
    .replace(/[^a-zA-Z0-9 .:!?'\/-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
}

/**
 * @param {string} text
 * @param {number} maxChars
 * @returns {string[]}
 */
export function wrapPixelSpeech(text, maxChars) {
  const limit = Math.max(1, Number(maxChars) || 14);
  const words = normalizePixelSpeech(text).split(' ').filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? line + ' ' + word : word;
    if (next.length <= limit) {
      line = next;
    } else {
      if (line) lines.push(line);
      line = word.length > limit ? word.slice(0, limit - 1) + '-' : word;
    }
    if (lines.length >= 3) break;
  }
  if (line && lines.length < 3) lines.push(line);
  return lines.length ? lines : ['...'];
}

/**
 * @param {{ quietWorldUi: boolean }} options
 */
export function createSpeechLayer(options) {
  const quietWorldUi = !!(options && options.quietWorldUi);
  const bubbles = [];

  return {
    addSpeechBubble(x, y, text, color, bubbleOptions) {
      const opts = bubbleOptions || {};
      if (quietWorldUi && opts.force !== true) return;
      const speakerId = opts.speakerId || '';
      if (speakerId && bubbles.some((bubble) => bubble.speakerId === speakerId && bubble.life > 24)) return;
      if (!opts.force && bubbles.length >= 2) return;
      const lines = wrapPixelSpeech(text, opts.maxChars || 14);
      const longest = lines.reduce((max, line) => Math.max(max, line.length), 0);
      const life = opts.life || 115;
      bubbles.push({
        x,
        y,
        lines,
        text: String(text == null ? '' : text),
        life,
        maxLife: life,
        color: color || '#4ade80',
        speakerId,
        w: longest * 4 + 9,
        h: lines.length * 6 + 8,
      });
      if (bubbles.length > 3) bubbles.splice(0, bubbles.length - 3);
    },
    getBubbles() {
      return bubbles.map((bubble) => ({ ...bubble, lines: bubble.lines.slice() }));
    },
    update() {
      for (let i = bubbles.length - 1; i >= 0; i--) {
        bubbles[i].life -= 1;
        if (bubbles[i].life <= 0) bubbles.splice(i, 1);
      }
    },
    draw(ctx, camera) {
      if (!ctx || !camera) return;
      const view = { worldLabelsVisible: true };
      for (const bubble of bubbles) {
        const fade = bubble.life < 18 ? bubble.life / 18 : 1;
        const sx = Math.round((bubble.x - camera.x) * camera.scale - bubble.w / 2);
        const sy = Math.round((bubble.y - camera.y) * camera.scale - bubble.h - 6);
        ctx.globalAlpha = fade;
        ctx.fillStyle = 'rgba(8,12,18,0.86)';
        ctx.fillRect(sx, sy, bubble.w, bubble.h);
        ctx.fillStyle = bubble.color;
        ctx.fillRect(sx, sy, bubble.w, 1);
        ctx.fillRect(sx, sy + bubble.h - 1, bubble.w, 1);
        ctx.fillRect(sx, sy, 1, bubble.h);
        ctx.fillRect(sx + bubble.w - 1, sy, 1, bubble.h);
        bubble.lines.forEach((line, index) => {
          drawPixelText(ctx, line, sx + 4, sy + 3 + index * 6, '#f8fafc', true, view);
        });
        ctx.globalAlpha = 1;
      }
    },
  };
}
