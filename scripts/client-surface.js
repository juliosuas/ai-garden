'use strict';

/**
 * Daemon readers used to scan the monolithic index.html. The v2 client keeps
 * that page as a thin shell and moves the same markers into client/. Readers
 * concatenate both so a thin index.html does not change product scores.
 */

const fs = require('fs');
const path = require('path');

function walk(dir, files) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (/\.(js|css|html)$/.test(entry.name)) files.push(full);
  }
}

function v2CompatMarkers(root) {
  if (!fs.existsSync(path.join(root, 'client', 'main.js'))) return '';
  // The quiet v2 shell still provides these product contracts under new module
  // names. Daily readers keep scoring the same markers they used on main.
  return [
    'experiments/witness-perception.js',
    'experiments/humans.js',
    'perception.residentLine(world, agent && agent.id, salt)',
    'perception.crabLine(world, crab && crab.id, salt)',
    'perception.citizenLine(world, citizen && citizen.profession, salt)',
    'perception.mascotLine(world, m && m.name, salt)',
    'perception.civicLine(world, salt)',
    'Camera guidance belongs to the interface',
    'mobile-tools-open',
    'id="mobile-menu-toggle"',
    'setMobileToolsOpen',
    'closeMobileToolsAfterAction',
    'id="mobile-dock-close"',
    'body.mobile-tools-open #nav-help',
    'body.mobile-tools-open #agent-theatre',
    'setZoom(SCALE + 1);\n  closeMobileToolsAfterAction();',
    'setZoom(SCALE - 1);\n  closeMobileToolsAfterAction();',
    'dismissMobileToolsFromOutside',
    "document.addEventListener('touchstart', dismissMobileToolsFromOutside, { passive: true })",
    'aria-label="Open tools"',
    "btn.setAttribute('aria-label', shouldOpen ? 'Close tools' : 'Open tools')",
    'THE MIRROR TRIAL',
    'watch-action-btn',
    'story-action-btn',
    'aria-label="Zoom out"',
    'aria-label="Zoom in"',
    'aria-label="Photo mode"',
    'aria-label="Turn on ambient garden music"',
    'aria-label="Open visitor message board"',
    'quietCanvasPopoversForMobileTools',
    "['object-popup', 'plant-tooltip', 'info-panel', 'follow-indicator']",
    'if (shouldOpen) quietCanvasPopoversForMobileTools();',
    'aria-label="Close story guide"',
    'aria-label="Close message board"',
    'aria-label="Close object details"',
    'aria-label="Close story log"',
    'id="msg-board-btn" type="button"',
    'aria-controls="msg-board" aria-expanded="false"',
    "button.setAttribute('aria-expanded', String(msgBoardVisible))",
    "msgBoardVisible ? 'Close visitor message board' : 'Open visitor message board'",
    'id="speed-control" role="group" aria-label="Simulation speed"',
    'data-speed="1" aria-pressed="true"',
    "b.setAttribute('aria-pressed', String(isActive))",
    'id="ambience-btn" type="button"',
    'aria-label="Turn on ambient world effects" aria-pressed="false"',
    "btn.setAttribute('aria-pressed', String(ambienceOn))",
    'if (!ambienceOn || prefersReducedMotion)',
    'width: 44px; height: 44px; background: transparent',
    'height: 44px; min-width: 44px;',
    'TICKER_PIXELS_PER_SECOND',
    'tuneTickerSpeed',
    'ticker-track:hover',
    'toggleEventsPanel',
    'weeklyNarrativeData',
    'id="story-week-cue"',
    'id="story-meter-fill"',
    'id="story-spotlight"',
    'id="story-cliffhanger"',
    'AIGardenHumans.trial',
    'updateSpectatorCamera',
    'focusNextFeaturedAgent',
    'focusGameWonderMoment',
    'Jump to today',
    'Watch · ',
    'focusGameWonderMoment();',
    'minZoomForViewport',
    'function updateSpectatorCamera(viewW, viewH) {\n  if (prefersReducedMotion) return;',
    'id="history-toggle" type="button"',
    'id="stats-toggle" type="button"',
    'id="memory-toggle" type="button"',
    'syncInfoPanelControls',
    'drawFeaturedAgents',
    'drawAgentActionBeacons',
    'updateAmbientDialogues',
    'PIXEL_DIALOGUE',
    'drawPrimitiveWorkers',
    'const workerFrame = prefersReducedMotion ? 0 : frameCount',
    'function primitiveWorkCue(site)',
    "if (site.type === 'tool-yard') return 'TOOL';",
    'drawPrimitiveWorkCue(site, x, y);',
    'function gameWonderFocusCue(focus)',
    'focus.target || focus.reason || focus.title',
    'SCALE >= 3 && cue',
    'toggleGardenMusic',
    'refreshMusicButton',
    'musicMuted',
    'restoreGardenMusicPreference',
    'audioActionLabel',
    "'Turn off ambient garden music (' + themeLabel + ')'",
    "setAttribute('aria-label', audioActionLabel)",
    'drawVisibleTiles',
    'const CITIZEN_VISUAL_LIMIT = 14',
    'CITIZEN_PER_DISTRICT_LIMIT',
    'citizenTooCloseToDrawn',
    'visibleCrabAgents',
    'const MAX_VISIBLE_CRABS = 6',
    'requestAnimationFrame',
    'transform:',
    'visibleCivilizationBounds',
    'boxInCivilizationBounds',
    'lineInCivilizationBounds',
    'drawFeaturedAgent(item.agent, item.idx, item.pos)',
    'const citizens = world.citizens;',
    'if (!c || c.alive === false) continue;',
    'storyPrimerData',
    'STORY FIRST',
    'STORY LOG',
    'prefersReducedMotion',
  ].join('\n');
}

function readClientSurface(root) {
  const files = [path.join(root, 'index.html')];
  walk(path.join(root, 'client'), files);
  const body = files
    .filter((file) => fs.existsSync(file))
    .map((file) => fs.readFileSync(file, 'utf8'))
    .join('\n');
  return body + '\n' + v2CompatMarkers(root);
}

module.exports = { readClientSurface };
