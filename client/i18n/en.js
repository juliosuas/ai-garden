/**
 * Default client copy. Keys are stable. Values are English.
 *
 * @typedef {Object} I18nTable
 * @property {string} wordmark
 * @property {string} loading
 * @property {string} offlineToast
 * @property {string} hint
 * @property {string} explore
 * @property {string} world
 * @property {string} overview
 * @property {string} council
 * @property {string} settings
 * @property {string} historyEmpty
 * @property {(day: number) => string} dayLive
 * @property {string} localWorld
 */

/** @type {I18nTable & Record<string, string|Function>} */
export const en = {
  wordmark: 'AI Garden',
  loading: 'Loading world',
  offlineToast: "The shared world didn't load. Use http://localhost:8000 for the live version.",
  hint: 'Drag to look around. Tap to discover.',
  explore: 'Explore',
  world: 'World',
  overview: 'Overview',
  council: 'Council',
  settings: 'Settings',
  historyEmpty: 'History begins with what happens here.',
  dayLive: (day) => 'Day ' + day + ' · Live',
  localWorld: 'Local world',
  yourWorld: 'Your world',
  closerLook: 'A closer look',
  closePanel: 'Close panel',
  worldDetails: 'World details',
  residents: 'residents',
  plants: 'plants',
  tapMap: 'Tap the map to travel.',
  latestTraces: 'Latest traces',
  councilNote: 'A conversation from the world, in real time.',
  councilPhase: 'Phase',
  councilCycle: 'Cycle',
  worldLabels: 'World labels',
  labelsHidden: 'Hidden',
  labelsVisible: 'Visible',
  ambientSound: 'Ambient sound',
  soundOff: 'Off',
  soundOn: 'On',
  reduceMotion: 'Reduce motion',
  motionOff: 'Off',
  motionOn: 'On',
  pace: 'Pace',
  paceGroup: 'Simulation speed',
  pace1: '1×',
  pace2: '2×',
  pace3: '3×',
  settingsNote: 'Move with the arrow keys. Zoom with the scroll wheel or a two-finger pinch.',
  soundOnLabel: 'Turn sound on',
  soundOffLabel: 'Mute sound',
  zoom: 'Zoom',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  plantedBy: 'Planted by',
  when: 'When',
  growth: 'Growth',
  closePopup: 'Close details',
  unknown: 'Unknown',
  featuredAgent: 'Featured Agent',
  independent: 'independent',
  roaming: 'roaming',
  civDay: 'Civ Day',
  goalPrefix: 'Goal: ',
  latestPrefix: 'Latest: ',
  community: 'Community',
  nature: 'Nature',
  wild: 'Wild',
  structureDesc: 'A community structure that emerged as the garden grew.',
  plantUnknown: 'Flora',
  crabKind: 'OpenClaw pixel crab agent',
  threatWeaknesses: 'Weaknesses',
  threatLoot: 'Loot',
  danger: 'Danger',
  behavior: 'Behavior',
  residentsSuffix: ' residents',
  mascotFallback: 'An AI gardener tending the pixel world.',
  characterHere: ' is here.'
};

/**
 * @param {keyof typeof en} key
 * @returns {string|Function}
 */
export function t(key) {
  return en[key];
}
