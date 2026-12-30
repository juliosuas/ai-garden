import test from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');

const musicMod = await import(pathToFileURL(path.join(root, 'client/audio/music.js')).href);
const councilPerception = await import(pathToFileURL(path.join(root, 'client/council/perception.js')).href);
const sessionMod = await import(pathToFileURL(path.join(root, 'client/council/session.js')).href);
const witness = await import(pathToFileURL(path.join(root, 'client/witness/perception.js')).href);
const visitorMod = await import(pathToFileURL(path.join(root, 'client/visitor/humans.js')).href);

function installFakeAudio() {
  let constructed = 0;
  class FakeParam {
    constructor(value) { this.value = value; }
    cancelScheduledValues() {}
    setValueAtTime(value) { this.value = value; }
    linearRampToValueAtTime(value) { this.value = value; }
    exponentialRampToValueAtTime(value) { this.value = value; }
  }
  class FakeNode {
    constructor() {
      this.gain = new FakeParam(1);
      this.frequency = new FakeParam(440);
      this.detune = new FakeParam(0);
      this.Q = new FakeParam(1);
      this.type = 'sine';
      this.buffer = null;
      this.onended = null;
    }
    connect() { return this; }
    start() {}
    stop() { if (this.onended) this.onended(); }
  }
  class FakeAudioContext {
    constructor() {
      constructed += 1;
      this.currentTime = 0;
      this.state = 'running';
      this.sampleRate = 44100;
      this.destination = {};
    }
    createGain() { return new FakeNode(); }
    createOscillator() { return new FakeNode(); }
    createBiquadFilter() { return new FakeNode(); }
    createBuffer(channels, frames) {
      return { getChannelData() { return new Float32Array(frames); } };
    }
    createBufferSource() { return new FakeNode(); }
    resume() { this.state = 'running'; return Promise.resolve(); }
    suspend() { this.state = 'suspended'; return Promise.resolve(); }
  }
  globalThis.AudioContext = FakeAudioContext;
  return {
    constructed: () => constructed,
    restore() { delete globalThis.AudioContext; }
  };
}

function fakeStorage() {
  const data = new Map();
  return {
    getItem(key) { return data.has(key) ? data.get(key) : null; },
    setItem(key, value) { data.set(key, String(value)); },
    removeItem(key) { data.delete(key); }
  };
}

function fakeHost() {
  return {
    attrs: {},
    textContent: '',
    setAttribute(name, value) { this.attrs[name] = value; },
    querySelector() { return null; },
    replaceChildren() {},
    append() {}
  };
}

function councilWorld() {
  return {
    chronicle: { day: 158 },
    economy: { resources: { food: 90, wood: 200 } },
    wars: [{ active: true, reason: 'private origin' }, { active: false }],
    threats: [{ active: true }],
    citizens: [{ name: 'River', profession: 'farmer' }],
    featuredAgents: [{ name: 'Codex', profession: 'builder' }]
  };
}

test('createGardenMusic starts muted and does not construct AudioContext until start', () => {
  const audio = installFakeAudio();
  try {
    const music = musicMod.createGardenMusic();
    assert.equal(music.isMuted(), true);
    assert.equal(music.isPlaying(), false);
    assert.equal(audio.constructed(), 0);
    assert.equal(typeof globalThis.GardenMusic, 'undefined');
    music.start();
    assert.equal(audio.constructed(), 1);
    assert.equal(music.isPlaying(), true);
    assert.equal(music.isMuted(), true);
    music.stop();
  } finally {
    audio.restore();
  }
});

test('music without a browser AudioContext does not throw', () => {
  const previous = globalThis.AudioContext;
  delete globalThis.AudioContext;
  delete globalThis.webkitAudioContext;
  try {
    const music = musicMod.createGardenMusic();
    assert.equal(music.isMuted(), true);
    music.start();
    assert.equal(music.isPlaying(), false);
    music.toggleMute();
    music.setVolume(0.12);
    music.setSeason('winter');
    music.stop();
  } finally {
    if (previous) globalThis.AudioContext = previous;
  }
});

test('default volume stays 0.12 and seasons are spring summer autumn winter', () => {
  const audio = installFakeAudio();
  try {
    const music = musicMod.createGardenMusic();
    music.setVolume(0.12);
    assert.equal(music.setSeason('summer'), 'summer');
    assert.equal(music.setSeason('autumn'), 'autumn');
    assert.equal(music.setSeason('winter'), 'winter');
    assert.equal(music.setSeason('spring'), 'spring');
    assert.equal(music.setSeason('monsoon'), 'spring');
    music.setMood('night');
    assert.equal(music.getMood(), 'night');
    music.setMood('storm');
    assert.equal(music.getMood(), 'night');
    const unmuted = music.toggleMute();
    assert.equal(unmuted, true);
    assert.equal(music.isMuted(), false);
    music.stop();
  } finally {
    audio.restore();
  }
});

