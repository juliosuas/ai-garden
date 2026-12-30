import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseHistoryEntry, parseWorldSnapshot } from '../../client/world/parse.js';
import { loadWorldSnapshot, getWorldSnapshot } from '../../client/world/load.js';
import { createSessionStore } from '../../client/session.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const worldPath = path.join(root, 'experiments/world-state.json');
const worldBytes = fs.readFileSync(worldPath);
const world = JSON.parse(worldBytes.toString('utf8'));

function memoryStorage(seed = {}) {
  const data = new Map(Object.entries(seed));
  return {
    getItem(key) {
      return data.has(key) ? data.get(key) : null;
    },
    setItem(key, value) {
      data.set(key, String(value));
    },
  };
}

test('parseHistoryEntry always yields a string headline', () => {
  assert.equal(typeof parseHistoryEntry(null).headline, 'string');
  assert.equal(parseHistoryEntry({}).headline, '');
  assert.equal(parseHistoryEntry({ headline: '  Dawn council  ' }).headline, 'Dawn council');
  assert.equal(
    parseHistoryEntry({ events: [{ headline: 'Orchard rests.' }] }).headline,
    'Orchard rests.',
  );
  assert.equal(parseHistoryEntry({ text: 'Older note' }).headline, 'Older note');
  assert.equal(parseHistoryEntry({ headline: { nested: true }, text: 'Fallback text' }).headline, 'Fallback text');
});

test('parseWorldSnapshot freezes the real daemon world and keeps day 221', () => {
  const snapshot = parseWorldSnapshot(world, { shared: true });
  assert.equal(snapshot.frozen, true);
  assert.equal(Object.isFrozen(snapshot), true);
  assert.equal(snapshot.shared, true);
  assert.equal(snapshot.day, 221);
  assert.equal(snapshot.history.length, world.history.length);
  assert.equal(snapshot.plants.length, world.plants.length);
  assert.equal(snapshot.citizens.length, world.citizens.length);
  for (const entry of snapshot.history) {
    assert.equal(typeof entry.headline, 'string');
    assert.notEqual(entry.headline, undefined);
  }
  assert.throws(() => {
    snapshot.day = 1;
  });
  assert.equal(fs.readFileSync(worldPath).equals(worldBytes), true);
});

test('parseWorldSnapshot fills missing arrays and defaults day to 1', () => {
  const snapshot = parseWorldSnapshot({});
  assert.equal(snapshot.day, 1);
  assert.deepEqual(snapshot.history, []);
  assert.deepEqual(snapshot.plants, []);
  assert.equal(snapshot.shared, false);
  assert.equal(snapshot.civilizationView, null);
  assert.equal(snapshot.economy.resources.food, 0);
});

test('loadWorldSnapshot parses a successful fetch', async () => {
  const result = await loadWorldSnapshot({
    fetchImpl: async (url) => {
      assert.match(String(url), /experiments\/world-state\.json\?t=/);
      return {
        ok: true,
        json: async () => world,
      };
    },
    now: () => 42,
    storage: memoryStorage(),
  });
  assert.equal(result.offline, false);
  assert.equal(result.snapshot.shared, true);
  assert.equal(result.snapshot.day, 221);
  assert.equal(getWorldSnapshot(), result.snapshot);
});

test('loadWorldSnapshot returns the offline snapshot when fetch fails', async () => {
  const storage = memoryStorage({
    'openclaw-garden-world': JSON.stringify({
      plants: [{ id: 'p1' }],
      history: [{ day: 3, text: 'Local note' }],
    }),
  });
  const result = await loadWorldSnapshot({
    fetchImpl: async () => {
      throw new Error('offline');
    },
    storage,
  });
  assert.equal(result.offline, true);
  assert.equal(result.snapshot.shared, false);
  assert.equal(result.snapshot.day, 1);
  assert.equal(result.snapshot.plants.length, 1);
  assert.equal(result.snapshot.history[0].headline, 'Local note');
  assert.equal(getWorldSnapshot().shared, false);
});

test('createSessionStore owns SessionState and increments visits once', () => {
  const storage = memoryStorage({
    'openclaw-garden-local': JSON.stringify({
      localVisits: 4,
      totalTimeSpent: 12,
      camX: 10,
      camY: 20,
      musicMuted: true,
    }),
  });
  const store = createSessionStore({
    storage,
    search: '?demo=1&tour=1',
    matchMedia: () => ({ matches: true }),
  });
  const first = store.getState();
  assert.equal(first.localVisits, 5);
  assert.equal(first.musicMuted, true);
  assert.equal(first.worldLabelsVisible, false);
  assert.equal(first.reducedMotion, true);
  assert.equal(first.pace, 1);
  assert.equal(first.demo, true);
  assert.equal(first.tour, true);
  first.localVisits = 99;
  assert.equal(store.getState().localVisits, 5);
  store.update({ musicMuted: false, pace: 2, worldReady: true, sharedWorldLoaded: true });
  store.savePrefs();
  const saved = JSON.parse(storage.getItem('openclaw-garden-local'));
  assert.equal(saved.musicMuted, false);
  assert.equal(saved.localVisits, 5);
  assert.equal(saved.camX, 10);
  assert.equal(store.getState().pace, 2);
});
