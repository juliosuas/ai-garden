import { drawPixelText } from './pixel-text.js';
import { createPen, fillWorldPixel, fillWorldRect, screenFromWorld } from './tiles.js';
import { drawClassicStructure } from './structures.js';

function districtsOf(world) {
  return world && world.civilizationView && Array.isArray(world.civilizationView.districts)
    ? world.civilizationView.districts
    : [];
}

function inView(camera, x, y, pad) {
  const margin = pad || 48;
  return x >= camera.x - margin &&
    x <= camera.x + camera.screenW / camera.scale + margin &&
    y >= camera.y - margin &&
    y <= camera.y + camera.screenH / camera.scale + margin;
}

function roadColor(kind) {
  if (kind === 'war-road') return '#ef4444';
  if (kind === 'pilgrim-road') return '#f472b6';
  if (kind === 'house-road') return '#facc15';
  return '#c8a86a';
}

function shortLabel(name) {
  return String(name || 'CITY').replace(/[^a-z0-9]/gi, '').slice(0, 8) || 'CITY';
}

function drawRoad(ctx, camera, from, to, road) {
  const a = screenFromWorld(camera, from.x, from.y);
  const b = screenFromWorld(camera, to.x, to.y);
  ctx.strokeStyle = roadColor(road && road.kind);
  ctx.globalAlpha = 0.64;
  ctx.lineWidth = Math.max(1, Math.min(3, (road && road.traffic) || 2));
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo((a.x + b.x) / 2, (a.y + b.y) / 2);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1;
}

