import { drawPixelText } from './pixel-text.js';
import { fillWorldPixel, fillWorldRect, screenFromWorld } from './tiles.js';

const AGENT_COLORS = {
  Jeffrey: '#E06050',
  Claude: '#60a5fa',
  'GPT-4': '#a78bfa',
  Gemini: '#4ade80',
  Codex: '#fb923c',
  OpenClaw: '#fb923c',
};

function hashText(value) {
  const text = String(value || '');
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function inView(camera, x, y, pad) {
  const margin = pad || 24;
  return x >= camera.x - margin &&
    x <= camera.x + camera.screenW / camera.scale + margin &&
    y >= camera.y - margin &&
    y <= camera.y + camera.screenH / camera.scale + margin;
}

function districtsOf(world) {
  return world && world.civilizationView && Array.isArray(world.civilizationView.districts)
    ? world.civilizationView.districts
    : [];
}

export function featuredCast(world) {
  const raw = world && world.featuredAgents;
  const list = Array.isArray(raw) ? raw : raw && Array.isArray(raw.agents) ? raw.agents : raw && Array.isArray(raw.cast) ? raw.cast : [];
  return list.filter((agent) => agent && agent.active !== false).slice(0, 12);
}

export function mascotPoint(mascot) {
  if (!mascot) return null;
  if (Number.isFinite(mascot.x) && Number.isFinite(mascot.y)) return { x: mascot.x, y: mascot.y };
  const pos = mascot.mascot && mascot.mascot.position;
  if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.y)) return { x: pos.x, y: pos.y };
  return null;
}

export function crabPoint(crab, frameCount) {
  const phase = Number(crab && crab.phase) || 0;
  const t = (frameCount || 0) * 0.016 + phase * 6.28;
  return {
    x: (Number(crab && crab.homeX) || 40) + Math.sin(t) * 2.4,
    y: (Number(crab && crab.homeY) || 80) + Math.cos(t * 1.3) * 1.1,
  };
}

export function citizenPoint(world, citizen, idx, frameCount) {
  const districts = districtsOf(world);
  if (districts.length) {
    const seed = hashText(citizen.id || citizen.name || idx);
    const district = districts[(seed + idx) % districts.length];
    const radius = (district.scale || 10) + 16 + (seed % 6) * 3;
    const t = (frameCount || 0) * 0.008 + seed * 0.001;
    return {
      x: clamp(district.x + Math.cos(seed * 0.017 + t) * radius, 8, 2296),
      y: clamp(district.y + Math.sin((seed * 0.017 + t) * 0.91) * radius * 0.62, 12, 1720),
    };
  }
  if (citizen && citizen.position && Number.isFinite(citizen.position.x)) {
    return { x: citizen.position.x, y: citizen.position.y };
  }
  if (citizen && Number.isFinite(citizen.x) && Number.isFinite(citizen.y)) {
    return { x: citizen.x, y: citizen.y };
  }
  return null;
}

export function featuredPoint(world, agent, idx, frameCount) {
  const home = agent && agent.home && typeof agent.home === 'object' ? agent.home : {};
  let x = Number.isFinite(Number(agent && agent.homeX)) ? Number(agent.homeX) : Number(home.x);
  let y = Number.isFinite(Number(agent && agent.homeY)) ? Number(agent.homeY) : Number(home.y);
  const districts = districtsOf(world);
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    if (districts.length) {
      const district = districts[(hashText(agent && (agent.id || agent.name) || idx) + idx * 5) % districts.length];
      x = district.x;
      y = district.y;
    } else {
      x = 2304 * (0.24 + (idx % 4) * 0.14);
      y = 1728 * (0.28 + Math.floor(idx / 4) * 0.18);
    }
  }
  const seed = hashText(agent && (agent.id || agent.name) || idx);
  const t = (frameCount || 0) * (Number(agent && agent.motionSpeed) || 0.0048) + seed * 0.0007;
  const patrol = Number(agent && agent.patrolRadius) || 28;
  return {
    x: clamp(x + Math.cos(t) * patrol, 16, 2288),
    y: clamp(y + Math.sin(t * 0.88) * patrol * 0.48, 18, 1710),
  };
}

function citizenColor(citizen) {
  if (citizen && citizen.faction === 'f-pantheon-covenant') return '#facc15';
  if (citizen && citizen.faction === 'f-code-cantons') return '#60a5fa';
  if (citizen && citizen.profession === 'healer') return '#4ade80';
  return '#d6b36a';
}

