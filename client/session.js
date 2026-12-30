const SAVE_KEY = 'openclaw-garden-local';

function memoryStorage() {
  const data = new Map();
  return {
    getItem(key) {
      return data.has(key) ? data.get(key) : null;
    },
    setItem(key, value) {
      data.set(key, String(value));
    },
  };
}

function defaultStorage() {
  try {
    if (globalThis.localStorage) return globalThis.localStorage;
  } catch {
    // Private mode and some Node hosts throw on localStorage access.
  }
  return memoryStorage();
}

function readPrefs(storage) {
  const fallback = {
    localVisits: 0,
    totalTimeSpent: 0,
    camX: null,
    camY: null,
    musicMuted: true,
  };
  try {
    const raw = storage.getItem(SAVE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (parsed === null || typeof parsed !== 'object') return fallback;
    return {
      localVisits: Number.isFinite(parsed.localVisits) ? parsed.localVisits : 0,
      totalTimeSpent: Number.isFinite(parsed.totalTimeSpent) ? parsed.totalTimeSpent : 0,
      camX: parsed.camX ?? null,
      camY: parsed.camY ?? null,
      musicMuted: typeof parsed.musicMuted === 'boolean' ? parsed.musicMuted : true,
    };
  } catch {
    return fallback;
  }
}

function searchFlags(search) {
  const params = new URLSearchParams(typeof search === 'string' ? search : '');
  const demo = params.get('demo') === '1';
  return { demo, tour: demo && params.get('tour') === '1' };
}

function reducedMotionFrom(matchMedia) {
  if (typeof matchMedia !== 'function') return false;
  try {
    return Boolean(matchMedia('(prefers-reduced-motion: reduce)')?.matches);
  } catch {
    return false;
  }
}

function asPace(value) {
  return value === 2 || value === 3 ? value : 1;
}

function copyState(state) {
  return { ...state };
}

/**
 * @param {{ storage?: Storage, search?: string, matchMedia?: typeof window.matchMedia }} [options]
 * @returns {{
 *   getState: () => import('./types.js').SessionState,
 *   update: (patch: Partial<import('./types.js').SessionState> & { camX?: number|null, camY?: number|null }) => import('./types.js').SessionState,
 *   savePrefs: () => void,
 *   loadPrefs: () => import('./types.js').SessionState
 * }}
 */
export function createSessionStore(options = {}) {
  const storage = options.storage ?? defaultStorage();
  const search = options.search ?? globalThis.location?.search ?? '';
  const matchMedia = options.matchMedia ?? globalThis.matchMedia;
  const flags = searchFlags(search);
  const prefs = readPrefs(storage);
  prefs.localVisits = (prefs.localVisits || 0) + 1;

  const state = {
    localVisits: prefs.localVisits,
    totalTimeSpent: prefs.totalTimeSpent,
    musicMuted: prefs.musicMuted !== false,
    worldLabelsVisible: false,
    reducedMotion: reducedMotionFrom(matchMedia),
    pace: 1,
    demo: flags.demo,
    tour: flags.tour,
    sharedWorldLoaded: false,
    worldReady: false,
    offline: false,
  };

  function getState() {
    return copyState(state);
  }

  function update(patch) {
    if (patch == null || typeof patch !== 'object') return getState();
    if (typeof patch.localVisits === 'number') state.localVisits = patch.localVisits;
    if (typeof patch.totalTimeSpent === 'number') state.totalTimeSpent = patch.totalTimeSpent;
    if (typeof patch.musicMuted === 'boolean') state.musicMuted = patch.musicMuted;
    if (typeof patch.worldLabelsVisible === 'boolean') state.worldLabelsVisible = patch.worldLabelsVisible;
    if (typeof patch.reducedMotion === 'boolean') state.reducedMotion = patch.reducedMotion;
    if (patch.pace === 1 || patch.pace === 2 || patch.pace === 3) state.pace = asPace(patch.pace);
    if (typeof patch.demo === 'boolean') state.demo = patch.demo;
    if (typeof patch.tour === 'boolean') state.tour = patch.tour;
    if (typeof patch.sharedWorldLoaded === 'boolean') state.sharedWorldLoaded = patch.sharedWorldLoaded;
    if (typeof patch.worldReady === 'boolean') state.worldReady = patch.worldReady;
    if (typeof patch.offline === 'boolean') state.offline = patch.offline;
    if ('camX' in patch) prefs.camX = patch.camX ?? null;
    if ('camY' in patch) prefs.camY = patch.camY ?? null;
    return getState();
  }

  function savePrefs() {
    try {
      storage.setItem(SAVE_KEY, JSON.stringify({
        localVisits: state.localVisits,
        totalTimeSpent: state.totalTimeSpent,
        camX: prefs.camX,
        camY: prefs.camY,
        musicMuted: state.musicMuted !== false,
      }));
    } catch {
      // Storage can be unavailable. Session state still lives in this store.
    }
  }

  function loadPrefs() {
    const next = readPrefs(storage);
    prefs.camX = next.camX;
    prefs.camY = next.camY;
    state.localVisits = next.localVisits;
    state.totalTimeSpent = next.totalTimeSpent;
    state.musicMuted = next.musicMuted !== false;
    return getState();
  }

  return { getState, update, savePrefs, loadPrefs };
}
