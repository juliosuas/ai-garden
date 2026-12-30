import { en } from '../i18n/en.js';
import { readable } from './popup.js';

/**
 * Living residents. A citizen counts unless `alive` is false.
 * @param {Object} world
 * @returns {number}
 */
export function livingResidentCount(world) {
  const citizens = world && Array.isArray(world.citizens) ? world.citizens : [];
  return citizens.filter((citizen) => citizen && citizen.alive !== false).length;
}

/**
 * @param {Object} world
 * @returns {number}
 */
export function plantCount(world) {
  return world && Array.isArray(world.plants) ? world.plants.length : 0;
}

/**
 * Latest traces for Overview. Prefers nested event headlines, then row headlines.
 * Never returns the string undefined.
 *
 * @param {Object[]} history
 * @returns {string[]}
 */
export function overviewTraceHeadlines(history) {
  const rows = Array.isArray(history) ? history : [];
  const recent = rows.slice(-3).reverse();
  const headlines = [];
  for (const row of recent) {
    const events = row && Array.isArray(row.events) ? row.events : [];
    for (const event of events) {
      const headline = readable(event && event.headline);
      if (headline) headlines.push(headline);
      if (headlines.length >= 3) return headlines;
    }
  }
  if (headlines.length) return headlines;
  for (const row of recent) {
    const headline = readable(row && row.headline) || readable(row && row.text);
    if (headline) headlines.push(headline);
    if (headlines.length >= 3) break;
  }
  return headlines;
}

/**
 * @param {Object} session
 * @param {Object} world
 * @param {Object} [copy]
 * @returns {string}
 */
export function dayStatusText(session, world, copy) {
  const table = copy || en;
  if (!session || !session.worldReady) return table.loading;
  if (session.offline || session.sharedWorldLoaded === false) return table.localWorld;
  const day = worldDay(world);
  return typeof table.dayLive === 'function' ? table.dayLive(day) : ('Day ' + day + ' · Live');
}

export function worldDay(world) {
  if (world && world.chronicle && Number.isFinite(Number(world.chronicle.day))) {
    return Math.max(1, Number(world.chronicle.day));
  }
  if (world && Number.isFinite(Number(world.day))) return Math.max(1, Number(world.day));
  return 1;
}

/**
 * Build the World dialog. The caller owns open/close and tab state.
 *
 * @param {HTMLElement} root
 * @param {Object} copy
 * @param {HTMLCanvasElement} [minimapCanvas]
 * @returns {HTMLDialogElement}
 */
export function createWorldPanel(root, copy, minimapCanvas) {
  const table = copy || en;
  const dialog = document.createElement('dialog');
  dialog.id = 'garden-panel';
  dialog.className = 'garden-panel';
  dialog.lang = 'en';
  dialog.setAttribute('aria-labelledby', 'garden-panel-title');
  dialog.innerHTML =
    '<div class="garden-panel-head">' +
      '<div><div class="garden-eyebrow">' + escapeHtml(table.closerLook) + '</div>' +
      '<h2 id="garden-panel-title">' + escapeHtml(table.yourWorld) + '</h2></div>' +
      '<button type="button" class="garden-icon garden-panel-close" aria-label="' + escapeHtml(table.closePanel) + '">×</button>' +
    '</div>' +
    '<nav class="garden-tabs" aria-label="' + escapeHtml(table.worldDetails) + '">' +
      '<button type="button" data-tab="overview" aria-pressed="true">' + escapeHtml(table.overview) + '</button>' +
      '<button type="button" data-tab="council" aria-pressed="false">' + escapeHtml(table.council) + '</button>' +
      '<button type="button" data-tab="settings" aria-pressed="false">' + escapeHtml(table.settings) + '</button>' +
    '</nav>' +
    '<section class="garden-overview" data-pane="overview">' +
      '<div class="garden-stats">' +
        '<div><strong class="garden-pop">0</strong><span>' + escapeHtml(table.residents) + '</span></div>' +
        '<div><strong class="garden-plants">0</strong><span>' + escapeHtml(table.plants) + '</span></div>' +
      '</div>' +
      '<div class="garden-map-host"></div>' +
      '<p class="garden-note">' + escapeHtml(table.tapMap) + '</p>' +
      '<h3>' + escapeHtml(table.latestTraces) + '</h3>' +
      '<ul class="garden-traces"></ul>' +
    '</section>' +
    '<section class="garden-council" data-pane="council" hidden>' +
      '<p class="garden-note">' + escapeHtml(table.councilNote) + '</p>' +
      '<div class="garden-council-host"></div>' +
    '</section>' +
    '<section class="garden-settings" data-pane="settings" hidden>' +
      settingRow(table.worldLabels, 'garden-labels', table.labelsHidden) +
      settingRow(table.ambientSound, 'garden-setting-sound', table.soundOff) +
      settingRow(table.reduceMotion, 'garden-motion', table.motionOff) +
      '<div class="garden-setting"><span>' + escapeHtml(table.pace) + '</span>' +
        '<div class="garden-speed" role="group" aria-label="' + escapeHtml(table.paceGroup) + '">' +
          '<button type="button" data-pace="1" aria-pressed="true">' + escapeHtml(table.pace1) + '</button>' +
          '<button type="button" data-pace="2" aria-pressed="false">' + escapeHtml(table.pace2) + '</button>' +
          '<button type="button" data-pace="3" aria-pressed="false">' + escapeHtml(table.pace3) + '</button>' +
        '</div>' +
      '</div>' +
      '<p class="garden-note garden-settings-note">' + escapeHtml(table.settingsNote) + '</p>' +
    '</section>';

  const host = dialog.querySelector('.garden-map-host');
  if (minimapCanvas) host.append(minimapCanvas);
  else {
    const canvas = document.createElement('canvas');
    canvas.className = 'garden-minimap';
    canvas.width = 176;
    canvas.height = 132;
    host.append(canvas);
  }

  root.append(dialog);
  return dialog;
}

