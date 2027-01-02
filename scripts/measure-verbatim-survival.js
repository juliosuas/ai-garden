#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const OLD_CLIENT_FILES = [
  'index.html',
  'experiments/quiet-world.js',
  'experiments/music.js',
  'experiments/humans.js',
  'experiments/agent-theatre.js',
  'experiments/quiet-world.css'
];

const SKIP_DIRS = new Set(['.git', 'node_modules']);

function repoRoot() {
  return path.resolve(__dirname, '..');
}

function isCommentOnly(trimmed) {
  if (trimmed.startsWith('//')) return true;
  if (trimmed.startsWith('/*') || trimmed.startsWith('*') || trimmed === '*/') return true;
  if (trimmed.startsWith('<!--') || trimmed.endsWith('-->')) return true;
  return false;
}

function nontrivialLines(text) {
  const lines = [];
  for (const raw of text.split(/\n/)) {
    const trimmed = raw.trim();
    if (trimmed.length < 40) continue;
    if (isCommentOnly(trimmed)) continue;
    lines.push(trimmed);
  }
  return lines;
}

function walkFiles(dir, files) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch (err) {
    return;
  }
  for (const entry of entries) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, files);
    else if (entry.isFile()) files.push(full);
  }
}

function readText(file) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch (err) {
    return '';
  }
}

function collectNewLines(tree) {
  const files = [];
  const stat = fs.statSync(tree);
  if (stat.isFile()) files.push(tree);
  else walkFiles(tree, files);
  const lines = new Set();
  for (const file of files) {
    for (const raw of readText(file).split(/\n/)) {
      const trimmed = raw.trim();
      if (trimmed) lines.add(trimmed);
    }
  }
  return lines;
}

function main() {
  const root = repoRoot();
  const newTree = path.resolve(process.argv[2] || path.join(root, 'client'));
  if (!fs.existsSync(newTree)) {
    console.error('new client tree not found: ' + newTree);
    process.exit(1);
  }

  const oldLines = [];
  for (const rel of OLD_CLIENT_FILES) {
    const file = path.join(root, rel);
    if (!fs.existsSync(file)) {
      console.error('old client file missing: ' + rel);
      process.exit(1);
    }
    oldLines.push(...nontrivialLines(readText(file)));
  }

  const newLines = collectNewLines(newTree);
  let surviving = 0;
  for (const line of oldLines) {
    if (newLines.has(line)) surviving += 1;
  }
  const share = oldLines.length === 0 ? 0 : (surviving / oldLines.length) * 100;
  console.log('old_nontrivial_lines=' + oldLines.length);
  console.log('surviving_lines=' + surviving);
  console.log('surviving_share=' + share.toFixed(2) + '%');
}

main();
