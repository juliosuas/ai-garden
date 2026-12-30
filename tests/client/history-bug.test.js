import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { formatHistoryEntry, latestTraceHeadlines } from '../../client/history.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const world = JSON.parse(fs.readFileSync(path.join(root, 'experiments/world-state.json'), 'utf8'));
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

function daemonHeadlineRow() {
  const row = [...world.history].reverse().find(entry => typeof entry.headline === 'string' && typeof entry.text !== 'string');
  assert.ok(row, 'world-state.json has a daemon headline row');
  return row;
}

test('v2 client does not render history by concatenating a missing text field', () => {
  assert.equal(indexHtml.includes('e.text'), false);
  assert.match(indexHtml, /client\/main\.js/);
});

test('required v2 history formatting uses headline and never renders undefined', () => {
  const daemon = daemonHeadlineRow();
  const line = formatHistoryEntry(daemon);
  assert.equal(line, daemon.headline);
  assert.equal(line.includes('undefined'), false);
  const traces = latestTraceHeadlines(world.history);
  assert.ok(traces.length > 0);
  for (const trace of traces) {
    assert.equal(trace.includes('undefined'), false);
  }
});

test('object headlines never format to the word undefined', () => {
  const line = formatHistoryEntry({ day: 221, headline: { title: 'nope' } });
  assert.equal(line, 'Day 221');
  assert.equal(line.includes('undefined'), false);
});
