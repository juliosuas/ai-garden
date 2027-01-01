'use strict';

// One finite quarry in an already discovered stone meadow. These yields and
// the food cost of a quarrying trip are simulation parameters, not measured
// geology. No new quarry opens when this one is exhausted, and the quarry
// never regrows: every stone taken is gone for good.
const TYPE = 'quarry-stone-v1';
const CAPACITY = 48;
const DAILY_LIMIT = 2;
const STORE_TARGET = 6;
const FOOD_COST = 1;
const counted = value => typeof value === 'number' && Number.isFinite(value) && value >= 0;
function quarryRegion(region, day) {
  return region && typeof region.id === 'string' && region.id && region.biome === 'stone-meadow' &&
    region.discovered !== false &&
    (region.discoveredDay === undefined ||
      (Number.isInteger(region.discoveredDay) && region.discoveredDay >= 0 && region.discoveredDay <= day)) &&
    (region.discovered === true || Number.isInteger(region.discoveredDay));
}
function sourceValid(source, day) {
  return source && source.type === TYPE && typeof source.regionId === 'string' && source.regionId &&
    Number.isInteger(source.establishedDay) && source.establishedDay >= 1 &&
    Number.isInteger(source.lastDay) && source.lastDay >= source.establishedDay && source.lastDay <= day &&
    counted(source.stock) && Number.isInteger(source.stock) && source.stock <= CAPACITY;
}
function validReceipt(r, day) {
  if (!r || r.type !== TYPE || !Number.isInteger(day) || day < 1 || !Number.isInteger(r.day) || r.day < 1 ||
    r.day > day || r.id !== `stone-quarry-${r.day}` || !['quarried', 'resting', 'blocked', 'exhausted'].includes(r.status) ||
    typeof r.reason !== 'string' || typeof r.headline !== 'string' || typeof r.available !== 'boolean' ||
    !Number.isInteger(r.quarried) || r.quarried < 0 || r.quarried > DAILY_LIMIT ||
    r.spentFood !== (r.status === 'quarried' ? FOOD_COST : 0) ||
    !(r.status === 'quarried' ? r.quarried > 0 : r.quarried === 0)) return false;
  const { before, after } = r;
  if (!before || !after) return false;
  for (const key of ['stock', 'stone', 'food']) {
    if (before[key] === null || after[key] === null) {
      if (before[key] !== null || after[key] !== null) return false;
    } else if (!counted(before[key]) || !counted(after[key])) return false;
  }
  if (before.stock !== null && (after.stock !== before.stock - r.quarried ||
    before.stock > CAPACITY || !Number.isInteger(before.stock))) return false;
  if (before.stone !== null && Math.abs(after.stone - before.stone - r.quarried) > 1e-9) return false;
  if (before.food !== null && Math.abs(before.food - after.food - r.spentFood) > 1e-9) return false;
  if (r.status === 'quarried') return typeof r.actorId === 'string' && r.actorId.length > 0 &&
    before.stock !== null && before.stone !== null && before.food !== null &&
    after.stone <= STORE_TARGET && before.food >= FOOD_COST;
  if (r.actorId !== null) return false;
  if (r.status === 'exhausted') return before.stock === 0 && after.stock === 0;
  return true;
}
function applyStoneQuarry(world) {
  const day = (world.chronicle || {}).day;
  const previous = world.stoneQuarry;
  if (!Number.isInteger(day) || day < 1 || (previous && previous.day > day)) return null;
  if (previous && previous.day === day) return previous;
  let source = world.quarryStock;
  if (source && (!sourceValid(source, day) || source.lastDay >= day)) return null;
  const regions = (world.map || {}).regions || [];
  if (!source) {
    const region = regions.find(region => quarryRegion(region, day));
    if (region) {
      source = { type: TYPE, regionId: region.id, establishedDay: day, lastDay: day, stock: CAPACITY };
      world.quarryStock = source;
    }
  }
  const resources = (world.economy || {}).resources || {};
  const snapshot = () => ({ stock: source ? source.stock : null,
    stone: counted(resources.stone) ? resources.stone : null,
    food: counted(resources.food) ? resources.food : null });
  const before = snapshot();
  const available = !!(source && regions.some(r => r.id === source.regionId && quarryRegion(r, day)));
  if (source) source.lastDay = day;
  let status = 'blocked';
  let reason = 'No discovered stone meadow could be reached.';
  let quarried = 0;
  let spentFood = 0;
  let actorId = null;
  if (available) {
    const miner = (Array.isArray(world.citizens) ? world.citizens : [])
      .find(c => c && c.alive === true && c.profession === 'miner' && typeof c.id === 'string' && c.id);
    if (source.stock === 0) {
      status = 'exhausted'; reason = 'The quarry is exhausted; no stone remains.';
    } else if (before.stone === null || before.food === null) {
      reason = 'The stone or food stores could not be counted.';
    } else if (before.stone >= STORE_TARGET) {
      status = 'resting'; reason = 'Stone stores are sufficient; the quarry rests.';
    } else if (!miner) {
      reason = 'No living miner could work the quarry.';
    } else if (before.food < FOOD_COST) {
      reason = 'The quarrying party needs one food for its journey.';
    } else {
      quarried = Math.min(DAILY_LIMIT, STORE_TARGET - before.stone, source.stock);
      source.stock -= quarried;
      resources.stone += quarried;
      resources.food -= FOOD_COST;
      spentFood = FOOD_COST;
      actorId = miner.id;
      status = 'quarried';
      reason = 'A miner quarried stone from the finite quarry.';
    }
  }
  const after = snapshot();
  const receipt = { id: `stone-quarry-${day}`, type: TYPE, day, status, reason, available,
    regionId: source ? source.regionId : null, actorId, quarried, spentFood, before, after,
    headline: quarried > 0
      ? `Quarry: ${quarried} stone stored for ${spentFood} food; quarry stock ${after.stock}/${CAPACITY}.`
      : `Quarry: ${reason} Stock ${after.stock === null ? 'unknown' : after.stock + '/' + CAPACITY}.` };
  world.stoneQuarry = receipt;
  return receipt;
}
module.exports = { applyStoneQuarry, validReceipt, sourceValid, quarryRegion, TYPE, CAPACITY, DAILY_LIMIT, STORE_TARGET, FOOD_COST };
