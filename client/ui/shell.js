import { en } from '../i18n/en.js';
import { createDiscoverController, OPEN_WORLD_LANDMARKS } from './discover.js';
import { createDiscoverPopup } from './popup.js';
import {
  createWorldPanel,
  dayStatusText,
  fillCouncil,
  fillOverview,
  fillSettings,
  setPanelTab
} from './panels.js';

const ICONS = {
  leaf: '<path d="M20 4c-9-1-16 3-15 10 1 7 14 7 15-10Z"/><path d="M4 21c1-6 5-10 10-13"/>',
  sound: '<path d="m11 5-6 4H2v6h3l6 4V5Z"/><path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute: '<path d="m11 5-6 4H2v6h3l6 4V5Z"/><path d="m16 9 5 6m0-6-5 6"/>',
  menu: '<path d="M4 8h16M4 16h16"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  minus: '<path d="M5 12h14"/>'
};

function icon(name) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[name] + '</svg>';
}

/**
 * Mount the quiet shell and World dialog. Owns PanelView.
 *
 * @param {{
 *   root: HTMLElement,
 *   session: Object,
 *   camera: Object,
 *   audio: Object,
 *   council: Object,
 *   getWorld: () => Object,
 *   i18n: Object,
 *   minimapCanvas: HTMLCanvasElement,
 *   speech?: Object,
 *   popupHost?: HTMLElement
 * }} deps
 */
