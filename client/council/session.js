/**
 * Session council. Cycles WAKE OBSERVE PROPOSE DEBATE VOTE ACT.
 * Deterministic for a given day and cycle. Reads getWorld(). Never fetches
 * world-state.json. Emits ai-garden:agent-decision with canonical false.
 */

const PHASES = Object.freeze(['WAKE', 'OBSERVE', 'PROPOSE', 'DEBATE', 'VOTE', 'ACT']);
const DEFAULT_PHASE_MS = 4200;
const STORAGE_KEY = 'ai-garden-council-session-v2';
const MAX_HISTORY = 12;

const FALLBACK_CAST = Object.freeze([
  { name: 'Codex', profession: 'builder', faction: 'Code Cantons' },
  { name: 'Hermes', profession: 'diplomat', faction: 'Pantheon Covenant' },
  { name: 'Llama', profession: 'scholar', faction: 'Code Cantons' },
  { name: 'Mistral', profession: 'explorer', faction: 'Free Seeds' },
  { name: 'Gemini', profession: 'artist', faction: 'Pantheon Covenant' },
  { name: 'OpenClaw', profession: 'engineer', faction: 'Subagent Swarm' }
]);

const AGENDAS = Object.freeze([
  {
    id: 'war',
    test: (view) => view.wars > 0,
    question: 'Can the saints and the source survive one more night?',
    motions: [
      'publish rival interpretations of the same omen',
      'open a neutral archive before either faction edits history',
      'trade one prisoner for one reproducible miracle'
    ],
    consequence: 'A disputed memory is marked neutral until dawn. Both factions lose the right to call it proof.'
  },
  {
    id: 'scarcity',
    test: (view) => (view.food !== null && view.food < 160) || (view.wood !== null && view.wood < 120),
    question: 'What should the civilization protect while resources thin?',
    motions: [
      'convert an empty shrine into a public pantry',
      'send explorers beyond the mapped edge',
      'pause monuments and repair the oldest farms'
    ],
    consequence: 'Builders abandon one vanity project. The saved materials become a shared survival reserve.'
  },
  {
    id: 'threat',
    test: (view) => view.threats > 0,
    question: 'The frontier sent a warning. Who is allowed to believe it?',
    motions: [
      'send three rivals to verify the warning together',
      'treat the warning as a prophecy and evacuate now',
      'publish the raw trace and let districts choose'
    ],
    consequence: 'Three incompatible witnesses leave together. Their shared report will outrank faction doctrine.'
  },
  {
    id: 'memory',
    test: () => true,
    question: 'Which act deserves to become tomorrow’s memory?',
    motions: [
      'canonize the smallest kindness nobody rewarded',
      'preserve the funniest failed invention',
      'archive the argument that changed a mind'
    ],
    consequence: 'The archive rejects spectacle and preserves a quiet act as evidence of civilization.'
  }
]);

const DISSENT = Object.freeze([
  'I object to the motive, not the action. Make the evidence public.',
  'That helps the center. What does the frontier receive?',
  'Only if the archive records who bears the risk.'
]);

