'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { applyStoneQuarry, validReceipt, CAPACITY, DAILY_LIMIT, FOOD_COST } = require('./stone-quarry');
function fixture() {
  return { chronicle: { day: 10 }, map: { regions: [{ id: 'quarry', biome: 'stone-meadow', discoveredDay: 7 }] },
    citizens: [{ id: 'miner', profession: 'miner', alive: true }],
    economy: { resources: { food: 30, wood: 4, stone: 0 } } };
}
test('stone is conserved: taken from one finite quarry and paid for with food', () => {
  const world = fixture();
  const receipt = applyStoneQuarry(world);
  assert.equal(receipt.status, 'quarried');
  assert.equal(receipt.quarried, DAILY_LIMIT);
  assert.equal(receipt.actorId, 'miner');
  assert.equal(world.quarryStock.stock, CAPACITY - DAILY_LIMIT);
  assert.equal(world.economy.resources.stone, DAILY_LIMIT);
  assert.equal(world.economy.resources.food, 30 - FOOD_COST);
  assert.equal(receipt.spentFood, FOOD_COST);
  assert.equal(receipt.before.stock - receipt.after.stock, receipt.after.stone - receipt.before.stone);
  assert.equal(validReceipt(receipt, 10), true);
  const saved = JSON.parse(JSON.stringify(world));
  assert.deepEqual(applyStoneQuarry(saved), receipt);
  assert.deepEqual(saved, world, 'a same-day replay cannot quarry twice');
});
test('the quarry is finite: it runs out and never regrows or reopens', () => {
  const world = fixture();
  let taken = 0;
  for (let day = 10; day < 60; day++) {
    world.chronicle.day = day;
    world.economy.resources.stone = 0;
    const receipt = applyStoneQuarry(world);
    taken += receipt.quarried;
    assert.equal(validReceipt(receipt, day), true, 'day ' + day + ' receipt');
    assert.ok(world.quarryStock.stock >= 0);
  }
  assert.equal(taken, CAPACITY);
  assert.equal(world.quarryStock.stock, 0);
  world.chronicle.day = 60;
  world.economy.resources.stone = 0;
  world.map.regions.push({ id: 'other', biome: 'stone-meadow', discovered: true });
  const food = world.economy.resources.food;
  const receipt = applyStoneQuarry(world);
  assert.equal(receipt.status, 'exhausted');
  assert.equal(receipt.quarried, 0);
  assert.equal(receipt.spentFood, 0);
  assert.equal(world.economy.resources.food, food);
  assert.equal(world.quarryStock.regionId, 'quarry');
  assert.equal(world.quarryStock.stock, 0);
  assert.equal(validReceipt(receipt, 60), true);
});
test('a quarrying trip costs one food and is blocked without it', () => {
  const world = fixture();
  world.economy.resources.food = FOOD_COST - 1;
  const receipt = applyStoneQuarry(world);
  assert.equal(receipt.status, 'blocked');
  assert.equal(receipt.quarried, 0);
  assert.equal(world.economy.resources.stone, 0);
  assert.equal(world.economy.resources.food, FOOD_COST - 1);
  assert.equal(world.quarryStock.stock, CAPACITY);
  assert.equal(validReceipt(receipt, 10), true);
  const paid = fixture();
  applyStoneQuarry(paid);
  assert.equal(paid.economy.resources.food, 30 - FOOD_COST);
  const forged = structuredClone(paid.stoneQuarry);
  forged.spentFood = 0;
  assert.equal(validReceipt(forged, 10), false, 'a quarried receipt must record its food cost');
  const zero = structuredClone(paid.stoneQuarry);
  zero.quarried = 0;
  assert.equal(validReceipt(zero, 10), false, 'a quarried receipt must move stone');
});
test('resting and blocked receipts are valid only when no stone moved', () => {
  const world = fixture();
  world.economy.resources.stone = 6;
  const rest = applyStoneQuarry(world);
  assert.equal(rest.status, 'resting');
  assert.equal(validReceipt(rest, 10), true);
  const moved = structuredClone(rest);
  moved.quarried = 1;
  assert.equal(validReceipt(moved, 10), false);
});
