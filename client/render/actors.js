import { drawPixelText } from './pixel-text.js';
import { fillWorldPixel, fillWorldRect, screenFromWorld } from './tiles.js';

const AGENT_COLORS = {
  Jeffrey: '#E06050',
  Claude: '#60a5fa',
  'GPT-4': '#a78bfa',
  Gemini: '#4ade80',
  Codex: '#fb923c',
  OpenClaw: '#fb923c',
  Hermes: '#facc15',
  'GPT-5': '#818cf8',
  Mistral: '#fb7185',
  Llama: '#f97316',
};

const MASCOT_HOMES = [
  { name: 'Jeffrey', color: '#E06050', darkColor: '#B84838', x: 40, y: 40, task: 'planting' },
  { name: 'Claude', color: '#60a5fa', darkColor: '#4080d0', x: 180, y: 60, task: 'watering' },
  { name: 'GPT-4', color: '#a78bfa', darkColor: '#8060d0', x: 100, y: 130, task: 'thinking' },
  { name: 'Gemini', color: '#4ade80', darkColor: '#30b060', x: 200, y: 140, task: 'delivering' },
  { name: 'Codex', color: '#fb923c', darkColor: '#d07020', x: 130, y: 80, task: 'socializing' },
];

const MASCOT_FREQS = [
  { fx: 0.0013, fy: 0.0017, px: 0, py: 0.5 },
  { fx: 0.0011, fy: 0.0019, px: 1.2, py: 2.1 },
  { fx: 0.0015, fy: 0.0012, px: 2.4, py: 0.8 },
  { fx: 0.0009, fy: 0.0021, px: 3.6, py: 3.3 },
  { fx: 0.0017, fy: 0.0014, px: 4.8, py: 1.7 },
];

export const CITIZEN_VISUAL_LIMIT = 14;
export const CITIZEN_PER_DISTRICT_LIMIT = 2;
const CITIZEN_WORLD_GAP = 22;
export const MAX_VISIBLE_CRABS = 6;
const FEATURED_AGENT_LIMIT = 8;

const CITIZEN_MOODS = {
  happy: { face: '+', color: '#facc15', bob: 1.1, speed: 1.1 },
  curious: { face: '?', color: '#60a5fa', bob: 0.8, speed: 0.9 },
  proud: { face: '^', color: '#fb923c', bob: 0.7, speed: 0.8 },
  relaxed: { face: '.', color: '#d1d5db', bob: 0.4, speed: 0.6 },
  focused: { face: '*', color: '#93c5fd', bob: 0.5, speed: 0.55 },
  awe: { face: '!', color: '#fde68a', bob: 1.2, speed: 0.7 },
  alarm: { face: '!', color: '#ef4444', bob: 1.6, speed: 1.2 },
  grief: { face: 'x', color: '#cbd5e1', bob: 0.2, speed: 0.35 },
};

const CITIZEN_LIFE_NEEDS = {
  work: { glyph: 'W', color: '#facc15', mood: 'focused', roam: 0 },
  food: { glyph: 'B', color: '#f59e0b', mood: 'relaxed', roam: -3 },
  rest: { glyph: 'Z', color: '#93c5fd', mood: 'relaxed', roam: -6 },
  social: { glyph: 'S', color: '#f0abfc', mood: 'happy', roam: 4 },
  wonder: { glyph: '?', color: '#c4b5fd', mood: 'curious', roam: 6 },
  safety: { glyph: '!', color: '#f87171', mood: 'alarm', roam: 2 },
  faith: { glyph: '*', color: '#fde68a', mood: 'awe', roam: 1 },
};

const ACTION_VISUALS = {
  council: { color: '#f8fafc', accent: '#93c5fd', label: 'LAW', mood: 'focused' },
  ritual: { color: '#facc15', accent: '#fb923c', label: 'RITE', mood: 'awe' },
  expedition: { color: '#4ade80', accent: '#38bdf8', label: 'SCOUT', mood: 'curious' },
  market: { color: '#fbbf24', accent: '#fde68a', label: 'TRADE', mood: 'happy' },
  defense: { color: '#ef4444', accent: '#fca5a5', label: 'GUARD', mood: 'alarm' },
  research: { color: '#60a5fa', accent: '#a78bfa', label: 'DEBUG', mood: 'focused' },
  art: { color: '#f472b6', accent: '#f0abfc', label: 'ART', mood: 'happy' },
  civic: { color: '#fde68a', accent: '#38bdf8', label: 'CIVIC', mood: 'focused' },
  roadwork: { color: '#c8a86a', accent: '#facc15', label: 'ROAD', mood: 'focused' },
  ritualWar: { color: '#facc15', accent: '#ef4444', label: 'OMEN', mood: 'awe' },
  codeWar: { color: '#38bdf8', accent: '#60a5fa', label: 'TRACE', mood: 'focused' },
};

const FEATURED_AGENT_SCENES = {
  codex: { glyph: '{}', label: 'CODEX', tool: 'terminal', mood: 'focused' },
  hermes: { glyph: '>>', label: 'HERMES', tool: 'satchel', mood: 'curious' },
  openclaw: { glyph: 'OC', label: 'CLAW', tool: 'claw', mood: 'proud' },
  claude: { glyph: '..', label: 'CLAUDE', tool: 'book', mood: 'relaxed' },
  gemini: { glyph: 'II', label: 'GEMINI', tool: 'spark', mood: 'happy' },
  'gpt-5': { glyph: 'G5', label: 'GPT-5', tool: 'lens', mood: 'focused' },
  mistral: { glyph: '~~', label: 'MISTRAL', tool: 'scarf', mood: 'curious' },
  llama: { glyph: 'LL', label: 'LLAMA', tool: 'pack', mood: 'proud' },
};

const mascotMotion = MASCOT_HOMES.map((home) => ({
  ...home,
  dir: 0,
  state: 'IDLE',
}));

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

