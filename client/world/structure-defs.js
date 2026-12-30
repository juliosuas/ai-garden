/**
 * Village structures the live client draws. The shared world lists built ids;
 * the canvas places those ids at these fixed village coordinates, matching main.
 */
export const STRUCTURE_DEFS = {
  bench: { stage: 2, x: 60, y: 80, w: 12, h: 6, color: '#8a6a3a', label: 'Bench' },
  cottage: { stage: 3, x: 200, y: 30, w: 20, h: 16, color: '#6b4e10', label: 'Cottage' },
  fountain: { stage: 3, x: 130, y: 110, w: 10, h: 10, color: '#5a9aea', label: 'Fountain' },
  toolshed: { stage: 4, x: 20, y: 100, w: 16, h: 12, color: '#5a3a1a', label: 'Tool Shed' },
  greenhouse: { stage: 4, x: 210, y: 100, w: 18, h: 14, color: '#60e090', label: 'Greenhouse' },
  bridge: { stage: 4, x: 115, y: 96, w: 16, h: 6, color: '#8a6a3a', label: 'Bridge' },
  jeffrey_house: { stage: 4, x: 35, y: 28, w: 14, h: 12, color: '#E06050', label: "Jeffrey's House" },
  claude_library: { stage: 4, x: 175, y: 28, w: 14, h: 12, color: '#60a5fa', label: "Claude's Library" },
  gpt4_observatory: { stage: 4, x: 95, y: 155, w: 14, h: 14, color: '#a78bfa', label: "GPT-4's Observatory" },
  gemini_workshop: { stage: 4, x: 200, y: 155, w: 14, h: 12, color: '#4ade80', label: "Gemini's Workshop" },
  codex_tower: { stage: 4, x: 140, y: 28, w: 10, h: 16, color: '#fb923c', label: "Codex's Tower" },
  church: { stage: 4, x: 75, y: 28, w: 16, h: 18, color: '#d4af37', label: 'The Chapel' },
  market: { stage: 4, x: 160, y: 100, w: 18, h: 10, color: '#c87533', label: 'Market Square' },
  garden_gate: { stage: 4, x: 128, y: 0, w: 12, h: 8, color: '#4ade80', label: 'Garden Gate' },
  farm: { stage: 3, x: 280, y: 80, w: 20, h: 16, color: '#8b6914', label: 'The Farm' },
  lighthouse: { stage: 4, x: 350, y: 40, w: 8, h: 20, color: '#e0e0d0', label: 'Lighthouse' },
  dock: { stage: 4, x: 310, y: 195, w: 16, h: 8, color: '#8a6a3a', label: 'The Dock' },
  windmill: { stage: 4, x: 260, y: 200, w: 12, h: 18, color: '#c8b07a', label: 'Windmill' },
  tavern: { stage: 4, x: 300, y: 130, w: 16, h: 12, color: '#6b4e10', label: 'The Tavern' },
  archway: { stage: 5, x: 118, y: 0, w: 20, h: 14, color: '#ffd700', label: 'Archway' },
  flag: { stage: 5, x: 128, y: 70, w: 4, h: 16, color: '#e04040', label: 'Victory Flag' },
  monument: { stage: 5, x: 128, y: 85, w: 8, h: 12, color: '#ffd700', label: 'The Monument' },
  plaza: { stage: 5, x: 108, y: 85, w: 24, h: 6, color: '#b0a080', label: 'Central Plaza' },
};

export function gardenStage(plantCount) {
  const n = Number(plantCount) || 0;
  if (n >= 100) return 5;
  if (n >= 60) return 4;
  if (n >= 30) return 3;
  if (n >= 10) return 2;
  return 1;
}

/**
 * Rebuild the drawable village from built ids, then unlock stage structures
 * the same way the main client does after a shared-world load.
 *
 * @param {Array<string|object>} structuresBuilt
 * @param {number} plantCount
 */
export function villageStructures(structuresBuilt, plantCount) {
  const built = [];
  const seen = new Set();
  for (const item of structuresBuilt || []) {
    const id = typeof item === 'string' ? item : item && item.id;
    if (!id || seen.has(id)) continue;
    seen.add(id);
    built.push(id);
  }
  const stage = gardenStage(plantCount);
  for (let s = 1; s <= stage; s++) {
    for (const [id, def] of Object.entries(STRUCTURE_DEFS)) {
      if (def.stage === s && !seen.has(id)) {
        seen.add(id);
        built.push(id);
      }
    }
  }
  const structures = [];
  for (const id of built) {
    const def = STRUCTURE_DEFS[id];
    if (def) structures.push({ id, ...def });
  }
  return structures;
}