function drawCitizen(ctx, camera, citizen, pos, frameCount) {
  const x = Math.round(pos.x);
  const y = Math.round(pos.y);
  const bob = Math.sin((frameCount || 0) * 0.12 + x) > 0.25 ? 1 : 0;
  const body = citizenColor(citizen);
  ctx.globalAlpha = 0.18;
  fillWorldRect(ctx, camera, x - 4, y + 6, 9, 1, '#000');
  ctx.globalAlpha = 1;
  fillWorldRect(ctx, camera, x - 2, y - 8 + bob, 5, 4, '#fde68a');
  fillWorldPixel(ctx, camera, x - 1, y - 6 + bob, '#111827');
  fillWorldPixel(ctx, camera, x + 2, y - 6 + bob, '#111827');
  fillWorldRect(ctx, camera, x - 3, y - 4 + bob, 7, 8, body);
  fillWorldPixel(ctx, camera, x - 2, y + 4 + bob, '#111827');
  fillWorldPixel(ctx, camera, x + 2, y + 4 + bob, '#111827');
}

function drawMascot(ctx, camera, mascot, point, session, frameCount) {
  const x = Math.floor(point.x);
  const y = Math.floor(point.y);
  const color = AGENT_COLORS[mascot.name] || mascot.color || '#4ade80';
  const bob = Math.sin((frameCount || 0) * 0.15) > 0 ? 1 : 0;
  ctx.globalAlpha = 0.2;
  fillWorldRect(ctx, camera, x - 1, y + 11, 12, 3, '#000');
  ctx.globalAlpha = 1;
  fillWorldRect(ctx, camera, x + 2, y + 11, 3, 3, '#333');
  fillWorldRect(ctx, camera, x + 7, y + 11, 3, 3, '#333');
  fillWorldRect(ctx, camera, x + 1, y + 3 + bob, 10, 8, color);
  fillWorldPixel(ctx, camera, x + 3, y + 5 + bob, '#0a0a0f');
  fillWorldPixel(ctx, camera, x + 8, y + 5 + bob, '#0a0a0f');
  fillWorldPixel(ctx, camera, x + 3, y + bob, color);
  fillWorldPixel(ctx, camera, x + 8, y + bob, color);
  const label = String(mascot.name || '').slice(0, 8);
  const p = screenFromWorld(camera, x + 1, y - 5);
  drawPixelText(ctx, label, p.x, p.y, color, false, session || { worldLabelsVisible: false });
}

function drawCrab(ctx, camera, crab, pos, session, frameCount) {
  const x = Math.round(pos.x);
  const y = Math.round(pos.y);
  const color = crab.color || '#fb923c';
  const dark = crab.darkColor || '#9a3412';
  const leg = Math.sin((frameCount || 0) * 0.32 + (crab.phase || 0)) > 0 ? 1 : 0;
  ctx.globalAlpha = 0.22;
  fillWorldRect(ctx, camera, x - 6, y + 6, 14, 3, '#000');
  ctx.globalAlpha = 1;
  fillWorldRect(ctx, camera, x - 8, y + 2 + leg, 3, 1, dark);
  fillWorldRect(ctx, camera, x + 6, y + 2 - leg, 3, 1, dark);
  fillWorldRect(ctx, camera, x - 5, y, 11, 7, color);
  fillWorldRect(ctx, camera, x - 4, y + 1, 9, 5, dark);
  fillWorldRect(ctx, camera, x - 10, y - 1, 4, 2, color);
  fillWorldRect(ctx, camera, x + 7, y - 1, 4, 2, color);
  fillWorldPixel(ctx, camera, x - 3, y - 2, '#f8fafc');
  fillWorldPixel(ctx, camera, x + 3, y - 2, '#f8fafc');
  if (camera.scale >= 4) {
    const p = screenFromWorld(camera, x - 10, y + 11);
    drawPixelText(ctx, String(crab.name || 'CRAB').slice(0, 7), p.x, p.y, color, false, session || { worldLabelsVisible: false });
  }
}