function lighten(hex, amt) {
  const value = String(hex || '#ffffff');
  if (value[0] !== '#' || value.length < 7) return value;
  const r = parseInt(value.slice(1, 3), 16) + amt;
  const g = parseInt(value.slice(3, 5), 16) + amt;
  const b = parseInt(value.slice(5, 7), 16) + amt;
  return 'rgb(' + Math.min(255, r) + ',' + Math.min(255, g) + ',' + Math.min(255, b) + ')';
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

function label(ctx, camera, session, text, x, y, color, requested) {
  const p = screenFromWorld(camera, x, y);
  const scale = camera.scale || 1;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(scale, scale);
  drawPixelText(ctx, text, 0, 0, color, requested, session || { worldLabelsVisible: false });
  ctx.restore();
}

export function featuredCast(world) {
  const raw = world && world.featuredAgents;
  const list = Array.isArray(raw) ? raw : raw && Array.isArray(raw.agents) ? raw.agents : raw && Array.isArray(raw.cast) ? raw.cast : [];
  return list.filter((agent) => agent && agent.active !== false).slice(0, FEATURED_AGENT_LIMIT);
}

function deterministicMascotPos(index, timeSeconds) {
  const f = MASCOT_FREQS[index % MASCOT_FREQS.length];
  const padX = 30;
  const padY = 25;
  const rangeX = 2304 - padX * 2;
  const rangeY = 1728 - padY * 2;
  return {
    x: padX + (Math.sin(timeSeconds * f.fx + f.px) * 0.5 + 0.5) * rangeX,
    y: padY + (Math.sin(timeSeconds * f.fy + f.py) * 0.5 + 0.5) * rangeY,
  };
}

export function tickMascots() {
  const timeS = Date.now() / 1000;
  for (let idx = 0; idx < mascotMotion.length; idx++) {
    const m = mascotMotion[idx];
    const det = deterministicMascotPos(idx, timeS);
    const dx = det.x - m.x;
    const dy = det.y - m.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 1) {
      const speed = Math.min(0.4, dist * 0.02);
      m.x += (dx / dist) * speed * dist * 0.02;
      m.y += (dy / dist) * speed * dist * 0.02;
      m.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0);
      m.state = dist > 5 ? 'WALKING' : 'IDLE';
    } else {
      m.state = 'IDLE';
    }
  }
}

export function mascotPoint(mascot) {
  if (!mascot) return null;
  const live = mascotMotion.find((item) => item.name === mascot.name);
  if (live) return { x: live.x, y: live.y, dir: live.dir, state: live.state, task: live.task, color: live.color, darkColor: live.darkColor };
  if (Number.isFinite(mascot.x) && Number.isFinite(mascot.y)) return { x: mascot.x, y: mascot.y };
  const pos = mascot.mascot && mascot.mascot.position;
  if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.y)) return { x: pos.x, y: pos.y };
  return null;
}

export function crabPoint(crab, frameCount) {
  const phase = Number(crab && crab.phase) || 0;
  const t = (frameCount || 0) * 0.016 + phase * 6.28;
  return {
    x: (Number(crab && crab.homeX) || 40) + Math.sin(t) * 2.4 + Math.sin(t * 0.43) * 1.2,
    y: (Number(crab && crab.homeY) || 80) + Math.cos(t * 1.3) * 1.1,
  };
}

export function visibleCrabAgents(world) {
  const realNames = new Set(['openclaw', 'claude']);
  return (world && world.crabAgents || [])
    .filter((crab) => realNames.has(String(crab.name || crab.id || '').toLowerCase()))
    .slice(0, MAX_VISIBLE_CRABS);
}

function recentActionForCitizen(world, citizen) {
  const actions = (world.agentActions || []).slice(-28);
  for (let i = actions.length - 1; i >= 0; i--) {
    const action = actions[i];
    if (action.actor === citizen.id || action.actorName === citizen.name) return action;
  }
  return null;
}

function actionVisual(action) {
  if (!action) return null;
  if (action.faction === 'f-pantheon-covenant' || action.actor === 'f-pantheon-covenant') return ACTION_VISUALS.ritualWar;
  if (action.faction === 'f-code-cantons' || action.actor === 'f-code-cantons') return ACTION_VISUALS.codeWar;
  return ACTION_VISUALS[action.type] || ACTION_VISUALS.council;
}

function citizenEmotionMood(citizen, action) {
  if (citizen.faction === 'f-pantheon-covenant') return 'awe';
  if (citizen.faction === 'f-code-cantons') return 'focused';
  if (action) return (actionVisual(action) || {}).mood || 'focused';
  const traits = citizen.personality && citizen.personality.traits || [];
  if (traits.includes('reckless') || traits.includes('brash')) return 'alarm';
  if (traits.includes('curious') || traits.includes('dreamy')) return 'curious';
  if (traits.includes('loyal') || traits.includes('stoic')) return 'proud';
  if (citizen.profession === 'healer') return 'happy';
  return 'relaxed';
}

function citizenLifeNeed(citizen, seed) {
  const hourBlock = Math.floor((Date.now() / 1000 / 37) + seed) % 8;
  const profession = String(citizen.profession || '').toLowerCase();
  const traits = citizen.personality && citizen.personality.traits || [];
  let key = ['work', 'social', 'food', 'work', 'wonder', 'rest', 'social', 'safety'][hourBlock];
  if (citizen.faction === 'f-pantheon-covenant' && hourBlock % 3 === 0) key = 'faith';
  if (citizen.faction === 'f-code-cantons' && hourBlock % 3 === 0) key = 'wonder';
  if (/warrior|ranger|hunter/.test(profession) && hourBlock >= 5) key = 'safety';
  if (/oracle|priestess|astronomer|alchemist/.test(profession) && hourBlock % 2 === 0) key = 'wonder';
  if (/merchant|diplomat|bard|courier/.test(profession) && hourBlock % 2 === 1) key = 'social';
  if (traits.includes('stoic') && key === 'social') key = 'work';
  if (traits.includes('dreamy') && key === 'work') key = 'wonder';
  return CITIZEN_LIFE_NEEDS[key] || CITIZEN_LIFE_NEEDS.work;
}