export function setPanelTab(dialog, tab) {
  const next = tab === 'council' || tab === 'settings' ? tab : 'overview';
  dialog.querySelectorAll('[data-tab]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.tab === next));
  });
  dialog.querySelectorAll('[data-pane]').forEach((pane) => {
    pane.hidden = pane.dataset.pane !== next;
  });
  return next;
}

export function fillOverview(dialog, world, copy) {
  const table = copy || en;
  dialog.querySelector('.garden-pop').textContent = livingResidentCount(world).toLocaleString('en-US');
  dialog.querySelector('.garden-plants').textContent = plantCount(world).toLocaleString('en-US');
  const list = dialog.querySelector('.garden-traces');
  const traces = overviewTraceHeadlines(world && world.history);
  list.replaceChildren();
  if (!traces.length) {
    const item = document.createElement('li');
    item.textContent = table.historyEmpty;
    list.append(item);
    return;
  }
  for (const headline of traces) {
    if (!headline || headline === 'undefined') continue;
    const item = document.createElement('li');
    item.textContent = headline;
    list.append(item);
  }
  if (!list.children.length) {
    const item = document.createElement('li');
    item.textContent = table.historyEmpty;
    list.append(item);
  }
}

export function fillSettings(dialog, session, audio, copy) {
  const table = copy || en;
  const state = session && session.getState ? session.getState() : {};
  const labelsOn = !!state.worldLabelsVisible;
  const muted = audio && typeof audio.isMuted === 'function' ? audio.isMuted() : state.musicMuted !== false;
  const motionOn = !!state.reducedMotion;
  const pace = state.pace === 2 || state.pace === 3 ? state.pace : 1;

  const labels = dialog.querySelector('.garden-labels');
  labels.setAttribute('aria-pressed', String(labelsOn));
  labels.textContent = labelsOn ? table.labelsVisible : table.labelsHidden;

  const sound = dialog.querySelector('.garden-setting-sound');
  sound.setAttribute('aria-pressed', String(!muted));
  sound.textContent = muted ? table.soundOff : table.soundOn;

  const motion = dialog.querySelector('.garden-motion');
  motion.setAttribute('aria-pressed', String(motionOn));
  motion.textContent = motionOn ? table.motionOn : table.motionOff;

  dialog.querySelectorAll('[data-pace]').forEach((button) => {
    button.setAttribute('aria-pressed', String(Number(button.dataset.pace) === pace));
  });
}

export function fillCouncil(dialog, council, copy) {
  const table = copy || en;
  const host = dialog.querySelector('.garden-council-host');
  if (!host) return;
  if (host.dataset.live === '1' || host.querySelector('.council-session, [data-council]')) return;
  const view = council && typeof council.getView === 'function' ? council.getView() : null;
  host.replaceChildren();
  if (!view) {
    const empty = document.createElement('p');
    empty.className = 'garden-note';
    empty.textContent = table.councilNote;
    host.append(empty);
    return;
  }
  const phase = document.createElement('p');
  phase.className = 'garden-council-phase';
  phase.textContent = table.councilPhase + ' ' + (readable(view.phase) || 'Observe') +
    ' · ' + table.councilCycle + ' ' + (Number.isFinite(view.cycle) ? view.cycle : 0);
  const question = document.createElement('p');
  question.className = 'garden-council-question';
  question.textContent = readable(view.question);
  const transcript = document.createElement('p');
  transcript.className = 'garden-council-transcript';
  transcript.textContent = readable(view.transcript);
  host.append(phase, question, transcript);
}

function settingRow(label, className, value) {
  return '<div class="garden-setting"><span>' + escapeHtml(label) + '</span>' +
    '<button type="button" class="' + className + '" aria-pressed="false">' + escapeHtml(value) + '</button></div>';
}

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
