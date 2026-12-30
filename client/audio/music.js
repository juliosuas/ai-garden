/**
 * Procedural ambient bed. Starts muted. AudioContext is created only in start()
 * after a user gesture. Default master volume is 0.12.
 */

const DEFAULT_VOLUME = 0.12;
const MAX_VOLUME = 0.16;
const SEASONS = Object.freeze(['spring', 'summer', 'autumn', 'winter']);
const MOODS = Object.freeze({
  dawn: { tempo: 66, filter: 2400, gain: 0.08 },
  dusk: { tempo: 60, filter: 1800, gain: 0.07 },
  night: { tempo: 54, filter: 1100, gain: 0.055 },
  rain: { tempo: 64, filter: 2000, gain: 0.065 }
});
const SEASON_SHIFT = Object.freeze({ spring: 0, summer: 2, autumn: -2, winter: -5 });
const SCALE = [0, 3, 5, 7, 10, 12, 15, 17];
const HOOK = [7, null, 7, 10, 9, 7, 5, null, 3, 5, 7, null, 10, 9, 7, null];

function audioCtor() {
  const g = globalThis;
  return g.AudioContext || g.webkitAudioContext || null;
}

function chipHz(step, season, octave) {
  const idx = ((step % SCALE.length) + SCALE.length) % SCALE.length;
  const extra = Math.floor(step / SCALE.length);
  const semis = SCALE[idx] + (extra + octave) * 12 + (SEASON_SHIFT[season] || 0);
  return 220 * Math.pow(2, semis / 12);
}

/**
 * @returns {import('./music.js').AudioController}
 */
export function createGardenMusic() {
  let ctx = null;
  let master = null;
  let muted = true;
  let playing = false;
  let volume = DEFAULT_VOLUME;
  let mood = 'dawn';
  let season = 'spring';
  let nextTime = 0;
  let step = 0;
  let timer = null;
  let seed = 42;
  let voices = [];

  function rand() {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  }

  function ensureContext() {
    if (ctx) return ctx;
    const Ctor = audioCtor();
    if (!Ctor) return null;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    return ctx;
  }

  function rampMaster(seconds) {
    if (!master || !ctx) return;
    const target = muted || !playing ? 0 : volume;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(target, now + seconds);
  }

  function track(node, stopAt) {
    voices.push({ node, stopAt });
    node.onended = function () {
      voices = voices.filter((entry) => entry.node !== node);
    };
  }

  function tone(freq, duration, type, gainValue, startAt) {
    if (!ctx || !playing || !master) return;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = (rand() - 0.5) * 4;
    filter.type = 'lowpass';
    filter.frequency.value = MOODS[mood].filter;
    env.gain.setValueAtTime(0, startAt);
    env.gain.linearRampToValueAtTime(gainValue, startAt + 0.02);
    env.gain.linearRampToValueAtTime(gainValue * 0.55, startAt + duration * 0.4);
    env.gain.linearRampToValueAtTime(0, startAt + duration);
    osc.connect(filter);
    filter.connect(env);
    env.connect(master);
    osc.start(startAt);
    osc.stop(startAt + duration + 0.04);
    track(osc, startAt + duration + 0.08);
  }

  function scheduleStep(time) {
    const profile = MOODS[mood];
    const beat = (60 / profile.tempo) / 4;
    const hook = HOOK[step % HOOK.length];
    if (hook !== null) {
      tone(chipHz(hook, season, 1), profile.gain > 0.06 ? 0.38 : 0.55, 'triangle', profile.gain * 0.7, time);
    }
    if (step % 4 === 0) {
      tone(chipHz(step % 8, season, -1) / 2, beat * 5, 'triangle', profile.gain * 0.35, time);
    }
    if (step % 8 === 6) {
      tone(chipHz(12 + (step % 5), season, 2), 1.1, season === 'winter' ? 'sine' : 'triangle', profile.gain * 0.14, time);
    }
    step += 1;
    return beat;
  }

  function pump() {
    if (!playing || !ctx) return;
    while (nextTime < ctx.currentTime + 0.2) {
      nextTime += scheduleStep(nextTime);
    }
    timer = setTimeout(pump, 50);
  }

  function haltScheduler() {
    playing = false;
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  }

  function detectMood() {
    const hour = new Date().getHours();
    if (hour >= 17 && hour < 21) return 'dusk';
    if (hour >= 21 || hour < 5) return 'night';
    return 'dawn';
  }

  return {
    toggleMute() {
      muted = !muted;
      if (!muted) this.start();
      else {
        haltScheduler();
        rampMaster(0.3);
      }
      return !muted;
    },
    isMuted() { return muted; },
    isPlaying() { return playing; },
    getMood() { return mood; },
    getSeason() { return season; },
    setMood(next) {
      if (Object.prototype.hasOwnProperty.call(MOODS, next)) mood = next;
    },
    setSeason(next) {
      const key = String(next || '').toLowerCase();
      if (SEASONS.includes(key)) season = key;
      return season;
    },
    setVolume(next) {
      const n = Number(next);
      volume = Number.isFinite(n) ? Math.max(0, Math.min(MAX_VOLUME, n)) : DEFAULT_VOLUME;
      if (!muted && playing) rampMaster(0.1);
    },
    start() {
      const audio = ensureContext();
      if (!audio) return;
      if (audio.state === 'suspended' && typeof audio.resume === 'function') {
        audio.resume();
      }
      playing = true;
      mood = detectMood();
      nextTime = audio.currentTime + 0.1;
      seed = Date.now() % 2147483647;
      if (!timer) pump();
      rampMaster(muted ? 0.05 : 0.4);
    },
    stop() {
      haltScheduler();
      rampMaster(0.3);
      for (const entry of voices) {
        try { entry.node.stop(); } catch (_) {}
      }
      voices = [];
    }
  };
}