function districtForCitizen(world, citizen, idx, action) {
  const districts = districtsOf(world);
  if (!districts.length) return null;
  const seed = hashText(citizen.id || citizen.name || idx);
  const target = String(action && action.target || '').toLowerCase();
  if (target) {
    const direct = districts.find((d) =>
      String(d.name || '').toLowerCase() === target ||
      String(d.region || '').toLowerCase() === target ||
      String(d.name || '').toLowerCase().includes(target) ||
      target.includes(String(d.name || '').toLowerCase())
    );
    if (direct) return direct;
  }
  function fromIndexes(indexes, salt) {
    const pool = indexes.map((i) => districts[((i % districts.length) + districts.length) % districts.length]).filter(Boolean);
    return pool.length ? pool[(seed + salt) % pool.length] : districts[(seed + idx) % districts.length];
  }
  if (citizen.faction === 'f-pantheon-covenant') return fromIndexes([1, 0, 3, 4, 2], idx);
  if (citizen.faction === 'f-code-cantons') {
    return fromIndexes([
      Math.floor(districts.length / 2),
      Math.floor(districts.length / 2) + 1,
      Math.floor(districts.length / 2) - 1,
      Math.floor(districts.length * 0.66),
    ], idx);
  }
  if (citizen.faction === 'f-waking-order') return fromIndexes([2, 5, 8, 11], idx);
  if (citizen.faction === 'f-iron-library') {
    return fromIndexes([
      Math.floor(districts.length * 0.62),
      Math.floor(districts.length * 0.72),
      Math.floor(districts.length * 0.52),
    ], idx);
  }
  return districts[(seed + idx) % districts.length];
}

export function citizenPoint(world, citizen, idx, frameCount) {
  const action = recentActionForCitizen(world, citizen);
  const district = districtForCitizen(world, citizen, idx, action);
  if (!district) {
    if (citizen && citizen.position && Number.isFinite(citizen.position.x)) {
      return { x: citizen.position.x, y: citizen.position.y, seed: hashText(citizen.id || idx), action: null, lifeNeed: CITIZEN_LIFE_NEEDS.work };
    }
    return null;
  }
  const seed = hashText(citizen.id || citizen.name || idx);
  const lifeNeed = citizenLifeNeed(citizen, seed);
  const moodName = action ? citizenEmotionMood(citizen, action) : lifeNeed.mood;
  const mood = CITIZEN_MOODS[moodName] || CITIZEN_MOODS.relaxed;
  const lane = seed % 8;
  const radius = (district.scale || 10) + 18 + lane * 5.5 + (lifeNeed.roam || 0);
  const t = (frameCount || 0) * 0.008 * mood.speed + seed * 0.001;
  const angle = seed * 0.017 + t;
  const actionPull = action ? Math.sin((frameCount || 0) * 0.032 + seed) * 1.2 : 0;
  return {
    x: clamp(district.x + Math.cos(angle) * (radius + actionPull), 8, 2296),
    y: clamp(district.y + Math.sin(angle * 0.91) * radius * 0.62 + Math.sin((frameCount || 0) * 0.07 + seed) * mood.bob, 12, 1720),
    district,
    action,
    seed,
    mood,
    lifeNeed,
  };
}

function featuredAgentHome(agent) {
  const home = agent && agent.home && typeof agent.home === 'object' ? agent.home : {};
  return {
    x: Number.isFinite(Number(agent && agent.homeX)) ? Number(agent.homeX) : Number(home.x),
    y: Number.isFinite(Number(agent && agent.homeY)) ? Number(agent.homeY) : Number(home.y),
    district: (agent && (agent.homeDistrictName || agent.homeDistrictId)) || home.district || '',
  };
}

function featuredAgentAction(world, agent) {
  const actions = world && world.agentActions || [];
  const name = String(agent && (agent.name || agent.id) || '').toLowerCase();
  for (let i = actions.length - 1; i >= 0; i--) {
    const actor = String(actions[i].actor || actions[i].actorName || '').toLowerCase();
    if (actor === name || actor === String(agent && agent.id || '').toLowerCase()) return actions[i];
  }
  return null;
}

export function featuredPoint(world, agent, idx, frameCount) {
  const home = featuredAgentHome(agent);
  let x = home.x;
  let y = home.y;
  const districts = districtsOf(world);
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    if (districts.length) {
      const target = String(home.district || '').toLowerCase();
      const direct = districts.find((d) =>
        String(d.id || '').toLowerCase() === target ||
        String(d.name || '').toLowerCase() === target ||
        String(d.name || '').toLowerCase().includes(target)
      );
      const district = direct || districts[(hashText(agent && (agent.id || agent.name) || idx) + idx * 5) % districts.length];
      x = district.x;
      y = district.y;
    } else {
      x = 2304 * (0.24 + (idx % 4) * 0.14);
      y = 1728 * (0.28 + Math.floor(idx / 4) * 0.18);
    }
  }
  const seed = hashText(agent && (agent.id || agent.name) || idx);
  const speed = Number(agent && agent.motionSpeed) || 0.0048;
  const patrol = Number(agent && agent.patrolRadius) || 34;
  const t = (frameCount || 0) * speed + seed * 0.0007;
  const action = featuredAgentAction(world, agent);
  const actionPulse = action ? Math.sin((frameCount || 0) * 0.045 + seed) * 5 : 0;
  return {
    x: clamp(x + Math.cos(t) * (patrol + actionPulse) + Math.sin(t * 0.41) * 5, 16, 2288),
    y: clamp(y + Math.sin(t * 0.88) * patrol * 0.48 + Math.sin((frameCount || 0) * 0.055 + seed) * 1.4, 18, 1710),
    seed,
    action,
  };
}

