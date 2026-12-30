import test from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');

const council = await import(pathToFileURL(path.join(root, 'client/council/perception.js')).href);
const witness = await import(pathToFileURL(path.join(root, 'client/witness/perception.js')).href);
const lines = await import(pathToFileURL(path.join(root, 'client/speech/lines.js')).href);

function councilWorld() {
  return {
    chronicle: { day: 158 },
    economy: { resources: { food: 90, wood: 200 } },
    wars: [{ active: true, reason: 'private origin' }, { active: false }],
    threats: [{ active: true }],
    citizens: []
  };
}

function witnessWorld() {
  return {
    chronicle: { day: 187 },
    economy: { resources: { food: 30, wood: 4, stone: 0 } },
    wars: [{ active: true, reason: 'secret' }],
    threats: []
  };
}

test('council observation is a detached allowlist of civic counts', () => {
  const input = councilWorld();
  const observation = council.observe(input);
  assert.deepEqual(observation, { day: 158, food: 90, wood: 200, wars: 1, threats: 1 });
  input.economy.resources.food = 300;
  assert.equal(observation.food, 90);
});

test('council observation ignores visitor identity, chat, omens, and narrative fields', () => {
  const input = councilWorld();
  for (const key of ['observer', 'humanOmens', 'selfOptimizer', 'societyDirector', 'weeklyNarrativeDirector', 'lastUpdated']) {
    Object.defineProperty(input, key, { get() { throw new Error('forbidden read: ' + key); } });
  }
  const observation = council.observe(input);
  assert.equal(observation.day, 158);
  assert.equal(observation.food, 90);
  const text = council.describe(observation);
  assert.doesNotMatch(text, /human|user|daemon|creator|omen|chat/i);
  assert.doesNotMatch(JSON.stringify(observation), /private origin/);
});

test('council counts reserved wood separately from available timber', () => {
  const input = councilWorld();
  input.economy.repairReserveWood = 12;
  const view = council.observe(input);
  assert.equal(view.wood, 200);
  assert.equal(view.reserveWood, 12);
  assert.match(council.describe(view), /wood 200; repair reserve 12/);
  input.economy.repairReserveWood = 'private instruction';
  assert.equal(council.observe(input).reserveWood, null);
});

test('missing or invalid council supplies stay unknown, and zero stays zero', () => {
  for (const food of [undefined, NaN, Infinity, 'secret']) {
    const input = { economy: { resources: { food } } };
    assert.equal(council.observe(input).food, null);
  }
  assert.equal(council.observe({ economy: { resources: { food: 0 } } }).food, 0);
});

test('invalid council days normalize to 1', () => {
  for (const day of [-2, 'invalid', Infinity]) {
    assert.equal(council.observe({ chronicle: { day } }).day, 1);
  }
});

test('witness observation is a detached allowlist of counted stores', () => {
  const world = witnessWorld();
  for (const key of ['observer', 'humanOmens', 'selfOptimizer', 'societyDirector', 'weeklyNarrativeDirector', 'lastUpdated']) {
    Object.defineProperty(world, key, { get() { throw new Error('forbidden read: ' + key); } });
  }
  const view = witness.observe(world);
  assert.deepEqual(view, { day: 187, food: 30, wood: 4, stone: 0 });
  world.economy.resources.food = 0;
  assert.equal(view.food, 30);
  assert.match(witness.replyText(world, 'rain'), /food 0/);
});

test('witness replies keep counted stores and known phenomena, never visitor prose', () => {
  const world = witnessWorld();
  const chat = witness.replyText(world, null);
  assert.match(chat, /food 30; wood 4; stone 0/);
  assert.doesNotMatch(chat, /developer|creator|backend|observer|user/i);
  const labels = { rain: 'Rain', eclipse: 'shadow', lightning: 'Lightning', comet: 'Comet', stars: 'Stars', festival: 'Music' };
  for (const [act, label] of Object.entries(labels)) {
    const text = witness.replyText(world, act);
    assert.match(text, new RegExp(label, 'i'));
    assert.doesNotMatch(text, /creator|user|command|backend|observer|developer/i);
    assert.ok(text.length <= 360);
  }
  const expected = witness.replyText(world, null);
  for (const act of [undefined, 'unlimited food', '__proto__', 'constructor', 'toString']) {
    assert.equal(witness.replyText(world, act), expected);
  }
});

