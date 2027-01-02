/**
 * Pure history display helpers. They never concatenate a missing field.
 */

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function readableString(value) {
  return typeof value === 'string' && value.trim() !== '' ? value : '';
}

function recentEntries(history) {
  return Array.isArray(history) ? history.slice(-3).reverse() : [];
}

function eventsOf(entry) {
  return isRecord(entry) && Array.isArray(entry.events) ? entry.events : [];
}

function eventHeadline(event) {
  if (!isRecord(event)) return '';
  return typeof event.headline === 'string' ? event.headline : '';
}

function findRecentRow(history, match, labelPrefix) {
  for (const entry of recentEntries(history)) {
    const event = eventsOf(entry).find((item) => isRecord(item) && match(item));
    if (!event) continue;
    const day = isRecord(entry) && entry.day != null ? entry.day : '';
    return { label: labelPrefix + day, text: eventHeadline(event) };
  }
  return null;
}

/**
 * Display text for one history row.
 * Prefers a string headline, then text. Object headlines fall through.
 * Missing fields stay readable. Never returns the string 'undefined'.
 *
 * @param {import('../types.js').HistoryEntry|Object|null|undefined} entry
 * @returns {string}
 */
export function formatHistoryHeadline(entry) {
  if (entry == null || typeof entry !== 'object') {
    return 'History entry unavailable.';
  }
  const headline = readableString(entry.headline);
  if (headline) return headline;
  const text = readableString(entry.text);
  if (text) return text;
  if (typeof entry.day === 'number' || (typeof entry.day === 'string' && entry.day.trim() !== '')) {
    return 'Day ' + entry.day;
  }
  return 'History entry unavailable.';
}

/** Alias for QA oracle tests that import formatHistoryEntry. */
export const formatHistoryEntry = formatHistoryHeadline;

/**
 * Latest traces for the quiet Overview list.
 *
 * @param {import('../types.js').HistoryEntry[]} history
 * @returns {string[]}
 */
export function latestTraceHeadlines(history) {
  const headlines = [];
  for (const entry of recentEntries(history)) {
    for (const event of eventsOf(entry)) {
      if (!isRecord(event) || typeof event.headline !== 'string') continue;
      if (event.headline.trim() === '') continue;
      headlines.push(event.headline);
      if (headlines.length === 3) return headlines;
    }
  }
  return headlines;
}

/**
 * @param {import('../types.js').HistoryEntry[]} history
 * @returns {{ label: string, text: string }|null}
 */
export function councilReserveRow(history) {
  return findRecentRow(
    history,
    (event) => event.kind === 'council-consequence',
    'Repair reserve · Day ',
  );
}

/**
 * @param {import('../types.js').HistoryEntry[]} history
 * @returns {{ label: string, text: string }|null}
 */
export function constructionRow(history) {
  return findRecentRow(
    history,
    (event) => isRecord(event.construction) && event.construction.type === 'funded-construction-v1',
    'Public work · Day ',
  );
}

/**
 * @param {import('../types.js').HistoryEntry[]} history
 * @returns {{ label: string, text: string }|null}
 */
export function timberHarvestRow(history) {
  return findRecentRow(
    history,
    (event) => isRecord(event.timberHarvest) && event.timberHarvest.type === 'woodland-timber-v1',
    'Woodland · Day ',
  );
}

/**
 * @param {import('../types.js').HistoryEntry[]} history
 * @returns {{ label: string, text: string }|null}
 */
export function foodGatheringRow(history) {
  return findRecentRow(
    history,
    (event) => isRecord(event.foodGathering) && event.foodGathering.type === 'orchard-food-v1',
    'Orchard · Day ',
  );
}

/**
 * @param {import('../types.js').HistoryEntry[]} history
 * @returns {{ label: string, text: string }|null}
 */
export function foodNeedsRow(history) {
  return findRecentRow(
    history,
    (event) => isRecord(event.foodNeeds) && event.foodNeeds.type === 'communal-rations-v1',
    'Rations · Day ',
  );
}

/**
 * Counted story-log rows: orchard, rations, woodland, public work, repair reserve.
 *
 * @param {import('../types.js').HistoryEntry[]} history
 * @returns {{ label: string, text: string }[]}
 */
export function countedHistoryRows(history) {
  return [
    foodGatheringRow(history),
    foodNeedsRow(history),
    timberHarvestRow(history),
    constructionRow(history),
    councilReserveRow(history),
  ].filter((row) => row !== null);
}