function drawFeatured(ctx, camera, agent, pos, session, frameCount) {
  const x = Math.round(pos.x);
  const y = Math.round(pos.y);
  const color = agent.color || AGENT_COLORS[agent.name] || '#f8fafc';
  const bob = Math.sin((frameCount || 0) * 0.095) > 0 ? 1 : 0;
  const crabLike = String(agent.id || '').toLowerCase() === 'openclaw' || agent.visualKind === 'crab';
  ctx.globalAlpha = 0.2;
  fillWorldRect(ctx, camera, x - 10, y + 11, 21, 3, '#000');
  ctx.globalAlpha = 1;
  if (crabLike) {
    fillWorldRect(ctx, camera, x - 6, y - 2, 13, 8, color);
    fillWorldRect(ctx, camera, x - 11, y, 4, 2, color);
    fillWorldRect(ctx, camera, x + 8, y, 4, 2, color);
  } else {
    fillWorldRect(ctx, camera, x - 4, y - 16 + bob, 9, 8, '#f8fafc');
    fillWorldRect(ctx, camera, x - 5, y - 8 + bob, 11, 15, color);
    fillWorldPixel(ctx, camera, x - 2, y - 13 + bob, '#0f172a');
    fillWorldPixel(ctx, camera, x + 2, y - 13 + bob, '#0f172a');
    fillWorldRect(ctx, camera, x - 4, y + 7 + bob, 3, 7, '#111827');
    fillWorldRect(ctx, camera, x + 2, y + 7 + bob, 3, 7, '#111827');
  }
  const label = String(agent.name || 'AGENT').toUpperCase().slice(0, 7);
  const p = screenFromWorld(camera, x - label.length * 2, y - 22);
  drawPixelText(ctx, label, p.x, p.y, color, false, session || { worldLabelsVisible: false });
}

function drawThreat(ctx, camera, threat, frameCount) {
  if (!threat || threat.active === false || !threat.position) return;
  const x = threat.position.x;
  const y = threat.position.y;
  if (!inView(camera, x, y, 20)) return;
  const pulse = Math.sin((frameCount || 0) * 0.06 + x * 0.1) * 0.15 + 0.25;
  ctx.globalAlpha = pulse;
  fillWorldRect(ctx, camera, x - 4, y - 4, 8, 8, '#ef4444');
  ctx.globalAlpha = 1;
  fillWorldRect(ctx, camera, x - 2, y - 2, 4, 4, '#7f1d1d');
}

/**
 * @param {object} world
 */
export function gameWonderFocus(world) {
  const wonder = world && world.gameWonderAgent;
  const focus = wonder && wonder.focusMoment;
  if (!focus || !Number.isFinite(Number(focus.x))) return null;
  return {
    x: Number(focus.x),
    y: Number(focus.y),
    label: String(focus.label || 'WATCH').slice(0, 6),
    title: String(focus.title || ''),
  };
}

export function drawCritters(ctx, camera, session, frameCount) {
  if (session && session.reducedMotion) return;
  for (let i = 0; i < 8; i++) {
    const x = 40 + ((Math.sin((frameCount || 0) * 0.01 + i * 1.7) * 0.5 + 0.5) * 2200);
    const y = 40 + ((Math.cos((frameCount || 0) * 0.013 + i * 2.1) * 0.5 + 0.5) * 1600);
    if (!inView(camera, x, y, 8)) continue;
    fillWorldPixel(ctx, camera, x, y, i % 2 ? '#f9a8d4' : '#fde68a');
    fillWorldPixel(ctx, camera, x + 1, y, '#f8fafc');
  }
}

export function drawParticles(ctx, camera, session, frameCount) {
  if (session && session.reducedMotion) return;
  for (let i = 0; i < 12; i++) {
    const x = camera.x + ((i * 47 + (frameCount || 0) * 0.2) % Math.max(8, camera.screenW / camera.scale));
    const y = camera.y + ((i * 31 + Math.sin((frameCount || 0) * 0.02 + i) * 8) % Math.max(8, camera.screenH / camera.scale));
    fillWorldPixel(ctx, camera, x, y, 'rgba(253,224,71,0.7)');
  }
}

export function drawWeather(ctx, camera, session, frameCount) {
  if (session && session.reducedMotion) return;
  if ((frameCount || 0) % 2400 < 400) {
    ctx.fillStyle = 'rgba(180,200,220,0.08)';
    ctx.fillRect(0, 0, camera.screenW, camera.screenH);
  }
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} camera
 * @param {object} world
 * @param {object} session
 * @param {number} frameCount
 */