function hashText(value) {
  const text = String(value || '');
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function lighten(hex, amt) {
  const value = String(hex || '#d6b36a');
  if (value[0] !== '#' || value.length < 7) return value;
  const r = parseInt(value.slice(1, 3), 16) + amt;
  const g = parseInt(value.slice(3, 5), 16) + amt;
  const b = parseInt(value.slice(5, 7), 16) + amt;
  return 'rgb(' + Math.min(255, r) + ',' + Math.min(255, g) + ',' + Math.min(255, b) + ')';
}

function drawPrimitiveWork(ctx, camera, site, session, frameCount) {
  const x = Math.round(site.x);
  const y = Math.round(site.y);
  const color = site.color || '#d6b36a';
  ctx.globalAlpha = 0.18;
  fillWorldRect(ctx, camera, x - 7, y + 4, 15, 3, '#000');
  ctx.globalAlpha = 1;
  if (site.type === 'hearth-circle') {
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      fillWorldPixel(ctx, camera, x + Math.round(Math.cos(a) * 5), y + Math.round(Math.sin(a) * 3), '#9a9a9a');
    }
    fillWorldRect(ctx, camera, x - 1, y - 1, 3, 4, '#fb923c');
    fillWorldPixel(ctx, camera, x, y - 2, '#facc15');
  } else if (site.type === 'reed-shelter') {
    fillWorldRect(ctx, camera, x - 5, y + 1, 10, 6, '#6b4e10');
    for (let i = 0; i < 5; i++) fillWorldRect(ctx, camera, x - 6 + i * 3, y - 1 + i % 2, 2, 4, '#a08050');
    fillWorldRect(ctx, camera, x - 1, y + 4, 2, 3, '#2a1a0a');
  } else if (site.type === 'tool-yard') {
    fillWorldRect(ctx, camera, x - 6, y + 4, 12, 2, '#8a6a3a');
    fillWorldPixel(ctx, camera, x - 4, y + 2, '#9a9a9a');
    fillWorldRect(ctx, camera, x + 2, y, 1, 6, '#a08050');
    fillWorldPixel(ctx, camera, x + 3, y, '#cbd5e1');
  } else if (site.type === 'seed-cache' || site.type === 'shared-granary') {
    fillWorldRect(ctx, camera, x - 5, y + 1, 10, 7, '#8a6a3a');
    fillWorldRect(ctx, camera, x - 4, y, 8, 1, '#c0a060');
    fillWorldRect(ctx, camera, x - 3, y + 3, 2, 2, '#facc15');
    fillWorldRect(ctx, camera, x + 1, y + 3, 2, 2, '#d6b36a');
    if (site.type === 'shared-granary') fillWorldRect(ctx, camera, x - 6, y - 1, 12, 2, '#a16207');
  } else if (site.type === 'signal-fire') {
    fillWorldRect(ctx, camera, x - 1, y - 6, 2, 12, '#5a3a1a');
    fillWorldRect(ctx, camera, x - 5, y - 8, 10, 2, '#8a6a3a');
    fillWorldRect(ctx, camera, x - 2, y - 10, 4, 3, '#fb923c');
  } else if (site.type === 'council-stones') {
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      fillWorldRect(ctx, camera, x + Math.round(Math.cos(a) * 5) - 1, y + Math.round(Math.sin(a) * 3) - 1, 2, 3, i % 2 ? '#7a7a7a' : '#9a9a9a');
    }
    fillWorldPixel(ctx, camera, x, y, '#facc15');
  } else if (site.type === 'drying-rack') {
    fillWorldRect(ctx, camera, x - 6, y, 1, 7, '#8a6a3a');
    fillWorldRect(ctx, camera, x + 6, y, 1, 7, '#8a6a3a');
    fillWorldRect(ctx, camera, x - 6, y + 2, 13, 1, '#a08050');
    for (let i = 0; i < 4; i++) fillWorldRect(ctx, camera, x - 4 + i * 3, y + 3, 1, 4, i % 2 ? '#38bdf8' : '#d6b36a');
  } else if (site.type === 'clay-kiln') {
    fillWorldRect(ctx, camera, x - 4, y, 8, 7, '#9a3412');
    fillWorldRect(ctx, camera, x - 3, y - 1, 6, 2, '#c2410c');
    fillWorldRect(ctx, camera, x - 1, y + 3, 3, 3, '#1a1a2e');
  } else if (site.type === 'memory-pole' || site.type === 'scribe-mat') {
    if (site.type === 'memory-pole') {
      fillWorldRect(ctx, camera, x, y - 7, 1, 13, '#5a3a1a');
      fillWorldPixel(ctx, camera, x - 1, y - 5, color);
      fillWorldPixel(ctx, camera, x + 1, y - 3, '#f8fafc');
    } else {
      fillWorldRect(ctx, camera, x - 6, y + 2, 12, 4, '#8a6a3a');
      fillWorldPixel(ctx, camera, x - 3, y + 3, '#f8fafc');
      fillWorldPixel(ctx, camera, x, y + 3, '#93c5fd');
      fillWorldPixel(ctx, camera, x + 3, y + 3, '#facc15');
    }
  } else if (site.type === 'water-marker') {
    fillWorldRect(ctx, camera, x - 1, y - 5, 2, 11, '#cbd5e1');
    fillWorldRect(ctx, camera, x - 4, y - 2, 8, 2, '#5a9aea');
  } else {
    fillWorldRect(ctx, camera, x - 4, y, 8, 6, color);
    fillWorldPixel(ctx, camera, x, y - 1, '#f8fafc');
  }
  const seed = hashText(site.id || site.type || (x + ':' + y));
  const workers = site.type === 'hearth-circle' || site.type === 'council-stones' ? 2 : 1;
  const workerFrame = session && session.reducedMotion ? 0 : frameCount;
  for (let i = 0; i < workers; i++) {
    const phase = workerFrame * (0.045 + i * 0.011) + seed * 0.37 + i * 2.4;
    const pxX = x + Math.round(Math.cos(phase) * (7 + i * 2));
    const pxY = y + Math.round(Math.sin(phase * 0.8) * (4 + i));
    const bob = Math.sin(phase * 1.7) > 0 ? 0 : 1;
    fillWorldPixel(ctx, camera, pxX, pxY - bob, lighten(color, 28));
    fillWorldRect(ctx, camera, pxX - 1, pxY + 1 - bob, 3, 2, i % 2 ? '#93c5fd' : '#f8fafc');
  }
}