export function mountQuietShell(deps) {
  const root = deps.root || document.body;
  const session = deps.session;
  const camera = deps.camera;
  const audio = deps.audio;
  const council = deps.council;
  const getWorld = deps.getWorld || (() => ({}));
  const copy = deps.i18n || en;

  const panel = { open: false, tab: 'overview' };
  let startedHome = false;
  let startedDemo = false;
  let hintTimer = 0;

  const shell = document.createElement('div');
  shell.id = 'garden-shell';
  shell.className = 'garden-shell';
  shell.lang = 'en';
  shell.innerHTML =
    '<header class="garden-header">' +
      '<div class="garden-brand">' + icon('leaf') +
        '<div><div class="garden-wordmark">' + copy.wordmark + '</div>' +
        '<div class="garden-day">' + copy.loading + '</div></div>' +
      '</div>' +
      '<div class="garden-header-actions">' +
        '<button type="button" class="garden-sound garden-icon garden-glass" aria-pressed="false">' + icon('mute') + '</button>' +
        '<button type="button" class="garden-world garden-glass" aria-haspopup="dialog" aria-controls="garden-panel" aria-expanded="false">' +
          copy.world + ' ' + icon('menu') +
        '</button>' +
      '</div>' +
    '</header>' +
    '<div class="garden-hint">' + copy.hint + '</div>' +
    '<div class="garden-footer">' +
      '<div class="garden-place" role="status"></div>' +
      '<button type="button" class="garden-explore" disabled>' + copy.explore + ' ' + icon('arrow') + '</button>' +
    '</div>' +
    '<div class="garden-zoom garden-glass" role="group" aria-label="' + copy.zoom + '">' +
      '<button type="button" class="garden-icon garden-zoom-out" aria-label="' + copy.zoomOut + '">' + icon('minus') + '</button>' +
      '<button type="button" class="garden-icon garden-zoom-in" aria-label="' + copy.zoomIn + '">' + icon('plus') + '</button>' +
    '</div>' +
    '<div class="garden-offline" hidden></div>';

  root.append(shell);

  const popupHost = deps.popupHost || document.body;
  const popup = createDiscoverPopup(popupHost);
  const dialog = createWorldPanel(root, copy, deps.minimapCanvas);
  const captionEl = shell.querySelector('.garden-place');
  const discover = createDiscoverController({
    camera,
    getWorld,
    session,
    captionEl,
    popup,
    speech: deps.speech,
    perception: deps.perception
  });

  const dayEl = shell.querySelector('.garden-day');
  const soundBtn = shell.querySelector('.garden-sound');
  const worldBtn = shell.querySelector('.garden-world');
  const hintEl = shell.querySelector('.garden-hint');
  const exploreBtn = shell.querySelector('.garden-explore');
  const offlineEl = shell.querySelector('.garden-offline');

  applyDemoClass();
  applyMotionClass();
  syncSoundButton();

  hintTimer = window.setTimeout(() => {
    hintEl.classList.add('is-gone');
    hintEl.setAttribute('aria-hidden', 'true');
  }, 9000);

  soundBtn.addEventListener('click', toggleSound);
  dialog.querySelector('.garden-setting-sound').addEventListener('click', toggleSound);
  worldBtn.addEventListener('click', () => openPanel('overview'));
  dialog.querySelector('.garden-panel-close').addEventListener('click', closePanel);
  dialog.addEventListener('close', () => {
    panel.open = false;
    worldBtn.setAttribute('aria-expanded', 'false');
    worldBtn.focus();
  });
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
      closePanel();
    }
  });
  dialog.querySelectorAll('[data-tab]').forEach((button) => {
    button.addEventListener('click', () => {
      panel.tab = setPanelTab(dialog, button.dataset.tab);
      refreshPanel();
    });
  });
  dialog.querySelector('.garden-labels').addEventListener('click', () => {
    const state = session.getState();
    session.update({ worldLabelsVisible: !state.worldLabelsVisible });
    fillSettings(dialog, session, audio, copy);
  });
  dialog.querySelector('.garden-motion').addEventListener('click', () => {
    const state = session.getState();
    session.update({ reducedMotion: !state.reducedMotion });
    applyMotionClass();
    fillSettings(dialog, session, audio, copy);
  });
  dialog.querySelectorAll('[data-pace]').forEach((button) => {
    button.addEventListener('click', () => {
      const pace = Number(button.dataset.pace);
      session.update({ pace: pace === 2 || pace === 3 ? pace : 1 });
      fillSettings(dialog, session, audio, copy);
    });
  });
  exploreBtn.addEventListener('click', () => {
    discover.exploreNext();
    hintEl.classList.add('is-gone');
  });
  shell.querySelector('.garden-zoom-in').addEventListener('click', () => nudgeZoom(1));
  shell.querySelector('.garden-zoom-out').addEventListener('click', () => nudgeZoom(-1));

  const mapCanvas = dialog.querySelector('.garden-map-host canvas');
  if (mapCanvas) {
    mapCanvas.addEventListener('click', () => closePanel());
  }

  document.addEventListener('keydown', onKey, true);
  document.addEventListener('pointerdown', onDemoGesture, { passive: true });
  document.addEventListener('wheel', onDemoGesture, { passive: true });

  refresh();

  function getPanel() {
    return { open: panel.open, tab: panel.tab };
  }

  function openPanel(tab) {
    panel.open = true;
    panel.tab = setPanelTab(dialog, tab || panel.tab);
    refreshPanel();
    if (typeof dialog.showModal === 'function' && !dialog.open) dialog.showModal();
    else dialog.setAttribute('open', '');
    worldBtn.setAttribute('aria-expanded', 'true');
    if (council && typeof council.start === 'function') council.start();
  }

  function closePanel() {
    panel.open = false;
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    else dialog.removeAttribute('open');
    worldBtn.setAttribute('aria-expanded', 'false');
  }

  function refresh() {
    const state = session && session.getState ? session.getState() : {};
    const world = safeWorld();
    dayEl.textContent = dayStatusText(state, world, copy);
    exploreBtn.disabled = !state.worldReady;
    applyDemoClass();
    applyMotionClass();
    syncSoundButton();
    showOffline(state);
    if (state.worldReady && !startedHome && camera && !camera.getState().userControlled) {
      startedHome = true;
      startAtHome(world);
    }
    if (state.worldReady && state.demo && !startedDemo) {
      startedDemo = true;
      discover.startDemoCamera();
    }
    if (panel.open) refreshPanel();
  }

  function unmount() {
    window.clearTimeout(hintTimer);
    discover.stopTour();
    document.removeEventListener('keydown', onKey, true);
    document.removeEventListener('pointerdown', onDemoGesture);
    document.removeEventListener('wheel', onDemoGesture);
    if (council && typeof council.stop === 'function') council.stop();
    popup.hide();
    dialog.remove();
    shell.remove();
    panel.open = false;
  }

  function refreshPanel() {
    const world = safeWorld();
    fillOverview(dialog, world, copy);
    fillSettings(dialog, session, audio, copy);
    fillCouncil(dialog, council, copy);
  }

  function toggleSound() {
    if (audio && typeof audio.start === 'function') audio.start();
    if (audio && typeof audio.toggleMute === 'function') audio.toggleMute();
    const muted = audio && typeof audio.isMuted === 'function' ? audio.isMuted() : true;
    if (session && typeof session.update === 'function') session.update({ musicMuted: muted });
    if (session && typeof session.savePrefs === 'function') session.savePrefs();
    syncSoundButton();
    if (panel.open) fillSettings(dialog, session, audio, copy);
  }

  function syncSoundButton() {
    const muted = audio && typeof audio.isMuted === 'function'
      ? audio.isMuted()
      : !(session && session.getState && session.getState().musicMuted === false);
    soundBtn.innerHTML = icon(muted ? 'mute' : 'sound');
    soundBtn.setAttribute('aria-label', muted ? copy.soundOnLabel : copy.soundOffLabel);
    soundBtn.setAttribute('aria-pressed', String(!muted));
  }

  function nudgeZoom(delta) {
    if (!camera || typeof camera.getState !== 'function' || typeof camera.setScale !== 'function') return;
    const state = camera.getState();
    camera.setScale((state.scale || 3) + delta);
  }

  function startAtHome(world) {
    if (typeof camera.setScale === 'function') camera.setScale(3);
    const districts = world.civilizationView && Array.isArray(world.civilizationView.districts)
      ? world.civilizationView.districts
      : [];
    const capital = districts.find((district) => district && district.capital);
    const place = capital || OPEN_WORLD_LANDMARKS[0];
    if (place && Number.isFinite(place.x) && Number.isFinite(place.y) && typeof camera.navigateTo === 'function') {
      camera.navigateTo(place.x, place.y);
    }
  }

  function applyDemoClass() {
    const demo = session && session.getState && session.getState().demo;
    if (demo) document.body.classList.add('garden-demo');
  }

  function applyMotionClass() {
    const reduced = session && session.getState && session.getState().reducedMotion;
    document.body.classList.toggle('garden-reduced-motion', !!reduced);
  }

  function showOffline(state) {
    if (state && state.offline) {
      offlineEl.hidden = false;
      offlineEl.textContent = copy.offlineToast;
    } else {
      offlineEl.hidden = true;
      offlineEl.textContent = '';
    }
  }

  function safeWorld() {
    try {
      return getWorld() || {};
    } catch {
      return {};
    }
  }

  function onKey(event) {
    if (panel.open) event.stopImmediatePropagation();
  }

  function onDemoGesture() {
    const state = session && session.getState ? session.getState() : {};
    if (state.demo && state.tour) discover.stopTour();
  }

  return { getPanel, openPanel, closePanel, refresh, unmount, discover, popup };
}
