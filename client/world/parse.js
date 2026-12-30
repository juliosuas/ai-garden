/**
 * Boundary parse for untrusted world JSON.
 * After this module returns, callers trust WorldSnapshot and HistoryEntry.
 */

import { villageStructures } from './structure-defs.js';

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function asRecord(value, fallback) {
  return isRecord(value) ? value : fallback;
}

function asString(value) {
  return typeof value === 'string' ? value : '';
}

function trimmedString(value) {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : '';
}

function asNumber(value, fallback) {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function asInteger(value, fallback) {
  const n = asNumber(value, fallback);
  return Number.isInteger(n) ? n : Math.trunc(n);
}

function copyJson(value) {
  if (value === undefined) return undefined;
  return structuredClone(value);
}

function freezeDeep(value) {
  if (value === null || typeof value !== 'object' || Object.isFrozen(value)) {
    return value;
  }
  if (Array.isArray(value)) {
    for (const item of value) freezeDeep(item);
  } else {
    for (const key of Object.keys(value)) freezeDeep(value[key]);
  }
  return Object.freeze(value);
}

function parseHistoryEvent(raw) {
  const source = isRecord(raw) ? raw : {};
  const event = {
    id: asString(source.id),
    kind: asString(source.kind),
    headline: typeof source.headline === 'string' ? source.headline : '',
    refs: asArray(source.refs).filter((item) => typeof item === 'string'),
  };
  if (isRecord(source.construction)) event.construction = copyJson(source.construction);
  if (isRecord(source.timberHarvest)) event.timberHarvest = copyJson(source.timberHarvest);
  if (isRecord(source.foodGathering)) event.foodGathering = copyJson(source.foodGathering);
  if (isRecord(source.foodNeeds)) event.foodNeeds = copyJson(source.foodNeeds);
  return event;
}

function historyHeadline(raw, events) {
  const direct = trimmedString(raw.headline);
  if (direct) return direct;
  for (const event of events) {
    const nested = trimmedString(event.headline);
    if (nested) return nested;
  }
  const text = trimmedString(raw.text);
  if (text) return text;
  return '';
}

/**
 * Parse one history row. `headline` is always a string.
 *
 * @param {unknown} raw
 * @returns {import('../types.js').HistoryEntry}
 */
export function parseHistoryEntry(raw) {
  const source = isRecord(raw) ? raw : {};
  const events = asArray(source.events).map(parseHistoryEvent);
  const dayValue = asInteger(source.day, 0);
  const entry = {
    day: dayValue >= 0 ? dayValue : 0,
    headline: historyHeadline(source, events),
    events,
    timestamp: asString(source.timestamp),
  };
  if (typeof source.text === 'string') entry.text = source.text;
  if (typeof source.agent === 'string') entry.agent = source.agent;
  if (typeof source.author === 'string') entry.author = source.author;
  return entry;
}

function parseObjectList(value) {
  return asArray(value).filter(isRecord).map((item) => copyJson(item));
}

function parseStructuresBuilt(value) {
  return asArray(value).map((item) => {
    if (typeof item === 'string') return item;
    if (isRecord(item)) return copyJson(item);
    return String(item);
  });
}

function rebuildStructures(structuresBuilt, rawStructures, plantCount) {
  const village = villageStructures(structuresBuilt, plantCount);
  if (village.length > 0) return village;
  const existing = parseObjectList(rawStructures);
  if (existing.length > 0) return existing;
  return structuresBuilt.map((item) => (typeof item === 'string' ? { id: item } : copyJson(item)));
}

function parseFeaturedAgents(value) {
  if (Array.isArray(value)) return parseObjectList(value);
  if (isRecord(value)) return copyJson(value);
  return [];
}

function parseEconomy(value) {
  const source = asRecord(value, {});
  const resources = asRecord(source.resources, {});
  const economy = copyJson(source);
  economy.resources = {
    food: asNumber(resources.food, 0),
    wood: asNumber(resources.wood, 0),
    stone: asNumber(resources.stone, 0),
    gold: asNumber(resources.gold, 0),
    ...copyJson(resources),
  };
  economy.resources.food = asNumber(economy.resources.food, 0);
  economy.resources.wood = asNumber(economy.resources.wood, 0);
  economy.resources.stone = asNumber(economy.resources.stone, 0);
  economy.resources.gold = asNumber(economy.resources.gold, 0);
  return economy;
}

function parseChronicle(value, day) {
  const source = asRecord(value, {});
  return {
    ...copyJson(source),
    day,
    born: asNumber(source.born, 0),
    died: asNumber(source.died, 0),
    battles: asNumber(source.battles, 0),
    structures: asNumber(source.structures, 0),
    warsDeclared: asNumber(source.warsDeclared, 0),
    genesis: asString(source.genesis),
  };
}

function parseDay(raw) {
  const chronicleDay = isRecord(raw.chronicle) ? raw.chronicle.day : undefined;
  const candidate = asInteger(chronicleDay ?? raw.day, 1);
  return candidate >= 1 ? candidate : 1;
}

/**
 * Parse untrusted JSON into a frozen WorldSnapshot.
 *
 * @param {unknown} raw
 * @param {{ shared?: boolean }} [options]
 * @returns {import('../types.js').WorldSnapshot}
 */
export function parseWorldSnapshot(raw, options) {
  const source = isRecord(raw) ? raw : {};
  const day = parseDay(source);
  const structuresBuilt = parseStructuresBuilt(source.structuresBuilt);
  const snapshot = {
    frozen: true,
    day,
    created: asString(source.created),
    history: asArray(source.history).map(parseHistoryEntry),
    plants: parseObjectList(source.plants),
    structuresBuilt,
    structures: rebuildStructures(structuresBuilt, source.structures, asArray(source.plants).length),
    citizens: parseObjectList(source.citizens),
    mascots: parseObjectList(source.mascots),
    factions: parseObjectList(source.factions),
    government: {
      type: isRecord(source.government) ? source.government.type ?? null : null,
      leader: isRecord(source.government) ? source.government.leader ?? null : null,
      ...(isRecord(source.government) ? copyJson(source.government) : {}),
    },
    chronicle: parseChronicle(source.chronicle, day),
    economy: parseEconomy(source.economy),
    threats: parseObjectList(source.threats),
    wars: parseObjectList(source.wars),
    events: parseObjectList(source.events),
    agentActions: parseObjectList(source.agentActions),
    crabAgents: parseObjectList(source.crabAgents),
    crabActions: parseObjectList(source.crabActions),
    featuredAgents: parseFeaturedAgents(source.featuredAgents),
    civilizationView: isRecord(source.civilizationView) ? copyJson(source.civilizationView) : null,
    map: isRecord(source.map) ? copyJson(source.map) : null,
    societyDirector: isRecord(source.societyDirector) ? copyJson(source.societyDirector) : null,
    gameWonderAgent: isRecord(source.gameWonderAgent) ? copyJson(source.gameWonderAgent) : null,
    weeklyNarrativeDirector: isRecord(source.weeklyNarrativeDirector)
      ? copyJson(source.weeklyNarrativeDirector)
      : null,
    landscapeEvents: parseObjectList(source.landscapeEvents),
    convivenciaEvents: parseObjectList(source.convivenciaEvents),
    agentMarks: parseObjectList(source.agentMarks),
    milestones: parseObjectList(source.milestones),
    wishes: asNumber(source.wishes, 0),
    totalVisits: asNumber(source.totalVisits, 0),
    shared: options?.shared === true,
  };
  snapshot.government.type = snapshot.government.type ?? null;
  snapshot.government.leader = snapshot.government.leader ?? null;
  return freezeDeep(snapshot);
}