function citizenVoiceColor(citizen) {
  const model = String(citizen && citizen.model || '').toLowerCase();
  if (model.includes('claude')) return AGENT_COLORS.Claude;
  if (model.includes('gpt')) return AGENT_COLORS['GPT-4'];
  if (model.includes('gemini')) return AGENT_COLORS.Gemini;
  if (model.includes('codex')) return AGENT_COLORS.Codex;
  if (model.includes('mistral')) return '#fb7185';
  if (model.includes('llama')) return '#f97316';
  return '#f8fafc';
}

function citizenPalette(citizen) {
  const modelColor = citizenVoiceColor(citizen);
  const lineage = String(citizen && citizen.lineage || '');
  if (citizen && citizen.faction === 'f-pantheon-covenant') return { body: '#facc15', trim: '#7c2d12', skin: '#fde68a', glow: '#f59e0b' };
  if (citizen && citizen.faction === 'f-code-cantons') return { body: '#38bdf8', trim: '#1e3a8a', skin: '#dbeafe', glow: '#60a5fa' };
  if (lineage === 'ironbound') return { body: '#9ca3af', trim: '#374151', skin: '#f3f4f6', glow: modelColor };
  if (lineage === 'lakeborn') return { body: '#38bdf8', trim: '#075985', skin: '#e0f2fe', glow: modelColor };
  if (lineage === 'swarmkin') return { body: '#a78bfa', trim: '#4c1d95', skin: '#ede9fe', glow: modelColor };
  return { body: modelColor, trim: '#111827', skin: '#f8fafc', glow: modelColor };
}

function citizenProfessionMark(citizen) {
  const p = String(citizen && citizen.profession || '').toLowerCase();
  if (/scholar|archivist|scribe|chronicler/.test(p)) return { color: '#dbeafe', tool: 'book' };
  if (/builder|stonemason|sculptor|blacksmith|tinkerer/.test(p)) return { color: '#facc15', tool: 'hammer' };
  if (/oracle|priestess|astronomer|alchemist/.test(p)) return { color: '#c4b5fd', tool: 'ritual' };
  if (/warrior|ranger|hunter/.test(p)) return { color: '#f87171', tool: 'guard' };
  if (/merchant|courier|navigator|explorer|cartographer/.test(p)) return { color: '#86efac', tool: 'satchel' };
  if (/healer|herbalist|shepherd|brewer/.test(p)) return { color: '#bbf7d0', tool: 'care' };
  if (/bard|jeweler/.test(p)) return { color: '#f0abfc', tool: 'art' };
  return { color: '#f8fafc', tool: 'witness' };
}

function drawCitizenProfessionTool(ctx, camera, citizen, pos, frameCount, compact) {
  const mark = citizenProfessionMark(citizen);
  const x = Math.round(pos.x);
  const y = Math.round(pos.y);
  const bob = Math.sin((frameCount || 0) * 0.11 + pos.seed) > 0.2 ? 1 : 0;
  if (compact) {
    fillWorldPixel(ctx, camera, x + 4, y - 7 + bob, mark.color);
    return;
  }
  if (mark.tool === 'book') {
    fillWorldRect(ctx, camera, x - 9, y - 8 + bob, 5, 5, '#1e3a8a');
    fillWorldPixel(ctx, camera, x - 7, y - 6 + bob, mark.color);
  } else if (mark.tool === 'hammer') {
    fillWorldRect(ctx, camera, x + 7, y - 9 + bob, 2, 8, '#78716c');
    fillWorldRect(ctx, camera, x + 5, y - 10 + bob, 6, 2, mark.color);
  } else if (mark.tool === 'ritual') {
    fillWorldPixel(ctx, camera, x, y - 15 + bob, '#fff7ad');
    fillWorldPixel(ctx, camera, x - 3, y - 13 + bob, mark.color);
    fillWorldPixel(ctx, camera, x + 3, y - 13 + bob, mark.color);
  } else if (mark.tool === 'guard') {
    fillWorldRect(ctx, camera, x + 7, y - 9 + bob, 2, 10, '#94a3b8');
    fillWorldPixel(ctx, camera, x + 6, y - 10 + bob, mark.color);
  } else if (mark.tool === 'satchel') {
    fillWorldRect(ctx, camera, x - 8, y - 2 + bob, 4, 5, '#92400e');
    fillWorldPixel(ctx, camera, x - 7, y - 1 + bob, mark.color);
  } else if (mark.tool === 'care') {
    fillWorldPixel(ctx, camera, x - 8, y - 8 + bob, '#22c55e');
  }
}

function drawLifeNeedIndicator(ctx, camera, pos, palette, frameCount, compact) {
  const need = pos.lifeNeed || CITIZEN_LIFE_NEEDS.work;
  const x = Math.round(pos.x);
  const y = Math.round(pos.y - (compact ? 13 : 21) - Math.sin((frameCount || 0) * 0.08 + pos.seed) * 1.4);
  const color = need.color || palette.glow;
  ctx.globalAlpha = compact ? 0.72 : 0.88;
  fillWorldPixel(ctx, camera, x, y - 4, color);
  fillWorldPixel(ctx, camera, x - 2, y - 2, color);
  fillWorldPixel(ctx, camera, x + 2, y - 2, color);
  fillWorldPixel(ctx, camera, x - 3, y, 'rgba(8,12,22,0.9)');
  fillWorldPixel(ctx, camera, x - 1, y, 'rgba(8,12,22,0.9)');
  fillWorldPixel(ctx, camera, x + 1, y, 'rgba(8,12,22,0.9)');
  fillWorldPixel(ctx, camera, x + 3, y, 'rgba(8,12,22,0.9)');
  fillWorldPixel(ctx, camera, x - 2, y + 2, color);
  fillWorldPixel(ctx, camera, x + 2, y + 2, color);
  fillWorldPixel(ctx, camera, x, y + 4, color);
  ctx.globalAlpha = 1;
}

