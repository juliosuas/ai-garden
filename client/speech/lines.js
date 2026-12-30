/**
 * Speech wrappers. Each spoken inhabitant line comes from witness perception.
 * Missing perception returns STORES NEED A RECOUNT.
 */

const MISSING = 'STORES NEED A RECOUNT';

const LANDMARK_LINES = Object.freeze({
  road: ['KEEP TO THE MARKED PATH', 'COUNT THE CROSSING'],
  shrine: ['A SIGN NEEDS INTERPRETATION', 'LEAVE AN OFFERING OF ATTENTION'],
  farm: ['SAVE SEED FOR TOMORROW', 'COUNT THE ROWS'],
  well: ['MEASURE THE WATER', 'LEAVE ENOUGH FOR TOMORROW'],
  default: ['LOOK BEFORE NAMING', 'COUNT WHAT STANDS HERE']
});

function perceptionReady(perception) {
  return perception && typeof perception === 'object';
}

function hashText(value) {
  let h = 2166136261;
  const text = String(value);
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pick(list, salt) {
  if (!list || !list.length) return '';
  return list[Math.abs(Math.floor(salt)) % list.length];
}

function featuredCast(world) {
  const raw = world && world.featuredAgents;
  if (Array.isArray(raw)) return raw;
  if (raw && Array.isArray(raw.agents)) return raw.agents;
  if (raw && Array.isArray(raw.cast)) return raw.cast;
  return [];
}

function pointVisible(camera, x, y, margin) {
  if (!camera) return true;
  const scale = camera.scale || 1;
  const viewW = (camera.screenW || 0) / scale;
  const viewH = (camera.screenH || 0) / scale;
  const pad = margin || 20;
  return x >= camera.x - pad && x <= camera.x + viewW + pad &&
    y >= camera.y - pad && y <= camera.y + viewH + pad;
}

function wonderFocus(world) {
  const focus = world && world.gameWonderAgent && world.gameWonderAgent.focusMoment;
  if (!focus || !Number.isFinite(Number(focus.x)) || !Number.isFinite(Number(focus.y))) return null;
  return {
    x: Number(focus.x),
    y: Number(focus.y),
    label: String(focus.label || 'scene'),
    title: String(focus.title || '')
  };
}

/**
 * @param {object} world
 * @param {{ id?: string }} agent
 * @param {number} salt
 * @param {object} perception
 */
export function featuredAgentDialogueLine(world, agent, salt, perception) {
  if (!perceptionReady(perception) || typeof perception.residentLine !== 'function') return MISSING;
  return perception.residentLine(world, agent && agent.id, salt);
}

/**
 * @param {object} world
 * @param {{ name?: string }} mascot
 * @param {number} salt
 * @param {object} perception
 */
export function mascotDialogueLine(world, mascot, salt, perception) {
  if (!perceptionReady(perception) || typeof perception.mascotLine !== 'function') return MISSING;
  return perception.mascotLine(world, mascot && mascot.name, salt);
}

/**
 * @param {object} world
 * @param {{ profession?: string }} citizen
 * @param {number} salt
 * @param {object} perception
 */
export function citizenDialogueLine(world, citizen, salt, perception) {
  if (!perceptionReady(perception) || typeof perception.citizenLine !== 'function') return MISSING;
  return perception.citizenLine(world, citizen && citizen.profession, salt);
}

/**
 * @param {object} world
 * @param {{ id?: string }} crab
 * @param {number} salt
 * @param {object} perception
 */
export function crabDialogueLine(world, crab, salt, perception) {
  if (!perceptionReady(perception) || typeof perception.crabLine !== 'function') return MISSING;
  return perception.crabLine(world, crab && crab.id, salt);
}

/**
 * @param {object} world
 * @param {number} salt
 * @param {object} perception
 */
export function civicPulseText(world, salt, perception) {
  if (!perceptionReady(perception) || typeof perception.civicLine !== 'function') return MISSING;
  return perception.civicLine(world, salt);
}

/**
 * @param {object} world
 * @param {object} event
 * @param {number} fallbackIdx
 */
export function civicPulseAnchor(world, event, fallbackIdx) {
  const view = world && world.civilizationView;
  const districts = view && Array.isArray(view.districts) ? view.districts : [];
  if (!districts.length) return { x: 80, y: 60, scale: 12, color: '#93c5fd' };
  const regionId = String((event && (event.region || event.regionId)) || '').toLowerCase();
  const regionName = String((event && (event.regionName || event.region)) || '').toLowerCase();
  const direct = districts.find((district) => {
    const dRegionId = String(district.regionId || '').toLowerCase();
    const dRegionName = String(district.region || district.name || '').toLowerCase();
    return (regionId && dRegionId === regionId) ||
      (regionName && (dRegionName === regionName || dRegionName.includes(regionName) || regionName.includes(dRegionName)));
  });
  if (direct) return direct;
  const seed = hashText((event && event.id) || fallbackIdx);
  return districts[seed % districts.length];
}

/**
 * @param {object} world
 * @param {object} camera
 * @param {number} frameCount
 * @param {object} perception
 */
export function civicPulseDialogueSources(world, camera, frameCount, perception) {
  const events = []
    .concat(((world && world.landscapeEvents) || []).slice(-2))
    .concat(((world && world.convivenciaEvents) || []).slice(-2));
  const sources = [];
  for (let i = 0; i < events.length; i += 1) {
    const event = events[i] || {};
    const anchor = civicPulseAnchor(world, event, i);
    if (!anchor) continue;
    const x = anchor.x + ((hashText(event.id || i) % 17) - 8);
    const y = anchor.y - (anchor.scale || 12) - 12 - (i % 2) * 7;
    if (!pointVisible(camera, x, y, 32)) continue;
    sources.push({
      id: 'civic-' + (event.id || i),
      x,
      y,
      color: anchor.color || '#93c5fd',
      text: civicPulseText(world, Math.floor(frameCount / 180) + i, perception)
    });
    if (sources.length >= 2) break;
  }
  return sources;
}

/**
 * Quiet mode still computes sources. The speech layer decides whether to show them.
 *
 * @param {{ world: object, camera: object, frameCount: number, perception: object, actors: object }} args
 */
export function ambientDialogueSources(args) {
  const world = args && args.world;
  const camera = args && args.camera;
  const frameCount = (args && args.frameCount) || 0;
  const perception = args && args.perception;
  const actors = (args && args.actors) || {};
  const sources = [];

  for (const mark of actors.landmarks || []) {
    if (!pointVisible(camera, mark.x, mark.y, 24)) continue;
    const lines = LANDMARK_LINES[mark.type] || LANDMARK_LINES.default;
    sources.push({
      id: 'landmark-' + mark.id,
      x: mark.x,
      y: mark.y - 12,
      color: mark.color,
      text: pick(lines, frameCount / 180 + mark.x + mark.y)
    });
  }

  const mascots = actors.mascots || [];
  for (let i = 0; i < mascots.length; i += 1) {
    const m = mascots[i];
    const x = m.x + 6;
    const y = m.y - 8;
    if (!pointVisible(camera, x, y, 28)) continue;
    sources.push({
      id: 'mascot-' + m.name,
      x,
      y,
      color: m.color,
      text: mascotDialogueLine(world, m, Math.floor(frameCount / 180) + i, perception)
    });
  }

  const featured = actors.featured || featuredCast(world).map((agent, idx) => ({
    id: agent.id,
    name: agent.name,
    x: Number(agent.x) || 0,
    y: Number(agent.y) || 0,
    color: agent.color,
    agent,
    idx
  }));
  for (let i = 0; i < featured.length; i += 1) {
    const row = featured[i];
    const agent = row.agent || row;
    if (!pointVisible(camera, row.x, row.y, 36)) continue;
    sources.push({
      id: 'featured-' + (agent.id || agent.name || i),
      x: row.x,
      y: row.y - 12,
      color: row.color || agent.color || '#f8fafc',
      text: featuredAgentDialogueLine(world, agent, Math.floor(frameCount / 180 + i * 29), perception)
    });
  }

  for (const crab of actors.crabs || []) {
    if (!pointVisible(camera, crab.x, crab.y, 28)) continue;
    sources.push({
      id: crab.id,
      x: crab.x,
      y: crab.y - 6,
      color: crab.color || '#fb923c',
      text: crabDialogueLine(world, crab, Math.floor(frameCount / 120 + crab.x + crab.y), perception)
    });
  }

  sources.push.apply(sources, civicPulseDialogueSources(world, camera, frameCount, perception));

  const citizens = (actors.citizens || (world && world.citizens) || []).filter((c) => c && c.alive !== false);
  let spoken = 0;
  for (let i = 0; i < citizens.length && spoken < 2; i += 1) {
    const citizen = citizens[i];
    const x = Number(citizen.x);
    const y = Number(citizen.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    if (!pointVisible(camera, x, y, 20)) continue;
    sources.push({
      id: citizen.id || ('citizen-' + i),
      x,
      y: y - 6,
      color: citizen.color || '#e2e8f0',
      text: citizenDialogueLine(world, citizen, Math.floor(frameCount / 150 + i * 17), perception)
    });
    spoken += 1;
  }
  return sources;
}

let featuredFocusIndex = -1;

/**
 * @param {{ world: object, camera: object, speech: object, frameCount: number, perception: object }} args
 * @returns {{ name: string }|null}
 */
export function focusNextFeaturedAgent(args) {
  const world = args.world;
  const cast = featuredCast(world);
  if (!cast.length) return null;
  featuredFocusIndex = (featuredFocusIndex + 1) % cast.length;
  const agent = cast[featuredFocusIndex];
  const x = Number(agent.x);
  const y = Number(agent.y);
  if (args.camera && typeof args.camera.navigateTo === 'function' && Number.isFinite(x) && Number.isFinite(y)) {
    args.camera.navigateTo(x, y);
  }
  if (args.speech && typeof args.speech.addSpeechBubble === 'function') {
    args.speech.addSpeechBubble(
      Number.isFinite(x) ? x : 0,
      (Number.isFinite(y) ? y : 0) - 14,
      featuredAgentDialogueLine(world, agent, (args.frameCount || 0) + featuredFocusIndex, args.perception),
      agent.color || '#f8fafc',
      { speakerId: 'featured-focus-' + (agent.id || agent.name), life: 150, force: true, maxChars: 16 }
    );
  }
  return { name: agent.name || 'agent' };
}

/**
 * Camera cue only. Does not add inhabitant speech.
 *
 * @param {{ world: object, camera: object, setCue: (text: string) => void }} args
 * @returns {boolean}
 */
export function focusGameWonderMoment(args) {
  const focus = wonderFocus(args.world);
  if (!focus) return false;
  if (args.camera && typeof args.camera.navigateTo === 'function') {
    args.camera.navigateTo(focus.x, focus.y);
  }
  const title = focus.title.replace(/\s+/g, ' ').trim();
  const cue = ('Watch · ' + (focus.label || 'scene') + (title ? ' — ' + title : '')).slice(0, 160);
  if (typeof args.setCue === 'function') args.setCue(cue);
  return true;
}