function drawDistrict(ctx, camera, district, session) {
  const size = district.scale || 10;
  const x = Math.round(district.x);
  const y = Math.round(district.y);
  const color = district.color || '#d6b36a';
  const dark = district.capital ? '#5b3416' : '#4a3422';
  const roof = district.capital ? '#facc15' : color;
  const plazaW = Math.max(10, size + 6);
  const plazaH = Math.max(5, Math.round(size / 2));

  ctx.globalAlpha = 0.28;
  fillWorldRect(ctx, camera, x - plazaW / 2 - 2, y + Math.round(size / 2), plazaW + 4, plazaH + 3, '#f8e5a2');
  ctx.globalAlpha = 1;
  fillWorldRect(ctx, camera, x - plazaW / 2, y + Math.round(size / 2), plazaW, plazaH, '#9a8a6a');
  for (let i = 0; i < plazaW; i += 4) fillWorldPixel(ctx, camera, x - plazaW / 2 + i, y + Math.round(size / 2) + 1, '#c8b07a');

  if (district.walls) {
    fillWorldRect(ctx, camera, x - size / 2 - 3, y - size / 2 + 1, size + 6, 2, '#8a7a5a');
    fillWorldRect(ctx, camera, x - size / 2 - 3, y + size / 2 + 2, size + 6, 2, '#6f6250');
    fillWorldRect(ctx, camera, x - size / 2 - 4, y - size / 2 + 1, 2, size + 4, '#6f6250');
    fillWorldRect(ctx, camera, x + size / 2 + 2, y - size / 2 + 1, 2, size + 4, '#8a7a5a');
  }

  const houses = district.capital ? 5 : 4;
  for (let i = 0; i < houses; i++) {
    const hx = x - size / 2 + ((i * 5) % Math.max(6, size));
    const hy = y - size / 2 + Math.floor(i / 2) * 5;
    fillWorldRect(ctx, camera, hx, hy + 3, 5, 4, dark);
    for (let ry = 0; ry < 3; ry++) fillWorldRect(ctx, camera, hx - ry, hy + ry, 5 + ry * 2, 1, roof);
    fillWorldPixel(ctx, camera, hx + 2, hy + 5, '#fef3c7');
  }

  if (district.capital) {
    fillWorldRect(ctx, camera, x - 2, y - size / 2 - 8, 4, 10, '#7c2d12');
    fillWorldRect(ctx, camera, x - 4, y - size / 2 - 5, 8, 2, '#facc15');
    fillWorldPixel(ctx, camera, x + 1, y - size / 2 - 9, '#fff7ad');
  }

  if (session && session.worldLabelsVisible && camera.scale >= 3) {
    const label = shortLabel(district.name);
    const p = screenFromWorld(camera, x - label.length * 2, y - size / 2 - 14);
    ctx.globalAlpha = 0.78;
    ctx.fillStyle = 'rgba(10,15,20,0.62)';
    ctx.fillRect(p.x, p.y, label.length * 4 + 3, 8);
    ctx.globalAlpha = 1;
    drawPixelText(ctx, label, p.x + 1, p.y + 1, '#f8fafc', false, session);
  }
}

function drawStructure(ctx, camera, structure, frameCount) {
  if (!structure || !Number.isFinite(structure.x) || !Number.isFinite(structure.y)) return;
  const pen = createPen(ctx, camera, { worldLabelsVisible: false });
  pen.text = (label, x, y, color) => {
    const p = screenFromWorld(camera, x, y);
    const scale = camera.scale || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(scale, scale);
    drawPixelText(ctx, label, 0, 0, color, true, { worldLabelsVisible: true });
    ctx.restore();
  };
  drawClassicStructure(pen, structure, frameCount || 0);
}

function projectMapPoint(world, x, y) {
  const map = world && world.map;
  const mw = map && Number(map.width) > 0 ? Number(map.width) : 2304;
  const mh = map && Number(map.height) > 0 ? Number(map.height) : 1728;
  if (mw <= 2400 && mh <= 1800) return { x, y };
  return { x: (x / mw) * 2304, y: (y / mh) * 1728 };
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} camera
 * @param {object} world
 * @param {object} session
 */
