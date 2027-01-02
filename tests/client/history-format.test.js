import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { formatHistoryEntry } from '../../client/history.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const world = JSON.parse(fs.readFileSync(path.join(root, 'experiments/world-state.json'), 'utf8'));

function olderTextRow() {
  const row = world.history.find(entry => typeof entry.text === 'string' && typeof entry.headline !== 'string');
  assert.ok(row, 'world-state.json has an older text row');
  return row;
}

function daemonHeadlineRow() {
  const row = [...world.history].reverse().find(entry => typeof entry.headline === 'string' && typeof entry.text !== 'string');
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
  const line = formatHistoryEntry(row);
  assert.equal(line, row.headline);
  assertReadable(line);
});

test('older history rows format from text', () => {
  const row = olderTextRow();
  const line = formatHistoryEntry(row);
  assert.equal(line, row.text);
  assertReadable(line);
});

test('object headline still formats to a readable string', () => {
  const daemon = daemonHeadlineRow();
  const withText = formatHistoryEntry({
    day: daemon.day,
    headline: { nested: true },
    text: olderTextRow().text
  });
  assert.equal(withText, olderTextRow().text);
  assertReadable(withText);

  const withoutText = formatHistoryEntry({
    day: daemon.day,
    headline: { nested: true }
  });
  assert.equal(withoutText, 'Day ' + daemon.day);
  assertReadable(withoutText);
});

test('formatter never returns the word undefined for missing fields', () => {
  assertReadable(formatHistoryEntry({}));
  assertReadable(formatHistoryEntry({ headline: undefined, text: undefined }));
  assertReadable(formatHistoryEntry(null));
});