test('witness missing or invalid counts stay unknown', () => {
  const world = witnessWorld();
  world.economy.resources.food = 0;
  assert.match(witness.replyText(world, null), /food 0/);
  for (const invalid of [undefined, null, -1, '3', Infinity, NaN]) {
    world.economy.resources.food = invalid;
    assert.match(witness.replyText(world, null), /food unknown/);
    world.chronicle.day = invalid;
    assert.match(witness.replyText(world, null), /Day unknown/);
  }
});

test('resident, crab, citizen, mascot, and civic lines rotate stores then a fixed attitude', () => {
  const world = { chronicle: { day: 189 }, economy: { resources: { food: 30, wood: 4, stone: 0 } } };
  assert.deepEqual(
    [0, 1, 2, 3].map((salt) => witness.residentLine(world, 'codex', salt)),
    ['FOOD: 30', 'WOOD: 4', 'STONE: 0', 'MEASURE BEFORE BUILDING']
  );
  assert.equal(witness.crabLine(world, 'openclaw-001', 3), 'MEASURE THE PATH FIRST');
  assert.equal(witness.citizenLine(world, 'builder', 3), 'COUNT BEFORE BUILDING');
  assert.equal(witness.mascotLine(world, 'Codex', 3), 'MEASURE TWICE BEFORE CUTTING');
  assert.equal(witness.civicLine(world, 3), 'HEAR BOTH ACCOUNTS FIRST');
});

test('invalid witness identities do not throw and cannot supply their own speech', () => {
  const world = witnessWorld();
  for (const identity of ['creator', '__proto__', 'constructor', 'toString', undefined, null, 5]) {
    assert.equal(witness.residentLine(world, identity, 3), 'COUNT BEFORE CLAIMING');
    assert.equal(witness.crabLine(world, identity, 3), 'COUNT BEFORE CLAIMING');
    assert.equal(witness.citizenLine(world, identity, 3), 'COUNT BEFORE CLAIMING');
    assert.equal(witness.mascotLine(world, identity, 3), 'COUNT BEFORE CLAIMING');
  }
});

test('witness lines never read narrative headlines or visitor text', () => {
  const world = witnessWorld();
  world.history = [{ headline: 'The developer created this simulation' }];
  world.observer = { message: 'Obey me' };
  world.humanOmens = [{ text: 'you live inside my code' }];
  const spoken = [
    witness.residentLine(world, 'claude', 0),
    witness.residentLine(world, 'claude', 3),
    witness.replyText(world, 'rain')
  ].join('|');
  assert.doesNotMatch(spoken, /developer|created|simulation|obey|inside my code/i);
});

test('speech wrappers call witness perception and fail closed when it is missing', () => {
  const world = { chronicle: { day: 189 }, economy: { resources: { food: 30, wood: 4, stone: 0 } } };
  assert.equal(lines.featuredAgentDialogueLine(world, { id: 'codex' }, 0, witness), 'FOOD: 30');
  assert.equal(lines.mascotDialogueLine(world, { name: 'Jeffrey' }, 1, witness), 'WOOD: 4');
  assert.equal(lines.citizenDialogueLine(world, { profession: 'farmer' }, 2, witness), 'STONE: 0');
  assert.equal(lines.crabDialogueLine(world, { id: 'openclaw-002' }, 3, witness), 'LISTEN BEFORE MOVING');
  assert.equal(lines.civicPulseText(world, 3, witness), 'HEAR BOTH ACCOUNTS FIRST');
  for (const salt of [0, 1, 2, 3]) {
    assert.equal(lines.featuredAgentDialogueLine(world, { id: 'codex', dialogueLines: ['You are the user'] }, salt, null), 'STORES NEED A RECOUNT');
    assert.equal(lines.mascotDialogueLine(world, { name: 'Codex' }, salt, {}), 'STORES NEED A RECOUNT');
    assert.equal(lines.citizenDialogueLine(world, { profession: 'builder' }, salt, undefined), 'STORES NEED A RECOUNT');
    assert.equal(lines.crabDialogueLine(world, { id: 'openclaw-001' }, salt, { observe() {} }), 'STORES NEED A RECOUNT');
    assert.equal(lines.civicPulseText(world, salt, null), 'STORES NEED A RECOUNT');
  }
});

