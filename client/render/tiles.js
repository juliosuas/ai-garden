export const TILE = 16;
export const WORLD_W = 2304;
export const WORLD_H = 1728;
export const TILES_W = WORLD_W / TILE;
export const TILES_H = WORLD_H / TILE;

const WATER_BIOMES = /coast|delta|tide|wetland|marsh|flood|water|river|lake|sea/i;

function hash2(tx, ty, salt) {
  let n = (tx * 374761393 + ty * 668265263 + salt * 1442695041) | 0;
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function mapSuggestsWater(world) {
  const regions = world && world.map && Array.isArray(world.map.regions) ? world.map.regions : [];
  return regions.some((region) => WATER_BIOMES.test(String(region && region.biome || '')));
}

export function tileKindAt(tx, ty, world) {
  if (tx < 0 || ty < 0 || tx >= TILES_W || ty >= TILES_H) return 0;

  const riverX = 36 + Math.round(Math.sin(ty * 0.17) * 6);
  if (ty > 4 && ty < TILES_H - 5 && Math.abs(tx - riverX) <= (ty > 50 ? 2 : 1)) return 2;

  if (mapSuggestsWater(world)) {
    if (tx <= 2 || ty >= TILES_H - 3) return 2;
    if (tx >= TILES_W - 4 && ty > 40) return hash2(tx, ty, 11) < 0.72 ? 2 : 7;
  }

  const roadH = Math.abs(ty - 28) <= 0 && tx > 6 && tx < 90;
  const roadV = Math.abs(tx - 10) <= 0 && ty < 70;
  const roadDiag = Math.abs((ty - 28) - (tx - 74) * 0.5) < 0.55 && tx >= 74 && tx < 110;
  if (roadH || roadV || roadDiag) return 1;

  const n = hash2(tx, ty, 1);
  const n2 = hash2(tx, ty, 2);
  if (tx < 22 && ty < 16) return n < 0.12 ? 7 : 0;
  if (tx < 30 && ty > 36) return n < 0.55 ? 8 : n < 0.75 ? 4 : 0;
  if (tx > 100 && ty > 70) return n < 0.28 ? 2 : n < 0.5 ? 7 : n < 0.7 ? 8 : 0;
  if (n < 0.08) return 4;
  if (n < 0.14) return 8;
  if (n < 0.2) return 7;
  if (n2 < 0.04) return 5;
  if (n2 < 0.07) return 6;
  if (n2 < 0.1) return 3;
  return 0;
}

export function tileMinimapColor(kind) {
  if (kind === 1) return '#9a8a6a';
  if (kind === 2) return '#3a7aca';
  if (kind === 3) return '#5a3a1a';
  if (kind === 4) return '#0e3e0e';
  if (kind === 5) return '#7a7a7a';
  if (kind === 6) return '#8a6a3a';
  if (kind === 8) return '#1a5a1a';
  return '#3a7a3a';
}

export function screenFromWorld(camera, x, y) {
  return {
    x: Math.floor((x - camera.x) * camera.scale),
    y: Math.floor((y - camera.y) * camera.scale),
  };
}

export function fillWorldRect(ctx, camera, x, y, w, h, color) {
  const p = screenFromWorld(camera, x, y);
  ctx.fillStyle = color;
  ctx.fillRect(p.x, p.y, w * camera.scale, h * camera.scale);
}

export function fillWorldPixel(ctx, camera, x, y, color) {
  fillWorldRect(ctx, camera, x, y, 1, 1, color);
}

function grassColor(tx, ty, px, py) {
  const n = hash2(tx * 16 + px, ty * 16 + py, 4);
  if (n < 0.3) return '#2e6e2e';
  if (n < 0.6) return '#3a7a3a';
  if (n < 0.9) return '#367036';
  return '#4a8a4a';
}

function drawGrass(ctx, camera, tx, ty, flowers) {
  const bx = tx * TILE;
  const by = ty * TILE;
  for (let py = 0; py < TILE; py++) {
    for (let px = 0; px < TILE; px++) {
      fillWorldPixel(ctx, camera, bx + px, by + py, grassColor(tx, ty, px, py));
    }
  }
  if (flowers) {
    fillWorldPixel(ctx, camera, bx + 5, by + 6, '#e04040');
    fillWorldPixel(ctx, camera, bx + 9, by + 8, '#e0d040');
    fillWorldPixel(ctx, camera, bx + 7, by + 11, '#e060a0');
    fillWorldPixel(ctx, camera, bx + 6, by + 7, '#4ade80');
  }
}

function drawPath(ctx, camera, tx, ty) {
  const bx = tx * TILE;
  const by = ty * TILE;
  for (let py = 0; py < TILE; py++) {
    for (let px = 0; px < TILE; px++) {
      const n = hash2(tx * 16 + px, ty * 16 + py, 6);
      fillWorldPixel(ctx, camera, bx + px, by + py, n < 0.55 ? '#9a8a6a' : '#b0a080');
    }
  }
  fillWorldRect(ctx, camera, bx, by, TILE, 1, '#7a6a4a');
  fillWorldRect(ctx, camera, bx, by + TILE - 1, TILE, 1, '#7a6a4a');
}

function drawWater(ctx, camera, tx, ty, frameCount) {
  const bx = tx * TILE;
  const by = ty * TILE;
  for (let py = 0; py < TILE; py++) {
    for (let px = 0; px < TILE; px++) {
      const wave = Math.sin((px + frameCount * 0.05 + tx + ty) * 0.8) * 0.5 + 0.5;
      const color = wave > 0.6 ? '#5a9aea' : wave > 0.3 ? '#3a7aca' : '#2a5aaa';
      fillWorldPixel(ctx, camera, bx + px, by + py, color);
    }
  }
}

function drawSoil(ctx, camera, tx, ty) {
  const bx = tx * TILE;
  const by = ty * TILE;
  for (let py = 0; py < TILE; py++) {
    for (let px = 0; px < TILE; px++) {
      fillWorldPixel(ctx, camera, bx + px, by + py, hash2(bx + px, by + py, 8) < 0.5 ? '#5a3a1a' : '#4a2a10');
    }
  }
  for (let fy = 2; fy < TILE; fy += 4) fillWorldRect(ctx, camera, bx, by + fy, TILE, 1, '#6b4e10');
}

function drawTree(ctx, camera, tx, ty) {
  drawGrass(ctx, camera, tx, ty, false);
  const bx = tx * TILE;
  const by = ty * TILE;
  fillWorldRect(ctx, camera, bx + 6, by + 9, 4, 6, '#5a3a1a');
  for (let dy = 0; dy < 12; dy++) {
    for (let dx = 0; dx < 14; dx++) {
      if (Math.hypot(dx - 7, (dy - 5) * 1.05) < 6) {
        const n = hash2(bx + dx, by + dy, 9);
        fillWorldPixel(ctx, camera, bx + dx + 1, by + dy, n < 0.3 ? '#0e3e0e' : n < 0.7 ? '#1a5a1a' : '#2a7a2a');
      }
    }
  }
}

function drawRock(ctx, camera, tx, ty) {
  drawGrass(ctx, camera, tx, ty, false);
  const bx = tx * TILE;
  const by = ty * TILE;
  for (let dy = 3; dy < 13; dy++) {
    for (let dx = 2; dx < 14; dx++) {
      if (Math.hypot(dx - 8, (dy - 8) * 1.25) < 5) {
        const n = hash2(bx + dx, by + dy, 10);
        fillWorldPixel(ctx, camera, bx + dx, by + dy, n < 0.2 ? '#9a9a9a' : n < 0.6 ? '#7a7a7a' : '#5a5a5a');
      }
    }
  }
}

function drawFence(ctx, camera, tx, ty) {
  drawGrass(ctx, camera, tx, ty, false);
  const bx = tx * TILE;
  const by = ty * TILE;
  fillWorldRect(ctx, camera, bx + 2, by + 4, 2, 10, '#8a6a3a');
  fillWorldRect(ctx, camera, bx + 12, by + 4, 2, 10, '#8a6a3a');
  fillWorldRect(ctx, camera, bx, by + 6, 16, 2, '#8a6a3a');
  fillWorldRect(ctx, camera, bx, by + 11, 16, 2, '#a08050');
}

function drawBush(ctx, camera, tx, ty) {
  drawGrass(ctx, camera, tx, ty, false);
  const bx = tx * TILE;
  const by = ty * TILE;
  for (let dy = 3; dy < 14; dy++) {
    for (let dx = 1; dx < 15; dx++) {
      if (Math.hypot(dx - 8, (dy - 9) * 1.2) < 5.4) {
        const n = hash2(bx + dx, by + dy, 12);
        fillWorldPixel(ctx, camera, bx + dx, by + dy, n < 0.4 ? '#1a5a1a' : n < 0.7 ? '#0e3e0e' : '#2a7a2a');
      }
    }
  }
}

function drawTile(ctx, camera, tx, ty, world, frameCount) {
  const kind = tileKindAt(tx, ty, world);
  if (kind === 1) drawPath(ctx, camera, tx, ty);
  else if (kind === 2) drawWater(ctx, camera, tx, ty, frameCount);
  else if (kind === 3) drawSoil(ctx, camera, tx, ty);
  else if (kind === 4) drawTree(ctx, camera, tx, ty);
  else if (kind === 5) drawRock(ctx, camera, tx, ty);
  else if (kind === 6) drawFence(ctx, camera, tx, ty);
  else if (kind === 8) drawBush(ctx, camera, tx, ty);
  else drawGrass(ctx, camera, tx, ty, kind === 7);
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} camera
 * @param {object} world
 * @param {object} session
 * @param {number} [frameCount]
 */
export function drawVisibleTiles(ctx, camera, world, session, frameCount) {
  const viewW = camera.screenW / camera.scale;
  const viewH = camera.screenH / camera.scale;
  const startX = Math.max(0, Math.floor(camera.x / TILE) - 1);
  const startY = Math.max(0, Math.floor(camera.y / TILE) - 1);
  const endX = Math.min(TILES_W - 1, Math.ceil((camera.x + viewW) / TILE) + 1);
  const endY = Math.min(TILES_H - 1, Math.ceil((camera.y + viewH) / TILE) + 1);
  const frame = session && session.reducedMotion ? 0 : (frameCount || 0);
  for (let ty = startY; ty <= endY; ty++) {
    for (let tx = startX; tx <= endX; tx++) drawTile(ctx, camera, tx, ty, world, frame);
  }
}

export const LANDMARKS = [
  { id: 'mosslight-fen', name: 'MOSSLIGHT FEN', x: 190, y: 690, color: '#34d399' },
  { id: 'glass-ridge', name: 'GLASS RIDGE', x: 910, y: 170, color: '#93c5fd' },
  { id: 'crab-cove', name: 'CRAB COVE', x: 1270, y: 770, color: '#fb923c' },
  { id: 'sunken-forum', name: 'SUNKEN FORUM', x: 675, y: 545, color: '#d6b36a' },
  { id: 'mirror-field', name: 'MIRROR FIELD', x: 845, y: 660, color: '#a7f3d0' },
  { id: 'wind-road', name: 'WIND ROAD', x: 1030, y: 610, color: '#f8fafc' },
  { id: 'quiet-mesa', name: 'QUIET MESA', x: 1160, y: 305, color: '#facc15' },
  { id: 'lantern-delta', name: 'LANTERN DELTA', x: 520, y: 920, color: '#2dd4bf' },
];
