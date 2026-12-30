const GLYPHS = {
  A: '010101111101101',
  B: '110101110101110',
  C: '011100100100011',
  D: '110101101101110',
  E: '111100110100111',
  F: '111100110100100',
  G: '011100101101011',
  H: '101101111101101',
  I: '111010010010111',
  J: '001001001101010',
  K: '101101110101101',
  L: '100100100100111',
  M: '101111111101101',
  N: '101111111111101',
  O: '010101101101010',
  P: '110101110100100',
  Q: '010101101111011',
  R: '110101110101101',
  S: '011100010001110',
  T: '111010010010010',
  U: '101101101101111',
  V: '101101101101010',
  W: '101101111111101',
  X: '101101010101101',
  Y: '101101010010010',
  Z: '111001010100111',
  0: '111101101101111',
  1: '010110010010111',
  2: '111001111100111',
  3: '111001111001111',
  4: '101101111001001',
  5: '111100111001111',
  6: '111100111101111',
  7: '111001001001001',
  8: '111101111101111',
  9: '111101111001111',
  '-': '000000111000000',
  '.': '000000000000010',
  ':': '000010000010000',
  '/': '001001010100100',
  '!': '010010010000010',
  ' ': '000000000000000',
  '?': '111001010000010',
  "'": '010010000000000',
};

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} text
 * @param {number} x
 * @param {number} y
 * @param {string} color
 * @param {boolean} [requested]
 * @param {{ worldLabelsVisible: boolean }} view
 */
export function drawPixelText(ctx, text, x, y, color, requested, view) {
  const value = String(text == null ? '' : text);
  const labelsVisible = !!(view && view.worldLabelsVisible);
  if (!labelsVisible && requested !== true && value.length > 2) return;
  if (!ctx || typeof ctx.fillRect !== 'function') return;
  ctx.fillStyle = color || '#f8fafc';
  let cursor = x;
  for (const raw of value.toUpperCase()) {
    const glyph = GLYPHS[raw];
    if (!glyph) {
      cursor += 3;
      continue;
    }
    for (let i = 0; i < glyph.length; i++) {
      if (glyph[i] === '1') ctx.fillRect(cursor + (i % 3), y + ((i / 3) | 0), 1, 1);
    }
    cursor += 4;
  }
}

export function pixelTextWidth(text) {
  return String(text || '').length * 4;
}
