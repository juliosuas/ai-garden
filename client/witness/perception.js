/**
 * Witness view. Spoken lines are counted stores or a fixed attitude.
 * Narrative headlines, visitor text, and development plans stay out.
 * Identity keys select wording only. Unknown keys never throw.
 */

const PHENOMENA = Object.freeze({
  rain: 'Rain crosses the settlement. Wet ground alone does not prove a harvest.',
  eclipse: 'A shadow crosses the sun. The cause has not been established.',
  lightning: 'Lightning flashes over the settlement. Damage needs a separate inspection.',
  comet: 'A comet crosses the sky. Its meaning remains disputed.',
  stars: 'Stars brighten over the settlement. Their pattern proves no promise.',
  festival: 'Music carries between the shelters. A gathering does not settle the disputes.'
});

const RESIDENT_VOICES = Object.freeze({
  codex: 'MEASURE BEFORE BUILDING',
  hermes: 'A RUMOR IS NOT A COUNT',
  openclaw: 'CHECK BEFORE THE JOURNEY',
  claude: 'KEEP THE COST IN MEMORY',
  gemini: 'COMPARE BEFORE CONCLUDING',
  'gpt-5': 'ASK WHAT THE EVIDENCE MEANS',
  mistral: 'PACK ONLY WHAT WE CAN SPARE',
  llama: 'LEAVE ENOUGH FOR TOMORROW'
});

const CRAB_VOICES = Object.freeze({
  'openclaw-001': 'MEASURE THE PATH FIRST',
  'openclaw-002': 'LISTEN BEFORE MOVING',
  'openclaw-003': 'COUNT BEFORE TRADING',
  'openclaw-004': 'RECORD ONLY WHAT WE KNOW',
  'openclaw-005': 'CHECK BEFORE FIRING',
  'openclaw-006': 'PLAN FOR THE RETURN',
  'openclaw-007': 'VERIFY BEFORE WARNING',
  'openclaw-008': 'KEEP THE OLD NAMES',
  'openclaw-009': 'TEST EACH STONE FIRST',
  'openclaw-010': 'HEAR BOTH SIDES FIRST'
});

const CITIZEN_VOICES = Object.freeze({
  builder: 'COUNT BEFORE BUILDING',
  farmer: 'SAVE SEED FOR TOMORROW',
  scholar: 'ASK FOR ANOTHER WITNESS',
  warrior: 'CHECK BEFORE SOUNDING ALARM',
  explorer: 'MARK THE RETURN PATH',
  merchant: 'WEIGH BOTH SIDES OF TRADE',
  healer: 'EXAMINE BEFORE TREATING',
  blacksmith: 'COUNT FUEL BEFORE FIRING',
  miner: 'LEAVE UNSAFE STONE ALONE',
  hunter: 'FOLLOW ONLY CLEAR TRACKS',
  diplomat: 'HEAR THE OTHER ACCOUNT',
  artist: 'LET THE STORY HOLD DOUBT',
  politician: 'HEAR THE COST BEFORE VOTING',
  spy: 'A WHISPER IS NOT PROOF',
  priest: 'A SIGN NEEDS INTERPRETATION',
  ranger: 'LEAVE ROOTS FOR REGROWTH'
});

const MASCOT_VOICES = Object.freeze({
  Jeffrey: 'LEAVE ROOM FOR ROOTS',
  Claude: 'LET THE SOIL REST',
  'GPT-4': 'COMPARE THE TWO ACCOUNTS',
  Gemini: 'PACK FOR THE RETURN',
  Codex: 'MEASURE TWICE BEFORE CUTTING'
});

const CIVIC_VOICES = Object.freeze({ public: 'HEAR BOTH ACCOUNTS FIRST' });

function counted(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}

function known(value) {
  return value === null ? 'unknown' : value;
}

function ownVoice(table, identity) {
  return typeof identity === 'string' && Object.prototype.hasOwnProperty.call(table, identity)
    ? table[identity]
    : 'COUNT BEFORE CLAIMING';
}

function storeSlot(world, identity, salt, voices) {
  const slot = Number.isSafeInteger(salt) ? ((salt % 4) + 4) % 4 : 0;
  if (slot === 3) return ownVoice(voices, identity);
  const key = ['food', 'wood', 'stone'][slot];
  const count = observe(world)[key];
  const value = count === null
    ? 'UNCOUNTED'
    : String(count).length <= 12 ? String(count) : 'RECOUNT NEEDED';
  return key.toUpperCase() + ': ' + value;
}

/** @param {object} world */
export function observe(world) {
  const source = world && typeof world === 'object' ? world : {};
  const day = source.chronicle && source.chronicle.day;
  const stores = source.economy && source.economy.resources ? source.economy.resources : {};
  return {
    day: Number.isSafeInteger(day) && day >= 1 ? day : null,
    food: counted(stores.food),
    wood: counted(stores.wood),
    stone: counted(stores.stone)
  };
}

/** @param {{ day: number|null, food: number|null, wood: number|null, stone: number|null }} view */
export function describe(view) {
  return 'Day ' + known(view.day) + ': the public stores report food ' + known(view.food) +
    '; wood ' + known(view.wood) + '; stone ' + known(view.stone) + '.';
}

/** @param {object} world @param {string} [act] */
export function replyText(world, act) {
  const phenomenon = typeof act === 'string' && Object.prototype.hasOwnProperty.call(PHENOMENA, act)
    ? PHENOMENA[act]
    : '';
  return (phenomenon ? phenomenon + ' ' : '') + describe(observe(world));
}

/** @param {object} world @param {string} identity @param {number} salt */
export function residentLine(world, identity, salt) {
  return storeSlot(world, identity, salt, RESIDENT_VOICES);
}

/** @param {object} world @param {string} identity @param {number} salt */
export function crabLine(world, identity, salt) {
  return storeSlot(world, identity, salt, CRAB_VOICES);
}

/** @param {object} world @param {string} profession @param {number} salt */
export function citizenLine(world, profession, salt) {
  return storeSlot(world, profession, salt, CITIZEN_VOICES);
}

/** @param {object} world @param {string} identity @param {number} salt */
export function mascotLine(world, identity, salt) {
  return storeSlot(world, identity, salt, MASCOT_VOICES);
}

/** @param {object} world @param {number} salt */
export function civicLine(world, salt) {
  return storeSlot(world, 'public', salt, CIVIC_VOICES);
}