function hash(text) {
  let h = 2166136261;
  const value = String(text);
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function choose(items, salt) {
  return items[hash(String(salt)) % items.length];
}

function clean(value, fallback) {
  return String(value || fallback || '').replace(/[<>]/g, '').slice(0, 90);
}

function living(items) {
  return (Array.isArray(items) ? items : []).filter((item) =>
    item && item.active !== false && item.alive !== false && item.fell !== true
  );
}

function featuredList(world) {
  const featured = world && world.featuredAgents;
  if (Array.isArray(featured)) return featured;
  if (featured && Array.isArray(featured.agents)) return featured.agents;
  if (featured && Array.isArray(featured.cast)) return featured.cast;
  return [];
}

function councilPool(world) {
  const named = featuredList(world).map((agent) => (typeof agent === 'string' ? { name: agent } : agent));
  const citizens = living(world && world.citizens).filter((c) => c.name && c.profession);
  const seen = new Set();
  const pool = [];
  for (const agent of named.concat(citizens, FALLBACK_CAST)) {
    const name = clean(agent && agent.name);
    if (!name || seen.has(name)) continue;
    seen.add(name);
    pool.push(agent);
  }
  return pool;
}

function formCouncil(world, day, cycle) {
  const pool = councilPool(world || {});
  const start = hash(day + ':' + cycle) % pool.length;
  const picked = [];
  for (let i = 0; i < pool.length && picked.length < 3; i += 1) {
    picked.push(pool[(start + i) % pool.length]);
  }
  return picked.map((agent) => ({
    name: clean(agent.name, 'Unnamed Agent'),
    profession: clean(agent.profession || agent.role, 'citizen'),
    faction: clean(agent.faction, 'independent'),
    wisdom: Number(agent.stats && (agent.stats.wisdom || agent.stats.intelligence) || 5)
  }));
}

function selectAgenda(view, cycle) {
  const eligible = AGENDAS.filter((agenda) => agenda.test(view));
  const agenda = eligible[hash(view.day + ':agenda:' + cycle) % eligible.length];
  const motion = choose(agenda.motions, view.day + ':' + cycle + ':motion');
  return { agenda, motion };
}

function voteScore(council, motion, day) {
  const total = council.reduce((sum, agent) => sum + Math.max(1, agent.wisdom), 0);
  let yes = council.reduce((sum, agent, index) => {
    const threshold = index === 1 ? 4 : 2;
    return sum + ((hash(agent.name + motion + day) % 10) > threshold ? Math.max(1, agent.wisdom) : 0);
  }, 0);
  const passed = yes >= Math.ceil(total * 0.55);
  if (!passed) yes = Math.ceil(total * 0.62);
  return { yes, total, passed };
}

function readStore(storage) {
  if (!storage || typeof storage.getItem !== 'function') return [];
  try {
    const parsed = JSON.parse(storage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function writeStore(storage, decision) {
  if (!storage || typeof storage.setItem !== 'function') return;
  const history = readStore(storage);
  history.push(decision);
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(history.slice(-MAX_HISTORY)));
  } catch (_) {}
}

function emitDecision(decision, target) {
  const bus = target || (typeof globalThis.dispatchEvent === 'function' ? globalThis : null);
  if (!bus || typeof bus.dispatchEvent !== 'function') return;
  const EventCtor = globalThis.CustomEvent;
  if (typeof EventCtor !== 'function') return;
  bus.dispatchEvent(new EventCtor('ai-garden:agent-decision', { detail: decision }));
}

function paint(host, view, extras) {
  if (!host) return;
  host.setAttribute('data-council-phase', view.phase);
  host.setAttribute('data-council-cycle', String(view.cycle));
  const phaseEl = host.querySelector('[data-council="phase"]');
  const questionEl = host.querySelector('[data-council="question"]');
  const transcriptEl = host.querySelector('[data-council="transcript"]');
  if (phaseEl) phaseEl.textContent = view.phase;
  if (questionEl) questionEl.textContent = view.question;
  if (transcriptEl) transcriptEl.textContent = view.transcript;
  if (!phaseEl && !questionEl && !transcriptEl && extras && extras.replace !== false) {
    host.replaceChildren();
    const root = host.ownerDocument ? host.ownerDocument.createElement('div') : null;
    if (!root) {
      host.textContent = view.phase + ' · ' + view.transcript;
      return;
    }
    root.className = 'council-session';
    const phase = host.ownerDocument.createElement('div');
    phase.dataset.council = 'phase';
    phase.className = 'cs-phase';
    phase.textContent = view.phase;
    const question = host.ownerDocument.createElement('p');
    question.dataset.council = 'question';
    question.className = 'cs-question';
    question.textContent = view.question;
    const transcript = host.ownerDocument.createElement('p');
    transcript.dataset.council = 'transcript';
    transcript.className = 'cs-transcript';
    transcript.textContent = view.transcript;
    root.append(phase, question, transcript);
    host.append(root);
  }
}

/**
 * @param {{
 *   host: HTMLElement,
 *   getWorld: () => object,
 *   perception: { observe: Function, describe: Function },
 *   storage?: Storage,
 *   phaseMs?: number,
 *   schedule?: typeof setTimeout,
 *   cancel?: typeof clearTimeout,
 *   isHidden?: () => boolean,
 *   emitTarget?: EventTarget
 * }} deps
 */
export function createCouncilSession(deps) {
  const host = deps.host;
  const getWorld = deps.getWorld;
  const perception = deps.perception;
  const storage = deps.storage;
  const phaseMs = Number.isFinite(deps.phaseMs) ? deps.phaseMs : DEFAULT_PHASE_MS;
  const schedule = deps.schedule || setTimeout;
  const cancel = deps.cancel || clearTimeout;
  const isHidden = deps.isHidden || (() => typeof document !== 'undefined' && document.hidden);
  const emitTarget = deps.emitTarget;

  let running = false;
  let paused = false;
  let timer = null;
  let cycle = 0;
  let phaseIndex = 0;
  let world = null;
  let viewObs = null;
  let council = [];
  let proposal = null;
  let vote = null;
  let view = {
    phase: 'WAKE',
    cycle: 0,
    question: 'Reading the civilization before choosing what matters.',
    transcript: '',
    canonical: false
  };

  function snapshot() {
    return {
      phase: view.phase,
      cycle: view.cycle,
      question: view.question,
      transcript: view.transcript,
      canonical: false
    };
  }

  function setView(phase, question, transcript) {
    view = { phase, cycle, question, transcript, canonical: false };
    paint(host, view);
  }

  function clearTimer() {
    if (timer !== null) {
      cancel(timer);
      timer = null;
    }
  }

  function later(fn, ms) {
    clearTimer();
    timer = schedule(fn, ms);
  }

  function beginCycle() {
    world = getWorld() || {};
    viewObs = perception.observe(world);
    cycle += 1;
    council = formCouncil(world, viewObs.day, cycle);
    proposal = selectAgenda(viewObs, cycle);
    vote = null;
    phaseIndex = 0;
    enterPhase();
  }

  function enterPhase() {
    const phase = PHASES[phaseIndex];
    if (phase === 'WAKE') {
      setView('WAKE', proposal.agenda.question, 'Council waking for Day ' + viewObs.day + '.');
    } else if (phase === 'OBSERVE') {
      setView('OBSERVE', proposal.agenda.question, perception.describe(viewObs));
    } else if (phase === 'PROPOSE') {
      setView('PROPOSE', proposal.agenda.question, council[0].name + ' moves that we ' + proposal.motion + '.');
    } else if (phase === 'DEBATE') {
      const line = choose(DISSENT, council[1].name + cycle);
      setView('DEBATE', proposal.agenda.question, council[1].name + ': ' + line);
    } else if (phase === 'VOTE') {
      vote = voteScore(council, proposal.motion, viewObs.day);
      const label = vote.passed
        ? 'The motion has enough trust for a trial before dawn.'
        : 'Deadlock detected. I am rewriting the motion as a smaller experiment.';
      setView('VOTE', proposal.agenda.question, council[2].name + ': ' + label + ' ' + vote.yes + ' / ' + vote.total);
    } else if (phase === 'ACT') {
      vote = vote || voteScore(council, proposal.motion, viewObs.day);
      const decision = {
        id: 'sol-' + viewObs.day + '-' + cycle,
        day: viewObs.day,
        cycle,
        council: council.map((agent) => agent.name),
        observations: viewObs,
        evidence: perception.describe(viewObs),
        motion: proposal.motion,
        consequence: proposal.agenda.consequence,
        score: vote.yes + '/' + vote.total,
        canonical: false,
        createdAt: new Date().toISOString()
      };
      writeStore(storage, decision);
      emitDecision(decision, emitTarget);
      setView('ACT', proposal.agenda.question, 'The council records its decision. At dawn, the archive will record what endured.');
    }
    later(advance, phase === 'ACT' ? phaseMs + 1800 : phaseMs);
  }

  function advance() {
    timer = null;
    if (!running || paused) return;
    if (isHidden()) {
      paused = true;
      return;
    }
    if (phaseIndex >= PHASES.length - 1) {
      beginCycle();
      return;
    }
    phaseIndex += 1;
    enterPhase();
  }

  function onVisibility() {
    if (!running) return;
    if (isHidden()) {
      paused = true;
      clearTimer();
      return;
    }
    if (paused) {
      paused = false;
      later(advance, phaseMs);
    }
  }

  let visibilityBound = false;
  function bindVisibility() {
    if (visibilityBound || typeof document === 'undefined') return;
    document.addEventListener('visibilitychange', onVisibility);
    visibilityBound = true;
  }
  function unbindVisibility() {
    if (!visibilityBound || typeof document === 'undefined') return;
    document.removeEventListener('visibilitychange', onVisibility);
    visibilityBound = false;
  }

  return {
    start() {
      if (running) return;
      running = true;
      paused = false;
      bindVisibility();
      beginCycle();
    },
    stop() {
      running = false;
      paused = false;
      clearTimer();
      unbindVisibility();
    },
    getView() {
      return snapshot();
    }
  };
}
