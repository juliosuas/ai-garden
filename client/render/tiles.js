import { gardenStage } from '../world/structure-defs.js';

export const TILE = 16;
export const WORLD_W = 2304;
export const WORLD_H = 1728;
export const TILES_W = WORLD_W / TILE;
export const TILES_H = WORLD_H / TILE;

export const PAL = {
  grass1: '#3a7a3a', grass2: '#2e6e2e', grass3: '#4a8a4a', grass4: '#367036',
  dirt: '#8b6914', dirtDark: '#6b4e10', dirtLight: '#a07828',
  path: '#9a8a6a', pathLight: '#b0a080',
  water: '#3a7aca', waterLight: '#5a9aea', waterDark: '#2a5aaa',
  tree: '#1a5a1a', treeDark: '#0e3e0e', treeLight: '#2a7a2a',
  trunk: '#5a3a1a',
  rock: '#7a7a7a', rockDark: '#5a5a5a', rockLight: '#9a9a9a',
  fence: '#8a6a3a', fenceLight: '#a08050',
  flower_red: '#e04040', flower_yellow: '#e0d040', flower_pink: '#e060a0',
  flower_blue: '#60a0e0', flower_white: '#e0e0d0',
  soil: '#5a3a1a', soilDark: '#4a2a10',
  sprout: '#4ade80',
};

const VILLAGE_TILES = [
  [4, 4, 8, 4, 0, 0, 0, 0, 1, 0, 0, 0, 0, 8, 4, 4, 4, 0, 0, 7, 0, 0, 0, 4],
  [4, 0, 0, 0, 0, 7, 0, 0, 1, 0, 0, 7, 0, 0, 0, 4, 0, 0, 3, 3, 0, 7, 0, 8],
  [8, 0, 3, 3, 3, 0, 0, 0, 1, 0, 0, 0, 0, 5, 0, 8, 0, 0, 3, 3, 0, 0, 0, 0],
  [0, 0, 3, 3, 3, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 7, 0, 0, 0, 5, 0, 0],
  [0, 7, 0, 0, 0, 0, 1, 1, 0, 1, 1, 0, 0, 3, 3, 0, 0, 0, 0, 0, 0, 0, 7, 0],
  [0, 0, 0, 5, 0, 0, 1, 0, 0, 0, 1, 0, 0, 3, 3, 0, 0, 0, 0, 0, 0, 0, 0, 8],
  [6, 6, 0, 0, 0, 0, 1, 0, 2, 2, 1, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 7, 0, 1, 0, 2, 2, 0, 0, 7, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 5, 0, 0, 0, 7, 0, 0, 0, 0, 0],
  [8, 0, 7, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 7, 0, 8, 0, 0, 0, 0, 0, 0, 0, 4],
  [4, 0, 0, 0, 5, 0, 0, 0, 1, 0, 0, 5, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 4],
  [4, 4, 8, 4, 0, 0, 0, 0, 1, 0, 0, 0, 0, 8, 4, 4, 0, 0, 0, 0, 0, 0, 4, 8],
  [0, 0, 0, 7, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 3, 3, 0, 2, 2, 2, 0],
  [0, 7, 0, 0, 0, 0, 0, 0, 1, 0, 0, 7, 0, 0, 0, 0, 0, 3, 3, 0, 2, 2, 2, 0],
  [8, 0, 0, 0, 0, 7, 0, 0, 1, 0, 0, 0, 0, 0, 7, 0, 0, 0, 0, 0, 2, 2, 2, 0],
  [4, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 7, 0, 0, 0, 0, 0, 0, 0],
  [0, 7, 0, 0, 0, 7, 0, 0, 1, 0, 0, 7, 0, 0, 0, 7, 0, 0, 7, 0, 0, 7, 0, 0],
  [6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6],
];

