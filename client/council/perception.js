/**
 * Council civic view. Only counted day, stores, wars, and threats enter.
 * Visitor identity, chat, omens, and narrative directors stay out.
 */

function finiteCount(value) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : null;
}

function livingCount(items) {
  if (!Array.isArray(items)) return 0;
  let n = 0;
  for (const item of items) {
    if (item && item.active !== false && item.alive !== false && item.fell !== true) n += 1;
  }
  return n;
}

/**
 * @param {object} world
 * @returns {{ day: number, food: number|null, wood: number|null, wars: number, threats: number, reserveWood?: number|null }}
 */
export function observe(world) {
  const source = world && typeof world === 'object' ? world : {};
  const economy = source.economy && typeof source.economy === 'object' ? source.economy : {};
  const resources = economy.resources && typeof economy.resources === 'object' ? economy.resources : {};
  const rawDay = finiteCount(source.chronicle && source.chronicle.day);
  const view = {
    day: rawDay || 1,
    food: finiteCount(resources.food),
    wood: finiteCount(resources.wood),
    wars: livingCount(source.wars),
    threats: livingCount(source.threats)
  };
  if (Object.prototype.hasOwnProperty.call(economy, 'repairReserveWood')) {
    view.reserveWood = finiteCount(economy.repairReserveWood);
  }
  return view;
}

/**
 * @param {{ day: number, food: number|null, wood: number|null, wars: number, threats: number, reserveWood?: number|null }} view
 * @returns {string}
 */
export function describe(view) {
  const food = view.food === null ? 'unknown' : view.food;
  const wood = view.wood === null ? 'unknown' : view.wood;
  let text = 'Day ' + view.day + ': ' + view.wars + ' active conflicts; ' +
    view.threats + ' frontier warnings; food ' + food + '; wood ' + wood;
  if (Object.prototype.hasOwnProperty.call(view, 'reserveWood')) {
    text += '; repair reserve ' + (view.reserveWood === null ? 'unknown' : view.reserveWood);
  }
  return text + '.';
}
