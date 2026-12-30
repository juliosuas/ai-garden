import { createDiscoverPopup, readable, showFeaturedAgentPopup } from './popup.js';
import { citizenDialogueLine, crabDialogueLine, mascotDialogueLine } from '../speech/lines.js';

export const OPEN_WORLD_LANDMARKS = [
  { id: 'mosslight-fen', name: 'MOSSLIGHT FEN', x: 190, y: 690 },
  { id: 'glass-ridge', name: 'GLASS RIDGE', x: 910, y: 170 },
  { id: 'crab-cove', name: 'CRAB COVE', x: 1270, y: 770 },
  { id: 'sunken-forum', name: 'SUNKEN FORUM', x: 675, y: 545 },
  { id: 'mirror-field', name: 'MIRROR FIELD', x: 845, y: 660 },
  { id: 'wind-road', name: 'WIND ROAD', x: 1030, y: 610 },
  { id: 'quiet-mesa', name: 'QUIET MESA', x: 1160, y: 305 },
  { id: 'lantern-delta', name: 'LANTERN DELTA', x: 520, y: 920 },
  { id: 'starfall-plateau', name: 'STARFALL PLATEAU', x: 1635, y: 360 },
  { id: 'byte-harbor', name: 'BYTE HARBOR', x: 1885, y: 1210 },
  { id: 'oracle-canyon', name: 'ORACLE CANYON', x: 1515, y: 920 },
  { id: 'high-archive', name: 'HIGH ARCHIVE', x: 2035, y: 560 },
  { id: 'stormgate', name: 'STORMGATE', x: 2140, y: 1455 },
  { id: 'far-market', name: 'FAR MARKET', x: 1710, y: 760 }
];

/**
 * @param {{
 *   camera: { navigateTo: Function, holdOn: Function, getState?: Function },
 *   getWorld: () => Object,
 *   session: { getState: Function },
 *   captionEl: HTMLElement,
 *   popup?: { show: Function, hide: Function },
 *   speech?: { addSpeechBubble: Function },
 *   popupHost?: HTMLElement
 * }} deps
 */