export function drawCivilizationProjection(ctx, camera, world, session, frameCount) {
  const districts = districtsOf(world);
  const byId = Object.create(null);
  for (const district of districts) byId[district.id] = district;

  const view = world && world.civilizationView;
  for (const cell of (view && view.frontierCells) || []) {
    if (!inView(camera, cell.x, cell.y, 80)) continue;
    ctx.globalAlpha = 0.16;
    fillWorldRect(ctx, camera, cell.x, cell.y, cell.w, cell.h, cell.color || '#94a3b8');
    ctx.globalAlpha = 1;
  }

  for (const road of (view && view.roads) || []) {
    const from = byId[road.from];
    const to = byId[road.to];
    if (from && to) drawRoad(ctx, camera, from, to, road);
  }

  const sites = ((view && view.settlementSites) || [])
    .filter((site) => inView(camera, site.x, site.y, 24))
    .sort((a, b) => a.y - b.y);
  for (const site of sites) drawPrimitiveWork(ctx, camera, site, session, frameCount || 0);

  const visible = districts.filter((district) => inView(camera, district.x, district.y, 40));
  visible.sort((a, b) => a.y - b.y);
  for (const district of visible) drawDistrict(ctx, camera, district, session);
}

export function drawTerritories(ctx, camera, world) {
  const factions = world && Array.isArray(world.factions) ? world.factions : [];
  const regions = world && world.map && Array.isArray(world.map.regions) ? world.map.regions : [];
  if (!factions.length || !regions.length) return;
  for (const faction of factions) {
    if (!Array.isArray(faction.territory)) continue;
    for (const regionId of faction.territory) {
      const region = regions.find((item) => item.id === regionId);
      if (!region || !region.bounds) continue;
      const origin = projectMapPoint(world, region.bounds.x, region.bounds.y);
      const far = projectMapPoint(world, region.bounds.x + region.bounds.w, region.bounds.y + region.bounds.h);
      ctx.globalAlpha = 0.12;
      fillWorldRect(ctx, camera, origin.x, origin.y, Math.max(8, far.x - origin.x), Math.max(8, far.y - origin.y), '#4ade80');
      ctx.globalAlpha = 1;
    }
  }
}

export function drawStructures(ctx, camera, world, frameCount) {
  for (const structure of world.structures || []) {
    drawStructure(ctx, camera, structure, frameCount);
  }
}

export function drawAgentMarks(ctx, camera, world) {
  for (const mark of world.agentMarks || []) {
    if (!Number.isFinite(mark.x) || !Number.isFinite(mark.y)) continue;
    fillWorldPixel(ctx, camera, mark.x, mark.y, mark.color || '#e04040');
    fillWorldPixel(ctx, camera, mark.x, mark.y - 1, mark.color || '#e04040');
  }
}

export function drawPlants(ctx, camera, world, session, frameCount) {
  const swayOn = !(session && session.reducedMotion);
  for (const plant of world.plants || []) {
    if (!inView(camera, plant.x, plant.y, 12)) continue;
    const stage = plant.growthStage || 0;
    const sway = swayOn && stage >= 2 ? Math.round(Math.sin((frameCount || 0) * 0.025 + plant.x) * 0.4) : 0;
    const x = plant.x + sway;
    const y = plant.y;
    fillWorldPixel(ctx, camera, x, y, '#5a3a1a');
    if (stage <= 0) continue;
    fillWorldPixel(ctx, camera, x, y - 1, '#4ade80');
    if (stage >= 2) {
      fillWorldPixel(ctx, camera, x - 1, y - 1, '#2a7a2a');
      fillWorldPixel(ctx, camera, x + 1, y - 1, '#2a7a2a');
    }
    if (stage >= 3) fillWorldRect(ctx, camera, x, y - 3, 1, 2, '#4ade80');
    if (plant.type === 'flower' && stage >= 2) {
      fillWorldPixel(ctx, camera, x, y - 3, plant.color || '#e04040');
      fillWorldPixel(ctx, camera, x - 1, y - 3, plant.color || '#e04040');
      fillWorldPixel(ctx, camera, x + 1, y - 3, plant.color || '#e04040');
    } else if (stage >= 4) {
      fillWorldPixel(ctx, camera, x, y - 4, plant.color || '#ffd700');
    }
  }
}