function drawCitizenMiniSprite(ctx, camera, citizen, pos, idx, frameCount) {
  const palette = citizenPalette(citizen);
  const action = pos.action;
  const moodName = citizenEmotionMood(citizen, action);
  const mood = CITIZEN_MOODS[moodName] || CITIZEN_MOODS.relaxed;
  const mark = citizenProfessionMark(citizen);
  const x = Math.round(pos.x);
  const y = Math.round(pos.y);
  const bob = Math.sin((frameCount || 0) * 0.12 + pos.seed) > 0.25 ? 1 : 0;
  ctx.globalAlpha = 0.18;
  fillWorldRect(ctx, camera, x - 4, y + 6, 9, 1, '#000');
  ctx.globalAlpha = 1;
  fillWorldRect(ctx, camera, x - 2, y - 8 + bob, 5, 4, palette.skin);
  fillWorldPixel(ctx, camera, x - 1, y - 6 + bob, '#111827');
  fillWorldPixel(ctx, camera, x + 2, y - 6 + bob, '#111827');
  fillWorldRect(ctx, camera, x - 3, y - 4 + bob, 7, 8, palette.body);
  fillWorldRect(ctx, camera, x - 3, y - 1 + bob, 7, 1, mark.color);
  fillWorldPixel(ctx, camera, x - 4, y + 1 + bob, palette.trim);
  fillWorldPixel(ctx, camera, x + 4, y + 1 + bob, palette.trim);
  fillWorldPixel(ctx, camera, x - 2, y + 4 + bob, '#111827');
  fillWorldPixel(ctx, camera, x + 2, y + 4 + bob, '#111827');
  drawCitizenProfessionTool(ctx, camera, citizen, pos, frameCount, true);
  if (idx % 3 === 0 || (pos.lifeNeed && pos.lifeNeed.mood === 'alarm')) {
    drawLifeNeedIndicator(ctx, camera, pos, palette, frameCount, true);
  }
  if (action) {
    const visual = actionVisual(action);
    fillWorldPixel(ctx, camera, x - 4, y - 4, visual.color);
    fillWorldPixel(ctx, camera, x + 4, y - 4, visual.accent);
    if (idx % 2 === 0) fillWorldPixel(ctx, camera, x, y - 9, visual.color);
  } else if (idx % 4 === 0) {
    fillWorldPixel(ctx, camera, x, y - 11, mood.color);
  }
}

function drawCitizenSprite(ctx, camera, citizen, pos, idx, frameCount) {
  if (camera.scale < 5) {
    drawCitizenMiniSprite(ctx, camera, citizen, pos, idx, frameCount);
    return;
  }
  const palette = citizenPalette(citizen);
  const mark = citizenProfessionMark(citizen);
  const x = Math.round(pos.x);
  const y = Math.round(pos.y);
  const step = Math.sin((frameCount || 0) * 0.22 + pos.seed) > 0 ? 1 : -1;
  const bob = Math.sin((frameCount || 0) * 0.11 + pos.seed) > 0.2 ? 1 : 0;
  const arm = pos.action ? Math.sin((frameCount || 0) * 0.28 + pos.seed) : Math.sin((frameCount || 0) * 0.12 + pos.seed) * 0.5;
  ctx.globalAlpha = 0.18;
  fillWorldRect(ctx, camera, x - 6, y + 8, 13, 2, '#000');
  ctx.globalAlpha = 0.14;
  fillWorldRect(ctx, camera, x - 5, y - 9 + bob, 11, 17, palette.glow);
  ctx.globalAlpha = 1;
  fillWorldRect(ctx, camera, x - 3, y - 12 + bob, 7, 6, palette.skin);
  fillWorldPixel(ctx, camera, x - 1, y - 10 + bob, '#111827');
  fillWorldPixel(ctx, camera, x + 2, y - 10 + bob, '#111827');
  fillWorldPixel(ctx, camera, x, y - 7 + bob, mark.color);
  fillWorldRect(ctx, camera, x - 4, y - 13 + bob, 9, 1, palette.trim);
  fillWorldRect(ctx, camera, x - 4, y - 6 + bob, 9, 12, palette.body);
  fillWorldRect(ctx, camera, x - 4, y - 2 + bob, 9, 2, mark.color);
  fillWorldRect(ctx, camera, x - 6, y - 5 + bob + Math.round(arm), 2, 7, palette.trim);
  fillWorldRect(ctx, camera, x + 5, y - 5 + bob - Math.round(arm), 2, 7, palette.trim);
  fillWorldRect(ctx, camera, x - 3, y + 6 + bob, 2, 5 + step, '#111827');
  fillWorldRect(ctx, camera, x + 2, y + 6 + bob, 2, 5 - step, '#111827');
  drawCitizenProfessionTool(ctx, camera, citizen, pos, frameCount, false);
  drawLifeNeedIndicator(ctx, camera, pos, palette, frameCount, false);
}

