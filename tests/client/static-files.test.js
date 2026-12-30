import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('static deployment files index.html and experiments/world-state.json exist', () => {
  const indexPath = path.join(root, 'index.html');
  const worldPath = path.join(root, 'experiments/world-state.json');
  assert.equal(fs.existsSync(indexPath), true);
  assert.equal(fs.existsSync(worldPath), true);
  assert.ok(fs.statSync(indexPath).size > 0);
  assert.ok(fs.statSync(worldPath).size > 0);
  const html = fs.readFileSync(indexPath, 'utf8');
  assert.match(html, /client\/main\.js/);
  assert.match(html, /type="module"/);
});