export const LANDMARKS = [
  { id: 'mosslight-fen', name: 'MOSSLIGHT FEN', x: 190, y: 690, color: '#34d399', type: 'fen' },
  { id: 'glass-ridge', name: 'GLASS RIDGE', x: 910, y: 170, color: '#93c5fd', type: 'ridge' },
  { id: 'crab-cove', name: 'CRAB COVE', x: 1270, y: 770, color: '#fb923c', type: 'cove' },
  { id: 'sunken-forum', name: 'SUNKEN FORUM', x: 675, y: 545, color: '#d6b36a', type: 'ruin' },
  { id: 'mirror-field', name: 'MIRROR FIELD', x: 845, y: 660, color: '#a7f3d0', type: 'field' },
  { id: 'wind-road', name: 'WIND ROAD', x: 1030, y: 610, color: '#f8fafc', type: 'road' },
  { id: 'quiet-mesa', name: 'QUIET MESA', x: 1160, y: 305, color: '#facc15', type: 'mesa' },
  { id: 'lantern-delta', name: 'LANTERN DELTA', x: 520, y: 920, color: '#2dd4bf', type: 'delta' },
  { id: 'starfall-plateau', name: 'STARFALL PLATEAU', x: 1635, y: 360, color: '#c084fc', type: 'mesa' },
  { id: 'byte-harbor', name: 'BYTE HARBOR', x: 1885, y: 1210, color: '#38bdf8', type: 'cove' },
  { id: 'oracle-canyon', name: 'ORACLE CANYON', x: 1515, y: 920, color: '#f43f5e', type: 'ruin' },
  { id: 'high-archive', name: 'HIGH ARCHIVE', x: 2035, y: 560, color: '#fde68a', type: 'road' },
  { id: 'stormgate', name: 'STORMGATE', x: 2140, y: 1455, color: '#93c5fd', type: 'ridge' },
  { id: 'far-market', name: 'FAR MARKET', x: 1710, y: 760, color: '#fb923c', type: 'field' },
];

let tileSeed = 42;
function srand(s) { tileSeed = s; }
function rand() {
  tileSeed = (tileSeed * 16807 + 0) % 2147483647;
  return (tileSeed - 1) / 2147483646;
}

