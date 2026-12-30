import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseWorldSnapshot } from '../../client/world/parse.js';
import {
  formatHistoryHeadline,
  formatHistoryEntry,
  latestTraceHeadlines,
  councilReserveRow,
  constructionRow,
  timberHarvestRow,
  foodGatheringRow,
  foodNeedsRow,
  countedHistoryRows,
} from '../../client/world/history.js';
import { formatHistoryEntry as formatFromClientHistory } from '../../client/history.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const world = JSON.parse(fs.readFileSync(path.join(root, 'experiments/world-state.json'), 'utf8'));
const snapshot = parseWorldSnapshot(world, { shared: true });

function olderTextRow() {
  const row = world.history.find((entry) => typeof entry.text === 'string' && typeof entry.headline !== 'string');
  assert.ok(row, 'world-state.json has an older text row');
  return row;
}

function daemonHeadlineRow() {
  const row = [...world.history].reverse().find((entry) => typeof entry.headline === 'string' && typeof entry.text !== 'string');
  assert.ok(row, 'world-state.json has a daemon headline row');
  return row;
}

function assertReadable(line) {
  assert.equal(typeof line, 'string');
  assert.ok(line.trim().length > 0);
  assert.notEqual(line, 'undefined');
  assert.equal(/\bundefined\b/.test(line), false);
}

test('daemon history rows format from headline', () => {
  const row = daemonHeadlineRow();
  const line = formatHistoryHeadline(row);
  assert.equal(line, row.headline);
  assert.equal(formatHistoryEntry(row), row.headline);
  assert.equal(formatFromClientHistory(row), row.headline);
  assertReadable(line);
});

test('older history rows format from text', () => {
  const row = olderTextRow();
  const line = formatHistoryHeadline(row);
  assert.equal(line, row.text);
  assertReadable(line);
});

test('object headline still formats to a readable string', () => {
  const daemon = daemonHeadlineRow();
  const withText = formatHistoryHeadline({
    day: daemon.day,
    headline: { nested: true },
    text: olderTextRow().text,
  });
  assert.equal(withText, olderTextRow().text);
  assertReadable(withText);

  const withoutText = formatHistoryHeadline({
    day: daemon.day,
    headline: { nested: true },
  });
  assert.equal(withoutText, 'Day ' + daemon.day);
  assertReadable(withoutText);
});

test('formatter never returns the word undefined for missing fields', () => {
  assertReadable(formatHistoryHeadline({}));
  assertReadable(formatHistoryHeadline({ headline: undefined, text: undefined }));
  assertReadable(formatHistoryHeadline(null));
  for (const entry of snapshot.history) {
    const line = formatHistoryHeadline(entry);
    assert.equal(typeof line, 'string');
    assert.notEqual(line, 'undefined');
  }
});

test('counted row helpers read the real world history', () => {
  const orchard = foodGatheringRow(snapshot.history);
  const rations = foodNeedsRow(snapshot.history);
  const woodland = timberHarvestRow(snapshot.history);
  const work = constructionRow(snapshot.history);
  assert.equal(orchard.label, 'Orchard · Day 221');
  assert.match(orchard.text, /^Orchard:/);
  assert.equal(rations.label, 'Rations · Day 221');
  assert.match(rations.text, /^Communal meal:/);
  assert.equal(woodland.label, 'Woodland · Day 221');
  assert.match(woodland.text, /^Woodland:/);
  assert.equal(work.label, 'Public work · Day 221');
  assert.match(work.text, /^Construction paused:/);
  assert.equal(councilReserveRow([]), null);

  const rows = countedHistoryRows(snapshot.history);
  assert.deepEqual(rows.map((row) => row.label.split(' · ')[0]), [
    'Orchard',
    'Rations',
    'Woodland',
    'Public work',
  ]);
});

test('row helpers expire evidence older than the last three days', () => {
  const history = [
    { day: 14, events: [{ foodGathering: { type: 'orchard-food-v1' }, headline: 'Orchard gathered.' }] },
    { day: 15 },
    { day: 16 },
    { day: 17 },
  ];
  assert.equal(foodGatheringRow(history), null);
  history.splice(1, 3);
  history.push({ day: 15 }, { day: 16 });
  assert.equal(foodGatheringRow(history).label, 'Orchard · Day 14');
});

test('latestTraceHeadlines returns the three newest string event headlines', () => {
  const traces = latestTraceHeadlines(snapshot.history);
  assert.equal(traces.length, 3);
  assert.equal(traces[0], snapshot.history.at(-1).events[0].headline);
  assert.equal(traces[1], snapshot.history.at(-1).events[1].headline);
  assert.equal(traces[2], snapshot.history.at(-1).events[2].headline);
  for (const line of traces) assertReadable(line);
});