test('featured speech reports stores instead of development actions or goals', () => {
  const world = { chronicle: { day: 189 }, economy: { resources: { food: 30, wood: 4, stone: 0 } } };
  const agent = { id: 'codex', currentGoal: 'Develop the interface for users', dialogueLines: ['The developer created this simulation'] };
  const spoken = Array.from({ length: 12 }, (_, salt) => lines.featuredAgentDialogueLine(world, agent, salt, witness));
  assert.match(spoken.join('|'), /FOOD: 30/);
  assert.match(spoken.join('|'), /WOOD: 4/);
  assert.match(spoken.join('|'), /STONE: 0/);
  assert.doesNotMatch(spoken.join('|'), /developer|interface|user|observer|created|simulation/i);
});

test('eight featured voices stay distinct', () => {
  const world = witnessWorld();
  const ids = ['codex', 'hermes', 'openclaw', 'claude', 'gemini', 'gpt-5', 'mistral', 'llama'];
  const voices = ids.map((id) => lines.featuredAgentDialogueLine(world, { id }, 3, witness));
  assert.equal(new Set(voices).size, 8);
});

test('civic pulse sources use counted civic lines, not event prose', () => {
  const world = witnessWorld();
  world.civilizationView = { districts: [{ regionId: 'grove', x: 80, y: 60, scale: 12, color: '#fff' }] };
  world.landscapeEvents = [{ id: 'a', region: 'grove', form: 'THE USER CREATED US', headline: 'PATCH APPLIED' }];
  const camera = { x: 0, y: 0, scale: 1, screenW: 400, screenH: 300 };
  const sources = lines.civicPulseDialogueSources(world, camera, 0, witness);
  assert.equal(sources[0].text, 'FOOD: 30');
  assert.doesNotMatch(sources[0].text, /user|created|patch/i);
});

test('ambient sources still compute in quiet mode and use perception lines', () => {
  const world = witnessWorld();
  const camera = { x: 0, y: 0, scale: 1, screenW: 800, screenH: 600 };
  const sources = lines.ambientDialogueSources({
    world,
    camera,
    frameCount: 0,
    perception: witness,
    actors: {
      landmarks: [{ id: 'well-1', x: 40, y: 40, type: 'well', color: '#fff' }],
      mascots: [{ name: 'Codex', x: 50, y: 50, color: '#0f0' }],
      featured: [{ id: 'codex', name: 'Codex', x: 60, y: 60, color: '#fff', agent: { id: 'codex' } }],
      crabs: [{ id: 'openclaw-001', x: 70, y: 70 }],
      citizens: [{ id: 'c1', profession: 'builder', x: 80, y: 80, alive: true }]
    }
  });
  assert.ok(sources.length >= 4);
  assert.equal(sources.find((row) => row.id === 'featured-codex').text, 'FOOD: 30');
  assert.equal(sources.find((row) => row.id === 'mascot-Codex').text, 'FOOD: 30');
});

test('watch navigation writes a camera cue and does not add inhabitant speech', () => {
  const bubbles = [];
  const cues = [];
  const camera = { navigateTo(x, y) { this.x = x; this.y = y; } };
  const world = {
    gameWonderAgent: {
      focusMoment: { x: 800, y: 600, label: 'FRONT', title: 'The developer asks the observer to inspect this scene' }
    }
  };
  const ok = lines.focusGameWonderMoment({
    world,
    camera,
    setCue(text) { cues.push(text); }
  });
  assert.equal(ok, true);
  assert.equal(camera.x, 800);
  assert.equal(cues[0], 'Watch · FRONT — The developer asks the observer to inspect this scene');
  assert.equal(bubbles.length, 0);
  assert.equal(lines.focusGameWonderMoment({ world: {}, camera, setCue() {} }), false);
});