export function tileNoise(tx, ty, salt) {
  let n = (tx * 374761393 + ty * 668265263 + salt * 1442695041) | 0;
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function generatedOpenWorldTile(tx, ty) {
  if (ty < VILLAGE_TILES.length && tx < VILLAGE_TILES[ty].length && VILLAGE_TILES[ty][tx] !== undefined) {
    return VILLAGE_TILES[ty][tx];
  }

  const riverX = 38 + Math.round(Math.sin(ty * 0.18) * 5);
  if (ty > 5 && ty < TILES_H - 6 && Math.abs(tx - riverX) <= (ty > 48 ? 2 : 1)) return 2;
  const cove = tx > 72 && ty > 46 && tx < 104 && ty < 76;
  if (cove && tileNoise(tx, ty, 3) < 0.58) return 2;
  const moonBasin = tx > 105 && ty > 64 && tx < 136 && ty < 97 &&
    ((tx - 119) ** 2 / 190 + (ty - 80) ** 2 / 96 < 1.15);
  if (moonBasin) return tileNoise(tx, ty, 8) < 0.68 ? 2 : (tileNoise(tx, ty, 9) < 0.42 ? 7 : 0);

  const mainRoad = (Math.abs(tx - 8) <= 0 && ty < 58) ||
    (Math.abs(ty - 28) <= 0 && tx > 7 && tx < 74) ||
    (Math.abs((ty - 28) - (tx - 74) * 0.55) < 0.55 && tx >= 74 && tx < 90);
  const pilgrimRoad = Math.abs((ty - 14) - (tx - 18) * 0.38) < 0.5 && tx > 18 && tx < 70;
  const coastRoad = cove && Math.abs((ty - 52) - Math.sin(tx * 0.28) * 3) < 0.5 && tx < 91;
  const ridgeRoad = Math.abs((ty - 42) + (tx - 66) * 0.26) < 0.48 && tx > 48 && tx < 86;
  const meadowLoop = Math.abs((tx - 62) ** 2 / 220 + (ty - 40) ** 2 / 70 - 1) < 0.06 && tx > 47 && tx < 79 && ty > 30 && ty < 51;
  const frontierRoad = Math.abs((ty - 39) - (tx - 86) * 0.22) < 0.48 && tx > 84 && tx < 132;
  const harborRoad = Math.abs((ty - 74) - (tx - 96) * 0.12) < 0.5 && tx > 92 && tx < 136;
  const northTrail = Math.abs((ty - 18) - Math.sin(tx * 0.16) * 4) < 0.48 && tx > 70 && tx < 138;
  const stormRoad = Math.abs((ty - 92) - (tx - 118) * 0.3) < 0.5 && tx > 112 && tx < 141;
  if (mainRoad || pilgrimRoad || coastRoad || ridgeRoad || meadowLoop || frontierRoad || harborRoad || northTrail || stormRoad) return 1;

  if (tx < 24 && ty < 18) return 0;

  const n = tileNoise(tx, ty, 1);
  const n2 = tileNoise(tx, ty, 2);
  const n3 = tileNoise(tx, ty, 5);

  if (tx < 28 && ty > 34) return n < 0.62 ? 8 : n < 0.78 ? 4 : n < 0.87 ? 7 : 0;
  if (tx > 54 && ty < 20) return n < 0.40 ? 5 : n < 0.62 ? 4 : n < 0.72 ? 8 : 0;
  if (tx > 50 && ty > 34 && tx < 84 && ty < 55) return n < 0.10 ? 3 : n < 0.20 ? 6 : n < 0.34 ? 7 : n < 0.48 ? 4 : n < 0.56 ? 5 : 0;
  if (tx > 28 && tx < 50 && ty > 48) return n < 0.36 ? 2 : n < 0.62 ? 7 : n < 0.76 ? 8 : 0;
  if (tx > 66 && tx < 104 && ty > 54 && ty < 76) return n < 0.34 ? 2 : n < 0.48 ? 7 : n < 0.62 ? 6 : n < 0.72 ? 8 : 0;
  if (tx > 80 && tx < 104 && ty > 22 && ty < 44) return n < 0.20 ? 5 : n < 0.38 ? 4 : n < 0.54 ? 7 : n < 0.62 ? 8 : 0;
  if (tx > 104 && ty < 34) return n < 0.22 ? 5 : n < 0.42 ? 4 : n < 0.58 ? 7 : n < 0.68 ? 8 : 0;
  if (tx > 94 && tx < 130 && ty > 34 && ty < 64) return n < 0.10 ? 3 : n < 0.25 ? 6 : n < 0.40 ? 7 : n < 0.54 ? 4 : n < 0.62 ? 5 : 0;
  if (tx > 95 && ty > 76) return n < 0.22 ? 2 : n < 0.40 ? 7 : n < 0.54 ? 8 : n < 0.64 ? 4 : 0;
  if (tx > 50 && tx < 95 && ty > 72) return n < 0.28 ? 2 : n < 0.48 ? 7 : n < 0.66 ? 8 : n < 0.74 ? 4 : 0;
  if (tx > 128 && ty > 44) return n < 0.18 ? 5 : n < 0.36 ? 4 : n < 0.52 ? 7 : n < 0.62 ? 6 : 0;

  if (n < 0.07) return 4;
  if (n < 0.13) return 8;
  if (n < 0.21) return 7;
  if (n2 < 0.045) return 5;
  if (n3 < 0.035) return 6;
  return 0;
}

const tileMap = [];
for (let ty = 0; ty < TILES_H; ty++) {
  tileMap[ty] = [];
  for (let tx = 0; tx < TILES_W; tx++) tileMap[ty][tx] = generatedOpenWorldTile(tx, ty);
}

export function tileKindAt(tx, ty) {
  if (tx < 0 || ty < 0 || tx >= TILES_W || ty >= TILES_H) return 0;
  return tileMap[ty][tx];
}

export function tileMinimapColor(kind) {
  if (kind === 1) return PAL.path;
  if (kind === 2) return PAL.water;
  if (kind === 3) return PAL.soil;
  if (kind === 4) return PAL.treeDark;
  if (kind === 5) return PAL.rock;
  if (kind === 6) return PAL.fence;
  if (kind === 8) return PAL.tree;
  return PAL.grass1;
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

export function createPen(ctx, camera, session) {
  return {
    ctx,
    camera,
    session: session || { worldLabelsVisible: false },
    px(x, y, color) { fillWorldPixel(ctx, camera, x, y, color); },
    rect(x, y, w, h, color) { fillWorldRect(ctx, camera, x, y, w, h, color); },
    text(label, x, y, color) {
      const p = screenFromWorld(camera, x, y);
      // Labels are drawn by the caller when needed. Structure glyphs are short.
      void p;
      void label;
      void color;
    },
  };
}

function seasonFlowerColors(world) {
  const created = world && world.created ? Date.parse(world.created) : Date.now();
  const first = Number.isFinite(created) ? created : Date.now();
  const day = Math.floor((Date.now() - first) / 86400000);
  const cycle = ((day % 28) + 28) % 28;
  if (cycle < 7) return ['#ff9ec4', '#ffb7d5', '#e060a0'];
  if (cycle < 14) return ['#ffd700', '#ffe040', '#e0d040'];
  if (cycle < 21) return ['#ff8c00', '#e06820', '#d4841a'];
  return ['#e0e0f0', '#a0c0ff', '#c0d0ff'];
}

function drawFlowerCluster(ctx, camera, x, y, world) {
  const sc = seasonFlowerColors(world);
  const colors = [PAL.flower_red, PAL.flower_yellow, sc[0], sc[1]];
  for (let i = 0; i < 4; i++) {
    const fx = x + (rand() * 8) | 0;
    const fy = y + (rand() * 8) | 0;
    fillWorldPixel(ctx, camera, fx, fy + 1, PAL.sprout);
    fillWorldPixel(ctx, camera, fx, fy, colors[(rand() * colors.length) | 0]);
  }
}

function drawTile(ctx, camera, tx, ty, world, frameCount) {
  const t = tileMap[ty] && tileMap[ty][tx];
  if (t === undefined) return;
  const bx = tx * TILE;
  const by = ty * TILE;
  srand(tx * 1000 + ty * 7);
  const stage = gardenStage(world && world.plants ? world.plants.length : 0);

  if (t === 0 || t === 7) {
    for (let py = 0; py < TILE; py++) {
      for (let ppx = 0; ppx < TILE; ppx++) {
        const r = rand();
        let col;
        if (stage >= 4) col = r < 0.25 ? '#2e8e2e' : r < 0.5 ? '#3a9a3a' : r < 0.75 ? '#4aaa4a' : '#36963a';
        else if (stage >= 3) col = r < 0.3 ? '#2e7e2e' : r < 0.6 ? '#3a8a3a' : r < 0.85 ? '#4a9a4a' : '#367a36';
        else if (stage >= 2) col = r < 0.3 ? '#307a30' : r < 0.6 ? PAL.grass1 : r < 0.9 ? PAL.grass3 : '#4a9a4a';
        else col = r < 0.3 ? PAL.grass2 : r < 0.6 ? PAL.grass1 : r < 0.9 ? PAL.grass4 : PAL.grass3;
        fillWorldPixel(ctx, camera, bx + ppx, by + py, col);
      }
    }
    if (stage >= 5 && (tx + ty) % 3 === 0) {
      const shimmer = Math.sin(frameCount * 0.03 + tx * 2 + ty) * 0.5 + 0.5;
      if (shimmer > 0.7) {
        ctx.globalAlpha = (shimmer - 0.7) * 0.3;
        fillWorldRect(ctx, camera, bx, by, TILE, TILE, '#ffd700');
        ctx.globalAlpha = 1;
      }
    }
    if (t === 7) drawFlowerCluster(ctx, camera, bx + 4, by + 4, world);
  } else if (t === 1) {
    for (let py = 0; py < TILE; py++) {
      for (let ppx = 0; ppx < TILE; ppx++) {
        fillWorldPixel(ctx, camera, bx + ppx, by + py, (stage >= 2 ? rand() < 0.6 : rand() < 0.4) ? PAL.path : PAL.pathLight);
      }
    }
    if (stage >= 2) {
      for (let ppx = 0; ppx < TILE; ppx++) {
        fillWorldPixel(ctx, camera, bx + ppx, by, '#7a6a4a');
        fillWorldPixel(ctx, camera, bx + ppx, by + TILE - 1, '#7a6a4a');
      }
    }
  } else if (t === 2) {
    const waveOff = Math.sin(frameCount * 0.03 + tx + ty) * 2;
    for (let py = 0; py < TILE; py++) {
      for (let ppx = 0; ppx < TILE; ppx++) {
        const wave = Math.sin((ppx + frameCount * 0.05 + waveOff) * 0.8) * 0.5 + 0.5;
        fillWorldPixel(ctx, camera, bx + ppx, by + py, wave > 0.6 ? PAL.waterLight : wave > 0.3 ? PAL.water : PAL.waterDark);
      }
    }
    if (stage >= 4) {
      srand(tx * 999 + ty * 13);
      for (let i = 0; i < 2; i++) {
        const lx = bx + 2 + (rand() * 10 | 0);
        const ly = by + 2 + (rand() * 10 | 0);
        const bob = Math.sin(frameCount * 0.02 + i) * 0.5;
        fillWorldPixel(ctx, camera, lx, ly + bob, '#2a8a2a');
        fillWorldPixel(ctx, camera, lx + 1, ly + bob, '#3a9a3a');
        fillWorldPixel(ctx, camera, lx, ly + 1 + bob, '#3a9a3a');
      }
    }
  } else if (t === 3) {
    for (let py = 0; py < TILE; py++) {
      for (let ppx = 0; ppx < TILE; ppx++) {
        fillWorldPixel(ctx, camera, bx + ppx, by + py, rand() < 0.5 ? PAL.soil : PAL.soilDark);
      }
    }
    for (let fy = 2; fy < TILE; fy += 4) {
      for (let ppx = 0; ppx < TILE; ppx++) fillWorldPixel(ctx, camera, bx + ppx, by + fy, PAL.dirtDark);
    }
  } else if (t === 4) {
    for (let py = 0; py < TILE; py++) {
      for (let ppx = 0; ppx < TILE; ppx++) {
        fillWorldPixel(ctx, camera, bx + ppx, by + py, rand() < 0.5 ? PAL.grass2 : PAL.grass1);
      }
    }
    const ts = stage >= 3 ? 7 : stage >= 2 ? 6 : 5;
    fillWorldRect(ctx, camera, bx + 6, by + 8, 4, 6, PAL.trunk);
    fillWorldRect(ctx, camera, bx + 7, by + 8, 2, 6, '#6b4a2a');
    for (let dy = 0; dy < ts * 2; dy++) {
      for (let dx = 0; dx < ts * 2 + 2; dx++) {
        if (Math.sqrt((dx - ts) ** 2 + (dy - ts * 0.7) ** 2) < ts) {
          const r = rand();
          fillWorldPixel(ctx, camera, bx + dx + (8 - ts), by + dy, r < 0.3 ? PAL.treeDark : r < 0.7 ? PAL.tree : PAL.treeLight);
        }
      }
    }
  } else if (t === 5) {
    for (let py = 0; py < TILE; py++) {
      for (let ppx = 0; ppx < TILE; ppx++) {
        fillWorldPixel(ctx, camera, bx + ppx, by + py, rand() < 0.5 ? PAL.grass2 : PAL.grass1);
      }
    }
    for (let dy = 3; dy < 13; dy++) {
      for (let dx = 2; dx < 14; dx++) {
        if (Math.sqrt((dx - 8) ** 2 + ((dy - 8) * 1.3) ** 2) < 5) {
          fillWorldPixel(ctx, camera, bx + dx, by + dy, rand() < 0.2 ? PAL.rockLight : rand() < 0.6 ? PAL.rock : PAL.rockDark);
        }
      }
    }
    fillWorldPixel(ctx, camera, bx + 5, by + 5, PAL.rockLight);
    fillWorldPixel(ctx, camera, bx + 6, by + 4, PAL.rockLight);
  } else if (t === 6) {
    for (let py = 0; py < TILE; py++) {
      for (let ppx = 0; ppx < TILE; ppx++) {
        fillWorldPixel(ctx, camera, bx + ppx, by + py, rand() < 0.5 ? PAL.grass2 : PAL.grass1);
      }
    }
    const fCol = stage >= 4 ? '#9a7a4a' : PAL.fence;
    const fHi = stage >= 4 ? '#c0a060' : PAL.fenceLight;
    fillWorldRect(ctx, camera, bx + 2, by + 4, 2, 10, fCol);
    fillWorldRect(ctx, camera, bx + 12, by + 4, 2, 10, fCol);
    fillWorldRect(ctx, camera, bx, by + 6, 16, 2, fCol);
    fillWorldRect(ctx, camera, bx, by + 11, 16, 2, fHi);
    fillWorldRect(ctx, camera, bx + 2, by + 4, 2, 1, fHi);
    fillWorldRect(ctx, camera, bx + 12, by + 4, 2, 1, fHi);
    if (stage >= 4) {
      fillWorldPixel(ctx, camera, bx + 4, by + 5, PAL.flower_pink);
      fillWorldPixel(ctx, camera, bx + 8, by + 10, PAL.flower_yellow);
      fillWorldPixel(ctx, camera, bx + 10, by + 5, PAL.sprout);
    }
  } else if (t === 8) {
    for (let py = 0; py < TILE; py++) {
      for (let ppx = 0; ppx < TILE; ppx++) {
        fillWorldPixel(ctx, camera, bx + ppx, by + py, rand() < 0.5 ? PAL.grass2 : PAL.grass1);
      }
    }
    for (let dy = 3; dy < 14; dy++) {
      for (let dx = 1; dx < 15; dx++) {
        if (Math.sqrt((dx - 8) ** 2 + ((dy - 9) * 1.2) ** 2) < 5.5) {
          fillWorldPixel(ctx, camera, bx + dx, by + dy, rand() < 0.4 ? PAL.tree : rand() < 0.7 ? PAL.treeDark : PAL.treeLight);
        }
      }
    }
  }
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

export function drawOpenWorldLandmarks(ctx, camera, session, frameCount) {
  const viewW = camera.screenW / camera.scale;
  const viewH = camera.screenH / camera.scale;
  for (const mark of LANDMARKS) {
    if (mark.x < camera.x - 80 || mark.x > camera.x + viewW + 80) continue;
    if (mark.y < camera.y - 80 || mark.y > camera.y + viewH + 80) continue;
    const pulse = Math.sin((frameCount || 0) * 0.025 + mark.x * 0.02) * 0.12 + 0.22;
    ctx.globalAlpha = pulse;
    fillWorldRect(ctx, camera, mark.x - 13, mark.y - 8, 26, 16, mark.color);
    ctx.globalAlpha = 1;
    fillWorldRect(ctx, camera, mark.x - 8, mark.y + 6, 16, 2, 'rgba(5,8,10,0.5)');
    fillWorldRect(ctx, camera, mark.x - 6, mark.y - 4, 12, 8, 'rgba(10,12,18,0.76)');
    if (mark.type === 'road') {
      fillWorldRect(ctx, camera, mark.x - 1, mark.y - 8, 2, 14, PAL.trunk);
      fillWorldRect(ctx, camera, mark.x - 8, mark.y - 7, 14, 3, mark.color);
      fillWorldRect(ctx, camera, mark.x - 5, mark.y - 2, 13, 3, '#d6b36a');
      fillWorldPixel(ctx, camera, mark.x + 7, mark.y - 6, '#0f172a');
      fillWorldPixel(ctx, camera, mark.x - 6, mark.y - 1, '#0f172a');
    } else if (mark.type === 'field') {
      for (let i = -5; i <= 5; i += 5) {
        fillWorldPixel(ctx, camera, mark.x + i, mark.y - 2, '#f8fafc');
        fillWorldPixel(ctx, camera, mark.x + i + 1, mark.y - 1, mark.color);
        fillWorldPixel(ctx, camera, mark.x + i - 1, mark.y + 2, '#fde68a');
        fillWorldPixel(ctx, camera, mark.x + i, mark.y + 3, PAL.sprout);
      }
      fillWorldRect(ctx, camera, mark.x - 7, mark.y + 5, 14, 1, '#6ee7b7');
    } else if (mark.type === 'ruin') {
      fillWorldRect(ctx, camera, mark.x - 6, mark.y - 6, 3, 11, '#d6b36a');
      fillWorldRect(ctx, camera, mark.x + 3, mark.y - 6, 3, 11, '#b89a56');
      fillWorldRect(ctx, camera, mark.x - 8, mark.y - 7, 16, 2, '#f0d38a');
      fillWorldRect(ctx, camera, mark.x - 9, mark.y + 5, 18, 2, '#8a6a3a');
    } else if (mark.type === 'cove' || mark.type === 'delta') {
      fillWorldRect(ctx, camera, mark.x - 7, mark.y + 1, 14, 3, PAL.water);
      fillWorldPixel(ctx, camera, mark.x - 5, mark.y, PAL.waterLight);
      fillWorldPixel(ctx, camera, mark.x - 1, mark.y + 1, PAL.waterLight);
      fillWorldPixel(ctx, camera, mark.x + 4, mark.y, PAL.waterLight);
      fillWorldPixel(ctx, camera, mark.x, mark.y - 3, mark.color);
      fillWorldPixel(ctx, camera, mark.x + 1, mark.y - 4, '#fff7ad');
    } else if (mark.type === 'ridge' || mark.type === 'mesa') {
      fillWorldRect(ctx, camera, mark.x - 7, mark.y + 1, 14, 4, PAL.rockDark);
      fillWorldPixel(ctx, camera, mark.x - 4, mark.y - 1, PAL.rockLight);
      fillWorldPixel(ctx, camera, mark.x - 3, mark.y - 2, '#f8fafc');
      fillWorldPixel(ctx, camera, mark.x + 2, mark.y - 2, PAL.rockLight);
      fillWorldPixel(ctx, camera, mark.x + 3, mark.y - 3, '#fde68a');
    } else {
      fillWorldPixel(ctx, camera, mark.x - 2, mark.y, mark.color);
      fillWorldPixel(ctx, camera, mark.x, mark.y - 2, '#f8fafc');
      fillWorldPixel(ctx, camera, mark.x + 2, mark.y, mark.color);
      fillWorldPixel(ctx, camera, mark.x - 4, mark.y + 3, PAL.sprout);
      fillWorldPixel(ctx, camera, mark.x + 4, mark.y + 3, PAL.sprout);
    }
  }
  void session;
}
