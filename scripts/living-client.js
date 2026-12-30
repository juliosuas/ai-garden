'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

const LIVING_CLIENT_FILES = [
  'index.html',
  'css/garden.css',
  'js/garden/runtime.js',
  'experiments/quiet-world.js',
  'experiments/quiet-world.css',
  'experiments/music.js',
  'experiments/witness-perception.js',
  'experiments/humans.js',
  'experiments/council-perception.js',
  'experiments/agent-theatre.js'
];

function readLivingClient() {
  return LIVING_CLIENT_FILES.map(rel => {
    const file = path.join(ROOT, rel);
    return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  }).join('\n');
}

function readRuntime() {
  return fs.readFileSync(path.join(ROOT, 'js/garden/runtime.js'), 'utf8');
}

module.exports = { LIVING_CLIENT_FILES, readLivingClient, readRuntime, ROOT };
