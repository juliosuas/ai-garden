import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SPANISH_UI = /[áéíóúñÁÉÍÓÚÑ¿¡]|Sin conexión|mostrando última versión guardada/;

function walk(dir, files) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (/\.(js|css|html)$/.test(entry.name)) files.push(full);
  }
}

test('v2 UI files contain no Spanish UI strings', () => {
  const files = [path.join(root, 'index.html'), path.join(root, 'experiments/openclaw-garden.html')];
  walk(path.join(root, 'client'), files);
  const hits = [];
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    text.split(/\n/).forEach((line, index) => {
      if (SPANISH_UI.test(line)) hits.push(path.relative(root, file) + ':' + (index + 1) + ': ' + line.trim());
    });
  }
  assert.deepEqual(hits, []);
});