export function drawActors(ctx, camera, world, session, frameCount) {
  drawCritters(ctx, camera, session, frameCount);

  const citizens = (world.citizens || []).filter((citizen) => citizen && citizen.alive !== false);
  const citizenDraws = [];
  for (let i = 0; i < citizens.length; i++) {
    const pos = citizenPoint(world, citizens[i], i, frameCount);
    if (!pos || !inView(camera, pos.x, pos.y, 20)) continue;
    citizenDraws.push({ citizen: citizens[i], pos });
    if (citizenDraws.length >= 48) break;
  }
  citizenDraws.sort((a, b) => a.pos.y - b.pos.y);
  for (const item of citizenDraws) drawCitizen(ctx, camera, item.citizen, item.pos, frameCount);

  for (const threat of world.threats || []) drawThreat(ctx, camera, threat, frameCount);

  const crabs = (world.crabAgents || []).slice(0, 8);
  const crabDraws = crabs.map((crab) => ({ crab, pos: crabPoint(crab, frameCount) }))
    .filter((item) => inView(camera, item.pos.x, item.pos.y, 20))
    .sort((a, b) => a.pos.y - b.pos.y);
  for (const item of crabDraws) drawCrab(ctx, camera, item.crab, item.pos, session, frameCount);

  const mascots = (world.mascots || [])
    .map((mascot) => ({ mascot, pos: mascotPoint(mascot) }))
    .filter((item) => item.pos && inView(camera, item.pos.x, item.pos.y, 20))
    .sort((a, b) => a.pos.y - b.pos.y);
  for (const item of mascots) drawMascot(ctx, camera, item.mascot, item.pos, session, frameCount);

  const featured = featuredCast(world)
    .map((agent, idx) => ({ agent, pos: featuredPoint(world, agent, idx, frameCount) }))
    .filter((item) => inView(camera, item.pos.x, item.pos.y, 48))
    .sort((a, b) => a.pos.y - b.pos.y);
  for (const item of featured) drawFeatured(ctx, camera, item.agent, item.pos, session, frameCount);

  const focus = gameWonderFocus(world);
  if (focus && inView(camera, focus.x, focus.y, 48)) {
    ctx.globalAlpha = 0.35;
    fillWorldRect(ctx, camera, focus.x - 8, focus.y - 8, 16, 16, '#facc15');
    ctx.globalAlpha = 1;
  }
}

export function hitTestWorld(world, camera, worldX, worldY, frameCount) {
  const featured = featuredCast(world);
  for (let i = featured.length - 1; i >= 0; i--) {
    const pos = featuredPoint(world, featured[i], i, frameCount);
    if (Math.hypot(worldX - pos.x, worldY - pos.y) < 16) {
      return { kind: 'featured', agent: featured[i], pos, idx: i, x: pos.x, y: pos.y };
    }
  }
  for (const mascot of world.mascots || []) {
    const pos = mascotPoint(mascot);
    if (pos && worldX > pos.x - 2 && worldX < pos.x + 14 && worldY > pos.y - 2 && worldY < pos.y + 16) {
      return { kind: 'mascot', mascot, x: pos.x, y: pos.y };
    }
  }
  const citizens = (world.citizens || []).filter((citizen) => citizen && citizen.alive !== false);
  for (let i = 0; i < citizens.length; i++) {
    const pos = citizenPoint(world, citizens[i], i, frameCount);
    if (pos && Math.hypot(worldX - pos.x, worldY - pos.y) < 8) {
      return { kind: 'citizen', citizen: citizens[i], x: pos.x, y: pos.y };
    }
  }
  for (const crab of world.crabAgents || []) {
    const pos = crabPoint(crab, frameCount);
    if (Math.hypot(worldX - pos.x, worldY - pos.y) < 10) {
      return { kind: 'crab', crab, x: pos.x, y: pos.y };
    }
  }
  for (const structure of world.structures || []) {
    const w = Number(structure.w) || 12;
    const h = Number(structure.h) || 12;
    if (worldX >= structure.x && worldX <= structure.x + w && worldY >= structure.y && worldY <= structure.y + h) {
      return { kind: 'structure', structure, x: structure.x, y: structure.y };
    }
  }
  for (const plant of world.plants || []) {
    if (Math.abs(plant.x - worldX) < 3 && Math.abs(plant.y - worldY) < 6) {
      return { kind: 'plant', plant, x: plant.x, y: plant.y };
    }
  }
  for (const threat of world.threats || []) {
    if (threat && threat.position && Math.hypot(worldX - threat.position.x, worldY - threat.position.y) < 8) {
      return { kind: 'threat', threat, x: threat.position.x, y: threat.position.y };
    }
  }
  return null;
}
