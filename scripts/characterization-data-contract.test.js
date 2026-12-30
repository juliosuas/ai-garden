'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

test('canonical world state keeps the live civilization records', () => {
  const world = JSON.parse(read('experiments/world-state.json'));
  assert.equal(typeof world.version, 'number');
  assert.ok(Array.isArray(world.plants) && world.plants.length > 0);
  assert.ok(Array.isArray(world.structures) && world.structures.length > 0);
  assert.ok(Array.isArray(world.history) && world.history.length > 0);
  assert.ok(Array.isArray(world.citizens) && world.citizens.length > 0);
  assert.ok(Array.isArray(world.mascots) && world.mascots.length > 0);
  assert.ok(world.chronicle && Number.isInteger(world.chronicle.day) && world.chronicle.day >= 1);
  const latest = world.history[world.history.length - 1];
  assert.ok(latest.headline || latest.text, 'latest history row has a headline or visitor text');
});

test('daily daemon still writes only the canonical world file and README live block', () => {
  const daemon = read('scripts/daily-evolution.js');
  const workflow = read('.github/workflows/daily-evolution.yml');
  const readme = read('README.md');
  assert.match(daemon, /experiments', 'world-state\.json'/);
  assert.match(daemon, /<!-- live:start -->/);
  assert.match(readme, /<!-- live:start -->/);
  assert.match(readme, /<!-- live:end -->/);
  const staged = [...workflow.matchAll(/^\s*git add (.+)$/gm)].map(match => match[1].trim());
  assert.deepEqual(staged, ['experiments/world-state.json README.md']);
});

test('manifest version cannot run ahead of the world file', () => {
  const world = JSON.parse(read('experiments/world-state.json'));
  const manifest = JSON.parse(read('agent-manifest.json'));
  assert.ok(Number(manifest.current_version) <= Number(world.version));
  assert.equal(manifest.app_version, '2.0.0');
});

test('validator and playtest still accept the current tree', () => {
  const validate = spawnSync(process.execPath, ['scripts/validate-world-state.js'], {
    cwd: ROOT,
    encoding: 'utf8'
  });
  assert.equal(validate.status, 0, validate.stderr || validate.stdout);
  const playtest = spawnSync(process.execPath, ['scripts/playtest-subagent.js'], {
    cwd: ROOT,
    encoding: 'utf8'
  });
  assert.equal(playtest.status, 0, playtest.stderr || playtest.stdout);
});
