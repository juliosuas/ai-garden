import { drawPixelText } from './pixel-text.js';
import { fillWorldPixel, fillWorldRect, screenFromWorld } from './tiles.js';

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
    fillWorldRect(ctx, camera, hx, hy + 2, 5, 1, roof);
    fillWorldRect(ctx, camera, hx - 1, hy + 1, 7, 1, roof);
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

function structureSize(structure) {
  return {
    w: Number(structure.w) || 12,
    h: Number(structure.h) || 12,
  };
}

function drawHouse(ctx, camera, x, y, w, h, wall, roof) {
  fillWorldRect(ctx, camera, x + 1, y + 5, w - 2, h - 5, wall);
  fillWorldRect(ctx, camera, x, y + 3, w, 2, roof);
  fillWorldRect(ctx, camera, x + 1, y + 1, w - 2, 2, roof);
  fillWorldRect(ctx, camera, x + Math.floor(w / 2) - 1, y + h - 5, 3, 5, '#5a3a1a');
  fillWorldPixel(ctx, camera, x + 3, y + 7, '#5a9aea');
  fillWorldPixel(ctx, camera, x + w - 4, y + 7, '#5a9aea');
}

function drawStructure(ctx, camera, structure) {
  if (!structure || !Number.isFinite(structure.x) || !Number.isFinite(structure.y)) return;
  const { w, h } = structureSize(structure);
  const id = String(structure.id || structure.type || '');
  const x = structure.x;
  const y = structure.y;
  if (id === 'bench' || /bench/.test(id)) {
    fillWorldRect(ctx, camera, x, y + 2, w, 2, '#8a6a3a');
    fillWorldRect(ctx, camera, x, y, 1, h, '#6b4e10');
    fillWorldRect(ctx, camera, x + w - 1, y, 1, h, '#6b4e10');
    return;
  }
  if (/fountain/.test(id)) {
    fillWorldRect(ctx, camera, x + 2, y + 2, 8, 8, '#7a7a7a');
    fillWorldRect(ctx, camera, x + 4, y + 4, 4, 4, '#3a7aca');
    return;
  }
  if (/bridge|aqueduct/.test(id)) {
    fillWorldRect(ctx, camera, x, y, w + 6, 2, '#8a6a3a');
    fillWorldRect(ctx, camera, x, y + 4, w + 6, 2, '#a08050');
    return;
  }
  if (/tower|observatory/.test(id)) {
    fillWorldRect(ctx, camera, x + 3, y, 6, h, '#d07020');
    fillWorldRect(ctx, camera, x + 2, y, 8, 2, '#ffa050');
    return;
  }
  if (/library/.test(id)) {
    drawHouse(ctx, camera, x, y, w, h, '#4080d0', '#3060b0');
    return;
  }
  if (/greenhouse/.test(id)) {
    fillWorldRect(ctx, camera, x, y, w, h, 'rgba(100,200,140,0.45)');
    fillWorldRect(ctx, camera, x, y, w, 1, '#60e090');
    fillWorldRect(ctx, camera, x, y + h - 1, w, 1, '#60e090');
    return;
  }
  drawHouse(ctx, camera, x, y, w, h, '#8a6a3a', '#b04040');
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
export function drawCivilizationProjection(ctx, camera, world, session) {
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

  for (const site of (view && view.settlementSites) || []) {
    if (!inView(camera, site.x, site.y, 24)) continue;
    fillWorldRect(ctx, camera, site.x - 4, site.y - 2, 8, 6, site.color || '#d6b36a');
    fillWorldPixel(ctx, camera, site.x, site.y - 4, '#fb923c');
  }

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

export function drawStructures(ctx, camera, world) {
  const drawn = new Set();
  for (const structure of world.structures || []) {
    drawStructure(ctx, camera, structure);
    if (structure && structure.id) drawn.add(structure.id);
  }
  for (const built of world.structuresBuilt || []) {
    if (built && typeof built === 'object') drawStructure(ctx, camera, built);
    else if (typeof built === 'string' && !drawn.has(built) && built === 'bench') {
      drawStructure(ctx, camera, { id: 'bench', x: 80, y: 90, w: 10, h: 6 });
    }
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