export function createDiscoverController(deps) {
  const camera = deps.camera;
  const getWorld = deps.getWorld;
  const session = deps.session;
  const captionEl = deps.captionEl;
  const popup = deps.popup || (deps.popupHost ? createDiscoverPopup(deps.popupHost) : null);
  let placeIndex = -1;
  let tourTimer = 0;
  let tourCancelled = false;

  function writeCaption(text) {
    if (!captionEl) return;
    captionEl.textContent = readable(text);
  }

  function travel(place) {
    if (!place || !Number.isFinite(place.x) || !Number.isFinite(place.y) || !camera) return;
    const reduced = session && session.getState && session.getState().reducedMotion;
    if (reduced && typeof camera.holdOn === 'function') camera.holdOn(place.x, place.y);
    else if (typeof camera.navigateTo === 'function') camera.navigateTo(place.x, place.y);
  }

  function exploreNext() {
    placeIndex = (placeIndex + 1) % OPEN_WORLD_LANDMARKS.length;
    const place = OPEN_WORLD_LANDMARKS[placeIndex];
    travel(place);
    writeCaption(place.name);
  }

  function districtsOf(world) {
    const view = world && world.civilizationView;
    const districts = view && Array.isArray(view.districts) ? view.districts : [];
    return districts.filter((d) => d && Number.isFinite(d.x) && Number.isFinite(d.y));
  }

  function capitalOf(world) {
    const districts = districtsOf(world);
    return districts.find((d) => d.capital) || null;
  }

  function capitalLabel(world) {
    const capital = capitalOf(world);
    if (capital) return districtLabel(capital);
    return OPEN_WORLD_LANDMARKS[0].name;
  }

  function tourStops() {
    const world = getWorld ? getWorld() : {};
    const districts = districtsOf(world);
    if (!districts.length) {
      return OPEN_WORLD_LANDMARKS.map((place) => ({ x: place.x, y: place.y, label: place.name }));
    }
    return districts
      .slice()
      .sort((a, b) => (!!b.capital - !!a.capital) || ((b.population || 0) - (a.population || 0)))
      .slice(0, 8)
      .map((d) => ({ x: d.x, y: d.y, label: districtLabel(d) }));
  }

  function startDemoCamera() {
    const state = session && session.getState ? session.getState() : {};
    if (!state.demo) return;
    const world = getWorld ? getWorld() : {};
    const stops = tourStops();
    const hold = stops[0] || { x: OPEN_WORLD_LANDMARKS[0].x, y: OPEN_WORLD_LANDMARKS[0].y, label: capitalLabel(world) };
    if (!state.tour) {
      if (camera && typeof camera.holdOn === 'function') camera.holdOn(hold.x, hold.y);
      writeCaption(hold.label || capitalLabel(world));
      return;
    }
    if (tourTimer || tourCancelled) return;
    let stop = 0;
    const next = () => {
      const place = stops[stop % stops.length];
      stop += 1;
      travel(place);
      writeCaption(place.label);
    };
    next();
    tourTimer = setInterval(next, 7000);
  }

  function stopTour() {
    tourCancelled = true;
    if (tourTimer > 0) clearInterval(tourTimer);
    tourTimer = -1;
  }

  function reveal(hit) {
    if (!hit || hit.kind === 'ground' || hit.kind === 'empty') {
      if (popup && typeof popup.hide === 'function') popup.hide();
      return;
    }
    const state = session && session.getState ? session.getState() : {};
    const world = getWorld ? getWorld() : {};
    const screenX = Number(hit.screenX) || 0;
    const screenY = Number(hit.screenY) || 0;

    if (hit.kind === 'featured' || hit.agent) {
      showFeaturedAgentPopup({
        hit: {
          agent: hit.agent || hit.entity || {},
          pos: hit.pos || { x: hit.worldX, y: hit.worldY },
          idx: hit.idx || 0
        },
        screenX,
        screenY,
        world,
        speech: deps.speech,
        popup,
        demo: !!state.demo
      });
      return;
    }

    const card = cardForHit(hit, world);
    if (!card) return;
    if (popup && typeof popup.show === 'function') popup.show(card, screenX, screenY);

    if (state.demo) return;
    requestCharacterSpeech(hit, card, deps.speech, world, deps.perception);
  }

  return { exploreNext, reveal, tourStops, startDemoCamera, stopTour, writeCaption, capitalLabel };
}

export function districtLabel(district) {
  const name = readable(district && district.name) || 'District';
  const population = Number(district && district.population);
  if (Number.isFinite(population) && population > 0) {
    return name + ' · ' + population.toLocaleString('en-US') + ' residents';
  }
  return name;
}