function drawMascot(ctx, camera, mascot, point, session, frameCount) {
  const bx = Math.floor(point.x);
  const by = Math.floor(point.y);
  const color = point.color || AGENT_COLORS[mascot.name] || mascot.color || '#4ade80';
  const dark = point.darkColor || '#333333';
  const bobY = point.state === 'WALKING' ? Math.sin((frameCount || 0) * 0.15) : 0;
  const armWave = point.state === 'WORKING' ? Math.sin((frameCount || 0) * 0.2) * 2 : 0;
  ctx.globalAlpha = 0.2;
  fillWorldRect(ctx, camera, bx - 1, by + 11 + bobY, 12, 3, '#000');
  ctx.globalAlpha = 1;
  const ls = point.state === 'WALKING' ? Math.sin((frameCount || 0) * 0.2) * 1.5 : 0;
  fillWorldRect(ctx, camera, bx + 2, by + 11 + bobY, 3, 3, '#333');
  fillWorldRect(ctx, camera, bx + 7, by + 11 + bobY, 3, 3, '#333');
  if (point.state === 'WALKING') {
    fillWorldRect(ctx, camera, bx + 2 + ls, by + 12 + bobY, 3, 2, '#222');
    fillWorldRect(ctx, camera, bx + 7 - ls, by + 12 + bobY, 3, 2, '#222');
  }
  for (let dy = 0; dy < 10; dy++) {
    for (let dx = 0; dx < 12; dx++) {
      if (Math.sqrt((dx - 5.5) ** 2 + ((dy - 4.5) * 1.1) ** 2) < 5.2) {
        fillWorldPixel(ctx, camera, bx + dx, by + dy + 2 + bobY, (dx < 5 && dy < 4) ? color : dark);
      }
    }
  }
  fillWorldPixel(ctx, camera, bx + 3, by + 3 + bobY, lighten(color, 40));
  fillWorldPixel(ctx, camera, bx + 4, by + 3 + bobY, lighten(color, 30));
  fillWorldPixel(ctx, camera, bx + 3, by + 5 + bobY, '#4adeab');
  fillWorldPixel(ctx, camera, bx + 4, by + 5 + bobY, '#4adeab');
  fillWorldPixel(ctx, camera, bx + 7, by + 5 + bobY, '#4adeab');
  fillWorldPixel(ctx, camera, bx + 8, by + 5 + bobY, '#4adeab');
  const lx = point.dir === 1 ? 1 : point.dir === 3 ? -1 : 0;
  fillWorldPixel(ctx, camera, bx + 4 + lx, by + 5 + bobY, '#0a0a0f');
  fillWorldPixel(ctx, camera, bx + 8 + lx, by + 5 + bobY, '#0a0a0f');
  fillWorldPixel(ctx, camera, bx + 3, by + bobY, color);
  fillWorldPixel(ctx, camera, bx + 3, by + 1 + bobY, '#333');
  fillWorldPixel(ctx, camera, bx + 2, by - 1 + bobY + (Math.sin((frameCount || 0) * 0.1) | 0), color);
  fillWorldPixel(ctx, camera, bx + 8, by + bobY, color);
  fillWorldPixel(ctx, camera, bx + 8, by + 1 + bobY, '#333');
  fillWorldPixel(ctx, camera, bx + 9, by - 1 + bobY + (Math.cos((frameCount || 0) * 0.1) | 0), color);
  const armY = by + 6 + bobY + armWave;
  fillWorldRect(ctx, camera, bx - 2, armY, 3, 3, dark);
  fillWorldRect(ctx, camera, bx + 11, armY, 3, 3, dark);
  if (point.task === 'watering') {
    fillWorldRect(ctx, camera, bx + 12, armY - 2, 4, 3, '#888');
    fillWorldRect(ctx, camera, bx + 16, armY - 3, 2, 1, '#aaa');
  }
  if (point.task === 'thinking') {
    fillWorldRect(ctx, camera, bx - 4, armY - 1, 3, 4, '#8b6914');
    fillWorldRect(ctx, camera, bx - 3, armY, 1, 2, '#e0d0b0');
  }
  if (point.task === 'delivering') {
    fillWorldRect(ctx, camera, bx + 12, armY + 1, 5, 3, '#5a3a1a');
    fillWorldRect(ctx, camera, bx + 13, armY, 3, 1, '#4ade80');
  }
  label(ctx, camera, session, String(mascot.name || '').slice(0, 8), bx + 1, by - 4 + bobY, color, false);
}

function drawCrab(ctx, camera, world, crab, pos, session, frameCount) {
  const x = Math.round(pos.x);
  const y = Math.round(pos.y);
  const leg = Math.sin((frameCount || 0) * 0.32 + (crab.phase || 0)) > 0 ? 1 : 0;
  const color = crab.color || '#fb923c';
  const dark = crab.darkColor || '#9a3412';
  ctx.globalAlpha = 0.22;
  fillWorldRect(ctx, camera, x - 6, y + 6, 14, 3, '#000');
  ctx.globalAlpha = 1;
  fillWorldRect(ctx, camera, x - 8, y + 2 + leg, 3, 1, dark);
  fillWorldRect(ctx, camera, x - 8, y + 5 - leg, 3, 1, dark);
  fillWorldRect(ctx, camera, x + 6, y + 2 - leg, 3, 1, dark);
  fillWorldRect(ctx, camera, x + 6, y + 5 + leg, 3, 1, dark);
  fillWorldRect(ctx, camera, x - 5, y, 11, 7, color);
  fillWorldRect(ctx, camera, x - 4, y + 1, 9, 5, dark);
  fillWorldRect(ctx, camera, x - 3, y + 1, 7, 4, color);
  fillWorldPixel(ctx, camera, x - 4, y, lighten(color, 35));
  fillWorldPixel(ctx, camera, x - 3, y, lighten(color, 20));
  fillWorldRect(ctx, camera, x - 10, y - 1, 4, 2, color);
  fillWorldRect(ctx, camera, x - 12, y - 2, 2, 3, color);
  fillWorldRect(ctx, camera, x + 7, y - 1, 4, 2, color);
  fillWorldRect(ctx, camera, x + 11, y - 2, 2, 3, color);
  fillWorldPixel(ctx, camera, x - 3, y - 2, '#f8fafc');
  fillWorldPixel(ctx, camera, x + 3, y - 2, '#f8fafc');
  fillWorldPixel(ctx, camera, x - 3, y - 1, '#0f172a');
  fillWorldPixel(ctx, camera, x + 3, y - 1, '#0f172a');
  fillWorldPixel(ctx, camera, x - 3, y - 3, color);
  fillWorldPixel(ctx, camera, x + 3, y - 3, color);
  const actions = world.crabActions || [];
  let latest = null;
  for (let i = actions.length - 1; i >= 0; i--) {
    if (actions[i].agentId === crab.id) { latest = actions[i]; break; }
  }
  if (latest && (frameCount || 0) % 140 < 70) {
    fillWorldPixel(ctx, camera, x + 6, y - 6, '#facc15');
    fillWorldPixel(ctx, camera, x + 7, y - 7, '#fff7ad');
  }
  if (camera.scale >= 4) {
    label(ctx, camera, session, String(crab.name || 'CRAB').slice(0, 7), x - 10, y + 11, color, false);
  }
}

