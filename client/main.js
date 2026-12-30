/**
 * Composition root. Constructs each module, passes explicit dependencies,
 * and starts the loop. Domain state stays inside the module that owns it.
 */

import { createGardenMusic } from './audio/music.js';
import { createCamera } from './camera.js';
import * as councilPerception from './council/perception.js';
import { createCouncilSession } from './council/session.js';
import { en } from './i18n/en.js';
import { bindWorldInput } from './input.js';
import { createRenderLoop } from './render/loop.js';
import { createMinimapView } from './render/minimap.js';
import { createSessionStore } from './session.js';
import { mountQuietShell } from './ui/shell.js';
import * as witnessPerception from './witness/perception.js';
import { createVisitorRitual } from './visitor/humans.js';
import { getWorldSnapshot, loadWorldSnapshot } from './world/load.js';

/**
 * @returns {Promise<{
 *   getWorld: Function,
 *   getSession: Function,
 *   getCamera: Function,
 *   getPanel: Function,
 *   stop: Function
 * }>}
 */
export async function startGardenApp() {
  const canvas = document.getElementById('game');
  const loading = document.getElementById('loading-screen');
  const session = createSessionStore({
    search: location.search,
    matchMedia: window.matchMedia.bind(window),
  });
  if (session.getState().demo) document.body.classList.add('garden-demo');

  const camera = createCamera({
    screenW: window.innerWidth,
    screenH: window.innerHeight,
    scale: 3,
  });
  const audio = createGardenMusic();
  const getWorld = () => getWorldSnapshot();

  const minimapCanvas = document.createElement('canvas');
  minimapCanvas.id = 'minimap';
  minimapCanvas.width = 176;
  minimapCanvas.height = 132;

  const councilHost = document.createElement('div');
  councilHost.className = 'garden-council-host';
  const council = createCouncilSession({
    host: councilHost,
    getWorld,
    perception: councilPerception,
  });

  const minimap = createMinimapView({
    canvas: minimapCanvas,
    camera,
    getWorld,
  });
  const loop = createRenderLoop({
    canvas,
    camera,
    session,
    getWorld,
    minimap,
  });

  const shell = mountQuietShell({
    root: document.body,
    session,
    camera,
    audio,
    council,
    getWorld,
    i18n: en,
    minimapCanvas,
    speech: loop.speech,
    perception: witnessPerception,
    popupHost: document.body,
  });

  const panelHost = document.querySelector('.garden-council-host');
  if (panelHost && councilHost.parentNode !== panelHost) {
    panelHost.replaceChildren(councilHost);
  }

  const ritual = createVisitorRitual({
    getWorld,
    perception: witnessPerception,
    session,
    mountOverlay: false,
  });
  void ritual;

  bindWorldInput({
    canvas,
    camera,
    session,
    onTap(hit) {
      if (session.getState().demo) return;
      const found = loop.hitTest(hit.worldX, hit.worldY);
      shell.discover.reveal(found ? { ...found, screenX: hit.screenX, screenY: hit.screenY, worldX: hit.worldX, worldY: hit.worldY } : { kind: 'ground' });
    },
    onUserGesture() {
      if (session.getState().tour) shell.discover.stopTour();
    },
  });

  minimapCanvas.addEventListener('click', (event) => {
    const rect = minimapCanvas.getBoundingClientRect();
    const point = minimap.toWorld(event.clientX - rect.left, event.clientY - rect.top);
    camera.navigateTo(point.x, point.y);
    shell.closePanel();
  });

  window.addEventListener('resize', () => {
    camera.resize(window.innerWidth, window.innerHeight);
  });

  const loaded = await loadWorldSnapshot();
  session.update({
    sharedWorldLoaded: !loaded.offline,
    worldReady: true,
    offline: loaded.offline,
  });
  shell.refresh();
  if (loading) loading.hidden = true;
  council.start();
  loop.start();

  const refreshTimer = window.setInterval(() => shell.refresh(), 1000);

  return {
    getWorld,
    getSession: () => session.getState(),
    getCamera: () => camera.getState(),
    getPanel: () => shell.getPanel(),
    stop() {
      window.clearInterval(refreshTimer);
      loop.stop();
      council.stop();
      shell.unmount();
    },
  };
}

startGardenApp().catch((error) => {
  const loading = document.getElementById('loading-screen');
  if (loading) loading.textContent = 'The garden could not start.';
  console.error(error);
});
