import { parseWorldSnapshot } from './parse.js';

const WORLD_STATE_URL = 'experiments/world-state.json';
const OFFLINE_SAVE_KEY = 'openclaw-garden-world';

let currentSnapshot = parseWorldSnapshot({}, { shared: false });

function cacheBustedUrl(url, now) {
  const stamp = String(now());
  return url.includes('?') ? url + '&t=' + stamp : url + '?t=' + stamp;
}

function readOfflineSave(storage) {
  if (!storage || typeof storage.getItem !== 'function') return null;
  try {
    const raw = storage.getItem(OFFLINE_SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed !== null && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function offlineRaw(storage) {
  const saved = readOfflineSave(storage);
  if (!saved) return {};
  return {
    plants: saved.plants,
    structures: saved.structures,
    structuresBuilt: saved.structuresBuilt,
    history: saved.history,
    milestones: saved.milestones,
    agentMarks: saved.agentMarks,
    wishes: saved.wishes,
    citizens: saved.citizens,
    factions: saved.factions,
    mascots: saved.mascots,
    threats: saved.threats,
    events: saved.events,
  };
}

function defaultStorage() {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

/**
 * Fetch `experiments/world-state.json` with a cache-busting query.
 * On success, parse and freeze. On failure, parse the offline fallback.
 *
 * @param {{ fetchImpl?: typeof fetch, url?: string, now?: () => number, storage?: Storage }} [options]
 * @returns {Promise<{ snapshot: import('../types.js').WorldSnapshot, offline: boolean }>}
 */
export async function loadWorldSnapshot(options = {}) {
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const url = options.url ?? WORLD_STATE_URL;
  const now = options.now ?? Date.now;
  const storage = options.storage ?? defaultStorage();

  try {
    if (typeof fetchImpl !== 'function') throw new Error('fetch unavailable');
    const response = await fetchImpl(cacheBustedUrl(url, now));
    if (!response || !response.ok) throw new Error('world fetch failed');
    const raw = await response.json();
    currentSnapshot = parseWorldSnapshot(raw, { shared: true });
    return { snapshot: currentSnapshot, offline: false };
  } catch {
    currentSnapshot = parseWorldSnapshot(offlineRaw(storage), { shared: false });
    return { snapshot: currentSnapshot, offline: true };
  }
}

/**
 * Last successfully parsed snapshot, or the offline snapshot.
 *
 * @returns {import('../types.js').WorldSnapshot}
 */
export function getWorldSnapshot() {
  return currentSnapshot;
}
