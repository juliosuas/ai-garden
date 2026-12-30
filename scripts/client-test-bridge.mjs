/**
 * Loads the version 2 client modules for the existing CommonJS tests.
 * Old tests scraped functions out of index.html. Those functions now live
 * in client modules with explicit arguments.
 */

import { createRequire } from 'node:module';
import { constructionRow, councilReserveRow, foodGatheringRow, foodNeedsRow, timberHarvestRow } from '../client/world/history.js';
import { minimapToWorld } from '../client/render/minimap.js';
import { createSpeechLayer, normalizePixelSpeech, wrapPixelSpeech } from '../client/render/speech.js';
import { drawPixelText } from '../client/render/pixel-text.js';
import * as witness from '../client/witness/perception.js';
import * as lines from '../client/speech/lines.js';
import { gameWonderFocus } from '../client/render/actors.js';

const require = createRequire(import.meta.url);

export function historyRows() {
  return { constructionRow, councilReserveRow, foodGatheringRow, foodNeedsRow, timberHarvestRow };
}

export function quietWorldApi() {
  return {
    minimapToWorld(context, mx, my) {
      return minimapToWorld({
        canvas: context.MC,
        camera: {
          worldW: context.WORLD_W,
          worldH: context.WORLD_H,
          minimapZoomed: !!context.minimapZoomed,
          x: context.camX || 0,
          y: context.camY || 0,
          screenW: context.screenW || 0,
          screenH: context.screenH || 0,
          scale: context.SCALE || 1,
        },
        mx,
        my,
      });
    },
    createSpeechLayer,
    drawPixelText,
    normalizePixelSpeech,
    wrapPixelSpeech,
  };
}

export function speechApi(world, perception, scope) {
  const current = () => {
    if (scope && scope.window && scope.window.GardenWitnessPerception) return scope.window.GardenWitnessPerception;
    if (perception === false) return null;
    return perception || witness;
  };
  const api = perception === false ? null : (perception || witness);
  return {
    featuredAgentDialogueLine: (agent, salt) => lines.featuredAgentDialogueLine(world, agent, salt, current()),
    mascotDialogueLine: (mascot, salt) => lines.mascotDialogueLine(world, mascot, salt, current()),
    citizenDialogueLine: (citizen, salt) => lines.citizenDialogueLine(world, citizen, salt, current()),
    crabDialogueLine: (crab, salt) => lines.crabDialogueLine(world, crab, salt, current()),
    civicPulseText: (salt) => lines.civicPulseText(world, salt, current()),
    civicPulseAnchor: (event, idx) => lines.civicPulseAnchor(world, event, idx),
    civicPulseDialogueSources: (camera, frameCount) => lines.civicPulseDialogueSources(world, camera, frameCount, current()),
    ambientDialogueSources: (camera, frameCount, actors) => lines.ambientDialogueSources({
      world, camera, frameCount, perception: current(), actors: actors || {},
    }),
    normalizePixelSpeech,
    wrapPixelSpeech,
    witness: api,
  };
}

export function focusApi() {
  return { gameWonderFocus, focusGameWonderMoment: lines.focusGameWonderMoment, focusNextFeaturedAgent: lines.focusNextFeaturedAgent };
}

export { require };