function featuredScene(agent) {
  const id = String(agent.id || agent.name || '').toLowerCase();
  return FEATURED_AGENT_SCENES[id] || {
    glyph: String(agent.name || '?').slice(0, 2).toUpperCase(),
    label: String(agent.name || 'AGENT').toUpperCase().slice(0, 7),
    tool: agent.visualKind || 'spark',
    mood: agent.mood || 'curious',
  };
}

function drawFeatured(ctx, camera, agent, pos, session, frameCount) {
  const scene = featuredScene(agent);
  const color = agent.color || AGENT_COLORS[agent.name] || '#f8fafc';
  const pulse = (Math.sin((frameCount || 0) * 0.07 + pos.seed) + 1) / 2;
  ctx.globalAlpha = pos.action ? 0.24 + pulse * 0.16 : 0.13 + pulse * 0.08;
  for (let i = 0; i < 18; i++) {
    const a = i * Math.PI * 2 / 18 + (frameCount || 0) * 0.012;
    fillWorldPixel(
      ctx,
      camera,
      Math.round(pos.x + Math.cos(a) * (13 + pulse * 4)),
      Math.round(pos.y + Math.sin(a) * (7 + pulse * 3)),
      i % 2 ? color : lighten(color, 25),
    );
  }
  ctx.globalAlpha = 1;
  const x = Math.round(pos.x);
  const y = Math.round(pos.y);
  if (String(agent.id || '').toLowerCase() === 'openclaw' || agent.visualKind === 'crab') {
    const dark = agent.accentColor || '#9a3412';
    const leg = Math.sin((frameCount || 0) * 0.28 + pos.seed) > 0 ? 1 : -1;
    ctx.globalAlpha = 0.24;
    fillWorldRect(ctx, camera, x - 10, y + 8, 22, 4, '#000');
    ctx.globalAlpha = 1;
    fillWorldRect(ctx, camera, x - 12, y + 2 + leg, 5, 2, dark);
    fillWorldRect(ctx, camera, x - 12, y + 7 - leg, 5, 2, dark);
    fillWorldRect(ctx, camera, x + 8, y + 2 - leg, 5, 2, dark);
    fillWorldRect(ctx, camera, x + 8, y + 7 + leg, 5, 2, dark);
    fillWorldRect(ctx, camera, x - 8, y, 17, 10, color);
    fillWorldRect(ctx, camera, x - 6, y + 2, 13, 6, dark);
    fillWorldRect(ctx, camera, x - 5, y + 2, 11, 5, color);
    fillWorldRect(ctx, camera, x - 15, y - 1, 6, 3, color);
    fillWorldRect(ctx, camera, x - 18, y - 3, 3, 5, color);
    fillWorldRect(ctx, camera, x + 10, y - 1, 6, 3, color);
    fillWorldRect(ctx, camera, x + 16, y - 3, 3, 5, color);
    fillWorldPixel(ctx, camera, x - 4, y - 3, '#f8fafc');
    fillWorldPixel(ctx, camera, x + 5, y - 3, '#f8fafc');
    fillWorldPixel(ctx, camera, x - 4, y - 2, '#0f172a');
    fillWorldPixel(ctx, camera, x + 5, y - 2, '#0f172a');
    label(ctx, camera, session, scene.glyph, x - 4, y + 12, '#fff7ad', true);
  } else {
    const trim = agent.accentColor || lighten(color, 32);
    const soul = lighten(color, 46);
    const bob = Math.sin((frameCount || 0) * 0.095 + pos.seed) > 0 ? 1 : 0;
    const step = Math.sin((frameCount || 0) * 0.18 + pos.seed) > 0 ? 1 : -1;
    const arm = Math.round(Math.sin((frameCount || 0) * 0.16 + pos.seed) * 2);
    ctx.globalAlpha = 0.2;
    fillWorldRect(ctx, camera, x - 10, y + 11, 21, 3, '#000');
    ctx.globalAlpha = 0.18;
    fillWorldRect(ctx, camera, x - 9, y - 18 + bob, 19, 25, color);
    ctx.globalAlpha = 1;
    fillWorldRect(ctx, camera, x - 4, y - 16 + bob, 9, 8, '#f8fafc');
    fillWorldRect(ctx, camera, x - 5, y - 18 + bob, 11, 2, color);
    fillWorldRect(ctx, camera, x - 6, y - 16 + bob, 2, 5, trim);
    fillWorldRect(ctx, camera, x + 5, y - 16 + bob, 2, 5, trim);
    fillWorldPixel(ctx, camera, x - 2, y - 13 + bob, '#0f172a');
    fillWorldPixel(ctx, camera, x + 2, y - 13 + bob, '#0f172a');
    fillWorldPixel(ctx, camera, x, y - 10 + bob, trim);
    fillWorldRect(ctx, camera, x - 5, y - 8 + bob, 11, 15, color);
    fillWorldRect(ctx, camera, x - 6, y - 5 + bob, 13, 2, trim);
    fillWorldRect(ctx, camera, x - 4, y + 5 + bob, 9, 2, soul);
    fillWorldRect(ctx, camera, x - 9, y - 7 + bob + arm, 3, 10, trim);
    fillWorldRect(ctx, camera, x + 7, y - 7 + bob - arm, 3, 10, trim);
    fillWorldRect(ctx, camera, x - 4, y + 7 + bob, 3, 7 + step, '#111827');
    fillWorldRect(ctx, camera, x + 2, y + 7 + bob, 3, 7 - step, '#111827');
    if (scene.tool === 'terminal') {
      fillWorldRect(ctx, camera, x + 7, y - 8 + bob, 8, 6, '#0f172a');
      fillWorldPixel(ctx, camera, x + 9, y - 6 + bob, '#22c55e');
      fillWorldPixel(ctx, camera, x + 11, y - 5 + bob, '#38bdf8');
    } else if (scene.tool === 'book') {
      fillWorldRect(ctx, camera, x - 13, y - 7 + bob, 7, 5, '#60a5fa');
      fillWorldPixel(ctx, camera, x - 10, y - 5 + bob, '#f8fafc');
    } else if (scene.tool === 'satchel') {
      fillWorldRect(ctx, camera, x - 10, y + 1 + bob, 4, 5, '#92400e');
    } else if (scene.tool === 'spark') {
      fillWorldPixel(ctx, camera, x - 10, y - 10 + bob, trim);
      fillWorldPixel(ctx, camera, x + 11, y - 12 + bob, '#fff7ad');
    } else if (scene.tool === 'lens') {
      fillWorldRect(ctx, camera, x + 8, y - 10 + bob, 6, 6, 'rgba(8,12,22,0.86)');
      fillWorldPixel(ctx, camera, x + 10, y - 8 + bob, '#93c5fd');
    } else if (scene.tool === 'scarf') {
      fillWorldRect(ctx, camera, x - 8, y - 4 + bob, 14, 2, trim);
    } else if (scene.tool === 'pack') {
      fillWorldRect(ctx, camera, x + 6, y - 2 + bob, 5, 8, '#7c2d12');
    }
  }
  if (session && session.worldLabelsVisible) {
    label(ctx, camera, session, String(agent.shortName || scene.label || agent.name || 'AGENT').toUpperCase().slice(0, 8), x - 12, y + 19, color, true);
  }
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

function citizenDrawPriority(world, citizen, pos, order) {
  let score = 0;
  if (pos.action) score += 70;
  if (citizen.faction === 'f-pantheon-covenant' || citizen.faction === 'f-code-cantons') score += 18;
  const focus = gameWonderFocus(world);
  if (focus && Math.hypot(pos.x - focus.x, pos.y - focus.y) < 70) score += 18;
  if (['diplomat', 'priestess', 'oracle', 'warrior', 'builder', 'merchant', 'scholar'].includes(citizen.profession)) score += 8;
  score += (hashText(citizen.id || citizen.name || order) % 100) / 100;
  return score;
}

function citizenTooCloseToDrawn(pos, drawnPositions) {
  for (const other of drawnPositions) {
    if (Math.hypot(pos.x - other.x, pos.y - other.y) < CITIZEN_WORLD_GAP) return true;
  }
  return false;
}

export function visibleCitizens(world, camera, frameCount) {
  const citizens = world.citizens || [];
  const candidates = [];
  for (let i = 0; i < citizens.length; i++) {
    const citizen = citizens[i];
    if (!citizen || citizen.alive === false) continue;
    const pos = citizenPoint(world, citizen, i, frameCount);
    if (!pos || !inView(camera, pos.x, pos.y, 20)) continue;
    candidates.push({ citizen, pos, order: i, priority: citizenDrawPriority(world, citizen, pos, i) });
  }
  candidates.sort((a, b) => b.priority - a.priority || hashText(a.citizen.id || a.citizen.name) - hashText(b.citizen.id || b.citizen.name));
  const drawn = [];
  const districtCounts = {};
  const drawnPositions = [];
  for (const item of candidates) {
    const key = item.pos.district && (item.pos.district.id || item.pos.district.name) || 'wild';
    const limit = item.priority >= 85 ? CITIZEN_PER_DISTRICT_LIMIT + 1 : CITIZEN_PER_DISTRICT_LIMIT;
    if ((districtCounts[key] || 0) >= limit) continue;
    if (item.priority < 85 && citizenTooCloseToDrawn(item.pos, drawnPositions)) continue;
    drawn.push(item);
    districtCounts[key] = (districtCounts[key] || 0) + 1;
    drawnPositions.push({ x: item.pos.x, y: item.pos.y });
    if (drawn.length >= CITIZEN_VISUAL_LIMIT) break;
  }
  drawn.sort((a, b) => a.pos.y - b.pos.y);
  return drawn;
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
  const citizens = visibleCitizens(world, camera, frameCount);
  for (let i = 0; i < citizens.length; i++) {
    drawCitizenSprite(ctx, camera, citizens[i].citizen, citizens[i].pos, i, frameCount);
  }
  for (const threat of world.threats || []) drawThreat(ctx, camera, threat, frameCount);

  const crabs = visibleCrabAgents(world)
    .map((crab) => ({ crab, pos: crabPoint(crab, frameCount) }))
    .filter((item) => inView(camera, item.pos.x, item.pos.y, 20))
    .sort((a, b) => a.pos.y - b.pos.y);
  for (const item of crabs) drawCrab(ctx, camera, world, item.crab, item.pos, session, frameCount);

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
  for (const crab of visibleCrabAgents(world)) {
    const pos = crabPoint(crab, frameCount);
    if (Math.hypot(worldX - pos.x, worldY - pos.y) < 9) {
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