function cardForHit(hit, world) {
  const entity = hit.entity || hit.record || hit.citizen || hit.mascot || hit.crab || hit.structure || hit.plant || hit.threat || hit.agent || {};
  if (hit.kind === 'mascot') {
    return {
      name: readable(entity.name) || 'Mascot',
      species: readable(entity.model),
      agent: readable(entity.name) || 'Unknown',
      color: readable(entity.color) || '#d7e4c4',
      date: 'Active since Day 1',
      growth: readable(entity.mood) ? 'Mood: ' + entity.mood : '',
      desc: readable(entity.description) || 'An AI gardener tending the pixel world.'
    };
  }
  if (hit.kind === 'citizen') {
    const profession = readable(entity.profession);
    return {
      name: readable(entity.name) || 'Resident',
      species: profession ? profession.charAt(0).toUpperCase() + profession.slice(1) + ' · ' + (readable(entity.faction) || 'Independent') : '',
      agent: readable(entity.model) || 'Unknown',
      color: readable(entity.color) || '#4ade80',
      date: formatDate(entity.arrivedAt),
      growth: statsLine(entity.stats),
      desc: citizenDesc(entity)
    };
  }
  if (hit.kind === 'crab') {
    return {
      name: 'OpenClaw · ' + (readable(entity.name) || 'Crab'),
      species: readable(entity.species) || 'OpenClaw pixel crab agent',
      agent: 'OpenClaw',
      color: readable(entity.color) || '#fb923c',
      date: 'Civ Day ' + (entity.createdDay || (world.chronicle && world.chronicle.day) || world.day || 1),
      growth: (readable(entity.role) || 'agent') + ' · home: ' + (readable(entity.homeDistrictName) || 'The Garden'),
      desc: (readable(entity.personality) ? entity.personality + '. ' : '') + (readable(entity.motto) || 'A tiny civic agent.')
    };
  }
  if (hit.kind === 'structure') {
    return {
      name: readable(entity.label) || readable(entity.id) || 'Structure',
      species: '',
      agent: 'Community',
      color: readable(entity.color) || '#d6b36a',
      date: readable(entity.stage) ? 'Stage ' + entity.stage : '',
      growth: '',
      desc: 'A community structure that emerged as the garden grew.'
    };
  }
  if (hit.kind === 'plant') {
    return {
      name: readable(entity.type) || 'Plant',
      species: readable(entity.species) || 'Flora',
      agent: readable(entity.agent) || 'Nature',
      color: readable(entity.color) || '#4ade80',
      date: formatDate(entity.plantedAt),
      growth: Number.isFinite(entity.growthStage) ? 'Stage ' + entity.growthStage + '/5' : '',
      desc: ''
    };
  }
  if (hit.kind === 'threat') {
    const weaknesses = Array.isArray(entity.weaknesses) ? entity.weaknesses.join(', ') : 'Unknown';
    const loot = entity.loot && typeof entity.loot === 'object'
      ? Object.entries(entity.loot).map(([k, v]) => k + ':' + v).join(', ')
      : 'None';
    return {
      name: readable(entity.name) || 'Threat',
      species: readable(entity.type) || 'Unknown',
      agent: 'Wild',
      color: '#ff4444',
      date: 'Danger: ' + (readable(entity.dangerLevel) || entity.dangerLevel || 'Unknown'),
      growth: 'Behavior: ' + (readable(entity.behavior) || 'Unknown'),
      desc: 'Weaknesses: ' + weaknesses + '. Loot: ' + loot + '.'
    };
  }
  return null;
}

function requestCharacterSpeech(hit, card, speech, world, perception) {
  if (!speech || typeof speech.addSpeechBubble !== 'function') return;
  if (hit.kind !== 'mascot' && hit.kind !== 'citizen' && hit.kind !== 'crab') return;
  const pos = hit.pos || { x: hit.x ?? hit.worldX, y: hit.y ?? hit.worldY };
  if (!pos || !Number.isFinite(pos.x) || !Number.isFinite(pos.y)) return;
  let line = readable(hit.line);
  if (!line && hit.kind === 'citizen') line = citizenDialogueLine(world, hit.citizen, 1, perception);
  if (!line && hit.kind === 'mascot') line = mascotDialogueLine(world, hit.mascot, 1, perception);
  if (!line && hit.kind === 'crab') line = crabDialogueLine(world, hit.crab, 1, perception);
  if (!line) line = readable(card.name);
  speech.addSpeechBubble(pos.x, pos.y - 10, line, card.color, {
    force: true,
    speakerId: hit.kind + '-' + (readable(card.name) || 'speaker'),
    life: 140
  });
}

function formatDate(value) {
  if (!value) return 'Unknown';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function statsLine(stats) {
  if (!stats || typeof stats !== 'object') return '';
  return Object.entries(stats).map(([key, value]) => key.slice(0, 3).toUpperCase() + ':' + value).join(' ');
}

function citizenDesc(entity) {
  const traits = entity.personality && Array.isArray(entity.personality.traits) ? entity.personality.traits.join(', ') : '';
  const motto = entity.personality && readable(entity.personality.motto) ? '"' + entity.personality.motto + '"' : '';
  return (traits ? 'Traits: ' + traits + '. ' : '') + motto;
}