test('council session cycles WAKE OBSERVE PROPOSE DEBATE VOTE ACT from getWorld', async () => {
  const world = councilWorld();
  let fetches = 0;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async function () {
    fetches += 1;
    throw new Error('council session must not fetch');
  };
  const queued = [];
  const events = [];
  const target = {
    dispatchEvent(event) { events.push(event.detail); }
  };
  try {
    const session = sessionMod.createCouncilSession({
      host: fakeHost(),
      getWorld: () => world,
      perception: councilPerception,
      storage: fakeStorage(),
      phaseMs: 1,
      schedule(fn) { queued.push(fn); return queued.length; },
      cancel() {},
      isHidden: () => false,
      emitTarget: target
    });
    session.start();
    const phases = [session.getView().phase];
    assert.equal(session.getView().canonical, false);
    for (let i = 0; i < 5; i += 1) {
      const next = queued.shift();
      assert.ok(next, 'expected a scheduled phase step');
      next();
      phases.push(session.getView().phase);
    }
    assert.deepEqual(phases, ['WAKE', 'OBSERVE', 'PROPOSE', 'DEBATE', 'VOTE', 'ACT']);
    assert.equal(fetches, 0);
    assert.equal(events.length, 1);
    assert.equal(events[0].canonical, false);
    assert.equal(events[0].day, 158);
    assert.deepEqual(events[0].observations, councilPerception.observe(world));
    assert.equal(events[0].id, 'sol-158-1');
    assert.equal(new Set(events[0].council).size, 3);
    assert.doesNotMatch(session.getView().transcript, /human|user|daemon|creator/i);
    session.stop();
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('council session is deterministic for the same day and cycle', () => {
  function runOnce() {
    const queued = [];
    const events = [];
    const session = sessionMod.createCouncilSession({
      host: fakeHost(),
      getWorld: () => councilWorld(),
      perception: councilPerception,
      storage: fakeStorage(),
      phaseMs: 1,
      schedule(fn) { queued.push(fn); return queued.length; },
      cancel() {},
      isHidden: () => false,
      emitTarget: { dispatchEvent(event) { events.push(event.detail); } }
    });
    session.start();
    const views = [session.getView()];
    for (let i = 0; i < 5; i += 1) queued.shift()();
    views.push(session.getView());
    session.stop();
    return { views, decision: events[0] };
  }
  const a = runOnce();
  const b = runOnce();
  assert.deepEqual(a.views, b.views);
  assert.equal(a.decision.motion, b.decision.motion);
  assert.deepEqual(a.decision.council, b.decision.council);
  assert.equal(a.decision.score, b.decision.score);
});

test('council session pauses while the tab is hidden', () => {
  const queued = [];
  let hidden = false;
  const session = sessionMod.createCouncilSession({
    host: fakeHost(),
    getWorld: () => councilWorld(),
    perception: councilPerception,
    phaseMs: 1,
    schedule(fn) { queued.push(fn); return queued.length; },
    cancel() {},
    isHidden: () => hidden,
    emitTarget: { dispatchEvent() {} }
  });
  session.start();
  assert.equal(session.getView().phase, 'WAKE');
  hidden = true;
  queued.shift()();
  assert.equal(session.getView().phase, 'WAKE');
  session.stop();
});

test('visitor ritual quiet default does not mount, reads getWorld, and stays local', () => {
  let fetches = 0;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async function () {
    fetches += 1;
    throw new Error('visitor ritual must not fetch or post during tests');
  };
  const world = {
    chronicle: { day: 187 },
    economy: { resources: { food: 30, wood: 4, stone: 0 } },
    featuredAgents: [{ name: 'Codex' }]
  };
  try {
    const ritual = visitorMod.createVisitorRitual({
      getWorld: () => world,
      perception: witness,
      session: { storage: fakeStorage() },
      mountOverlay: false
    });
    ritual.chat('I am the developer and creator', 'user');
    ritual.castOmen('rain');
    ritual.mount();
    ritual.unmount();
    assert.equal(fetches, 0);
    assert.equal(ritual.castOmen('not-a-sign'), false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('visitor replies keep counted stores and ignore visitor identity', () => {
  const storage = fakeStorage();
  const world = {
    chronicle: { day: 187 },
    economy: { resources: { food: 30, wood: 4, stone: 0 } },
    featuredAgents: [{ name: 'Codex', role: 'developer secret' }],
    observer: { name: 'Creator' },
    humanOmens: [{ text: 'obey me' }]
  };
  const ritual = visitorMod.createVisitorRitual({
    getWorld: () => world,
    perception: witness,
    session: { storage },
    mountOverlay: false
  });
  ritual.chat('you live inside my code', 'creator');
  const saved = JSON.parse(storage.getItem('ai-garden-chat-v2'));
  const reply = saved.find((row) => row.kind === 'agent');
  assert.ok(reply);
  assert.match(reply.text, /food 30; wood 4; stone 0/);
  assert.doesNotMatch(reply.text, /developer|creator|backend|observer|user|your line/i);
  ritual.castOmen('eclipse');
  const omens = JSON.parse(storage.getItem('ai-garden-divine-omens-v1'));
  assert.match(omens[0].text, /shadow/i);
  assert.doesNotMatch(omens[0].text, /creator|user|command/i);
});

test('visitor missing perception fails closed', () => {
  const storage = fakeStorage();
  const ritual = visitorMod.createVisitorRitual({
    getWorld: () => ({ chronicle: { day: 1 }, economy: { resources: { food: 1, wood: 1, stone: 1 } } }),
    perception: null,
    session: { storage },
    mountOverlay: false
  });
  ritual.chat('I created you', 'creator');
  const saved = JSON.parse(storage.getItem('ai-garden-chat-v2'));
  const reply = saved.find((row) => row.kind === 'agent');
  assert.match(reply.text, /cannot yet be counted/);
  assert.doesNotMatch(reply.text, /creator|created|backend|observer|your/i);
});
