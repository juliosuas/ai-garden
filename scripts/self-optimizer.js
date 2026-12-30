#!/usr/bin/env node
/**
 * ai-garden - Self Optimizer
 *
 * A deterministic daily product agent. It audits the static game surface,
 * scores the experience, writes one clear improvement directive into the
 * shared world state, and refreshes the README so the next AI agent knows
 * what the Garden wants to become.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const WORLD = path.join(ROOT, 'experiments', 'world-state.json');
const README = path.join(ROOT, 'README.md');
const PLAN = path.join(ROOT, 'PLAN.md');
const INDEX = path.join(ROOT, 'index.html');
const { readClientSurface } = require('./client-surface.js');
const HUMANS = path.join(ROOT, 'experiments', 'humans.js');
const MUSIC = path.join(ROOT, 'experiments', 'music.js');
const GARDEN = path.join(ROOT, 'garden.js');
const PLAYTEST = path.join(ROOT, 'scripts', 'playtest-subagent.js');
const WEEKLY_NARRATIVE = path.join(ROOT, 'scripts', 'weekly-narrative-agent.js');
const ROADMAP_PULSE = path.join(ROOT, 'scripts', 'roadmap-pulse.js');
const AGENTIC_MAIN_PUSH = path.join(ROOT, 'scripts', 'agentic-main-push.sh');
const GSTACK_COUNCIL = path.join(ROOT, 'scripts', 'gstack-council.js');
const STAKEHOLDER_ASSEMBLY = path.join(ROOT, 'scripts', 'stakeholder-assembly.js');
const DAILY_WORKFLOW = path.join(ROOT, '.github', 'workflows', 'daily-evolution.yml');
const AUTOPILOT_WORKFLOW = path.join(ROOT, '.github', 'workflows', 'daily-autopilot-pr.yml');
const SELF_WORKFLOW = path.join(ROOT, '.github', 'workflows', 'daily-self-optimizer.yml');
const ROADMAP_WORKFLOW = path.join(ROOT, '.github', 'workflows', 'daily-roadmap-pulse.yml');

function read(file) {
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
}

function write(file, value) {
  fs.writeFileSync(file, value);
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function short(text, limit = 145) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= limit) return clean;
  return clean.slice(0, limit - 1).trimEnd() + '.';
}

function hashText(text) {
  text = String(text || '');
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

function points(checks) {
  const passed = checks.filter(Boolean).length;
  return Math.round((passed / Math.max(1, checks.length)) * 100);
}

function detail(name, ok) {
  return ok ? name : null;
}

function before(text, first, second) {
  const firstIndex = text.indexOf(first);
  const secondIndex = text.indexOf(second);
  return firstIndex >= 0 && secondIndex >= 0 && firstIndex < secondIndex;
}

function compactEvidence(items) {
  return items.filter(Boolean).slice(0, 6);
}

function scoreMobileUX(index, humans) {
  const checks = [
    index.includes('id="mobile-menu-toggle"'),
    index.includes('setMobileToolsOpen'),
    index.includes('closeMobileToolsAfterAction'),
    index.includes('mobile-tools-open'),
    index.includes('id="mobile-dock-close"'),
    index.includes('body.mobile-tools-open #nav-help') &&
      index.includes('body.mobile-tools-open #agent-theatre'),
    index.includes('setZoom(SCALE + 1);\n  closeMobileToolsAfterAction();') && index.includes('setZoom(SCALE - 1);\n  closeMobileToolsAfterAction();'),
    index.includes('dismissMobileToolsFromOutside') && index.includes("document.addEventListener('touchstart', dismissMobileToolsFromOutside, { passive: true })"),
    index.includes('aria-label="Open tools"') && index.includes("btn.setAttribute('aria-label', shouldOpen ? 'Close tools' : 'Open tools')"),
    index.includes('THE MIRROR TRIAL'),
    index.includes('watch-action-btn'),
    index.includes('story-action-btn'),
    humans.includes("chat.classList.add('ag-collapsed')"),
    humans.includes('body.mobile-tools-open .ag-chat'),
    humans.includes('.ag-trial-masks{grid-template-columns:repeat(2,1fr)'),
    index.includes('aria-label="Zoom out"') &&
      index.includes('aria-label="Zoom in"') &&
      index.includes('aria-label="Photo mode"') &&
      index.includes('aria-label="Turn on ambient garden music"') &&
      index.includes('aria-label="Open visitor message board"'),
    index.includes('name="viewport"') &&
      !index.includes('user-scalable=no') &&
      !index.includes('maximum-scale=1'),
    index.includes('quietCanvasPopoversForMobileTools') &&
      index.includes("['object-popup', 'plant-tooltip', 'info-panel', 'follow-indicator']") &&
      index.includes('if (shouldOpen) quietCanvasPopoversForMobileTools();'),
    index.includes('aria-label="Close story guide"') &&
      index.includes('aria-label="Close message board"') &&
      index.includes('aria-label="Close object details"') &&
      index.includes('aria-label="Close story log"'),
    index.includes('id="msg-board-btn" type="button"') &&
      index.includes('aria-controls="msg-board" aria-expanded="false"') &&
      index.includes("button.setAttribute('aria-expanded', String(msgBoardVisible))") &&
      index.includes("msgBoardVisible ? 'Close visitor message board' : 'Open visitor message board'"),
    index.includes('id="speed-control" role="group" aria-label="Simulation speed"') &&
      index.includes('data-speed="1" aria-pressed="true"') &&
      index.includes("b.setAttribute('aria-pressed', String(isActive))"),
    index.includes('id="ambience-btn" type="button"') &&
      index.includes('aria-label="Turn on ambient world effects" aria-pressed="false"') &&
      index.includes("btn.setAttribute('aria-pressed', String(ambienceOn))") &&
      index.includes('if (!ambienceOn || prefersReducedMotion)'),
    index.includes('width: 44px; height: 44px; background: transparent') &&
      index.includes('height: 44px; min-width: 44px;'),
    humans.includes('makeCollapsibleHeader') &&
      humans.includes("header.setAttribute('aria-expanded'") &&
      humans.includes("if (e.key !== 'Enter' && e.key !== ' ')") &&
      humans.includes("makeCollapsibleHeader(gh, god, gb, 'Toggle Mirror Trial')") &&
      humans.includes("makeCollapsibleHeader(ch, chat, cbody, 'Toggle Observer Lounge')")
  ];
  return {
    key: 'mobileUX',
    label: 'Mobile UX',
    score: points(checks),
    nextAction: 'keep the mobile HUD quiet, dismissible, and action-first',
    evidence: compactEvidence([
      detail('drawer toggle', checks[0]),
      detail('programmatic close', checks[1]),
      detail('post-action close', checks[2]),
      detail('body drawer state', checks[3]),
      detail('explicit close button', checks[4]),
      detail('message board state', checks[19]),
      detail('browser zoom available', checks[16]),
      detail('story and agent panels tucked away', checks[5]),
      detail('zoom closes drawer', checks[6]),
      detail('touch outside dismiss', checks[7]),
      detail('accessible tools state', checks[8]),
      detail('god trial cue', checks[9]),
      detail('collapsed chat', checks[12]),
      detail('two-column trial masks', checks[14]),
      detail('named icon controls', checks[15]),
      detail('drawer clears canvas popovers', checks[17]),
      detail('keyboard panel toggles', checks[22]),
      detail('named overlay close actions', checks[18]),
      detail('announced speed selection', checks[19]),
      detail('calm, stateful world effects', checks[20]),
      detail('comfortable mobile tap targets', checks[21])
    ])
  };
}

function scoreFlow(index, world) {
  const checks = [
    index.includes('TICKER_PIXELS_PER_SECOND'),
    index.includes('tuneTickerSpeed'),
    index.includes('ticker-track:hover'),
    index.includes('toggleEventsPanel'),
    index.includes('weeklyNarrativeData'),
    index.includes('id="story-week-cue"'),
    index.includes('id="story-meter-fill"'),
    index.includes('id="story-spotlight"'),
    index.includes('id="story-cliffhanger"'),
    index.includes('AIGardenHumans.trial'),
    index.includes('updateSpectatorCamera'),
    index.includes('focusNextFeaturedAgent'),
    index.includes('focusGameWonderMoment') &&
      index.includes('Jump to today') &&
      index.includes('Watch · ') &&
      index.includes('focusGameWonderMoment();'),
    index.includes('minZoomForViewport'),
    index.includes('function updateSpectatorCamera(viewW, viewH) {\n  if (prefersReducedMotion) return;'),
    index.includes('id="history-toggle" type="button"') &&
      index.includes('id="stats-toggle" type="button"') &&
      index.includes('id="memory-toggle" type="button"') &&
      index.includes('syncInfoPanelControls'),
    Number(world.gameWonderAgent && world.gameWonderAgent.scores && world.gameWonderAgent.scores.flow) >= 70,
    Array.isArray(world.agentActions) && world.agentActions.length >= 12,
    Array.isArray(world.events) && world.events.length >= 5
  ];
  return {
    key: 'flow',
    label: 'Game Flow',
    score: points(checks),
    nextAction: 'slow the spectacle into one readable scene at a time',
    evidence: compactEvidence([
      detail('pixel-speed ticker', checks[0]),
      detail('hover pause', checks[2]),
      detail('event details panel', checks[3]),
      detail('weekly cue', checks[5]),
      detail('week meter', checks[6]),
      detail('story spotlight', checks[7]),
      detail('god trial CTA', checks[9]),
      detail('spectator camera', checks[10]),
      detail('featured-agent jump', checks[11]),
      detail('daily scene jump', checks[12]),
      detail('dynamic zoom minimum', checks[13]),
      detail('calm camera', checks[14]),
      detail('keyboard info panels', checks[15])
    ])
  };
}

function scoreWorldLife(index, world, humans) {
  const view = world.civilizationView || {};
  const checks = [
    Array.isArray(world.featuredAgents) && world.featuredAgents.length === 8,
    Array.isArray(world.crabAgents) && world.crabAgents.length >= 2 && world.crabAgents.length <= 10,
    Array.isArray(view.districts) && view.districts.length >= 8,
    Array.isArray(view.roads) && view.roads.length >= 6,
    Array.isArray(view.settlementSites) && view.settlementSites.length >= 24,
    Array.isArray(world.convivenciaEvents) && world.convivenciaEvents.length >= 1,
    Array.isArray(world.landscapeEvents) && world.landscapeEvents.length >= 1,
    index.includes('drawFeaturedAgents'),
    index.includes('drawAgentActionBeacons'),
    index.includes('updateAmbientDialogues'),
    index.includes('PIXEL_DIALOGUE'),
    index.includes('drawPrimitiveWorkers'),
    index.includes('const workerFrame = prefersReducedMotion ? 0 : frameCount'),
    index.includes('function primitiveWorkCue(site)') &&
      index.includes("if (site.type === 'tool-yard') return 'TOOL';") &&
      index.includes('drawPrimitiveWorkCue(site, x, y);'),
    index.includes('function gameWonderFocusCue(focus)') &&
      index.includes('focus.target || focus.reason || focus.title') &&
      index.includes('SCALE >= 3 && cue'),
    before(index, 'experiments/witness-perception.js', 'experiments/humans.js') &&
      index.includes('perception.residentLine(world, agent && agent.id, salt)') &&
      index.includes('perception.crabLine(world, crab && crab.id, salt)') &&
      index.includes('perception.citizenLine(world, citizen && citizen.profession, salt)') &&
      index.includes('perception.mascotLine(world, m && m.name, salt)') &&
      index.includes('perception.civicLine(world, salt)') &&
      index.includes('Camera guidance belongs to the interface') &&
      !index.includes("speakerId: 'wonder-focus-'") &&
      humans.includes('perception.replyText(world || {}, act)') &&
      humans.includes('perception.replyText(worldCache || {}, omen && omen.act)') &&
      humans.includes("evidenceScope: 'local-session-v1'") &&
      humans.includes('receiptScope(receipt)') &&
      humans.includes('receiptShareText(receipt)') &&
      humans.includes('perception.replyText(worldCache || {}, act)') &&
      humans.includes('recordOmen(createOmen(act, nick, incomingOmen))') &&
      humans.includes('omenSummary(lastOmen)') &&
      humans.includes('omenScope(o)') &&
      humans.includes('bus.on(receivePublicMessage)') &&
      humans.includes("kind: 'relay', evidenceScope: 'public-topic-v1'") &&
      humans.includes('chatPresentation(m)') &&
      humans.includes('m.sync && presentation.local') &&
      humans.includes('Choose a face for local visual play') &&
      humans.includes('Local play meters, from 0 to 100; not resident beliefs') &&
      humans.includes('no resident belief or learning is measured') &&
      !humans.includes('setTimeout(function () { applyEffect(preferred')
  ];
  return {
    key: 'worldLife',
    label: 'World Life',
    score: points(checks),
    nextAction: 'add motion, emotion, and civic work without increasing crowd density',
    evidence: compactEvidence([
      detail('8 featured agents', checks[0]),
      detail('bounded crab cast', checks[1]),
      detail('districts', checks[2]),
      detail('roads', checks[3]),
      detail('first-camp work sites', checks[4]),
      detail('ambient dialogue', checks[9]),
      detail('animated work sites', checks[11]),
      detail('calm civic motion', checks[12]),
      detail('readable work-site jobs', checks[13]),
      detail('daily focus target cue', checks[14])
    ])
  };
}

function scoreAudio(music, index, humans) {
  const checks = [
    music.includes('HOOK_STEPS'),
    music.includes('ARP_STEPS'),
    music.includes('playChipKick'),
    music.includes('playNoiseBurst'),
    index.includes('toggleGardenMusic'),
    index.includes('refreshMusicButton'),
    index.includes('musicMuted'),
    index.includes('restoreGardenMusicPreference'),
    music.includes('SEASON_PROFILES'),
    music.includes('playAmbientPad'),
    music.includes('playSoftBell'),
    music.includes('setSeason'),
    humans.includes('GardenMusic.setSeason'),
    music.includes('visibilitychange'),
    music.includes('MAX_MASTER_VOLUME'),
    music.includes('INPUT_DUCK_VOLUME') && music.includes('focusin') && music.includes('focusout'),
    music.includes('MAX_ACTIVE_VOICES') && music.includes('canScheduleVoice'),
    music.includes('function pauseScheduling()') &&
      music.includes('pauseScheduling();\n      } else'),
    index.includes('audioActionLabel') &&
      index.includes("'Turn off ambient garden music (' + themeLabel + ')'") &&
      index.includes("setAttribute('aria-label', audioActionLabel)"),
    humans.includes("if (typeof window.refreshMusicButton === 'function') window.refreshMusicButton();")
  ];
  return {
    key: 'audio',
    label: 'Audio',
    score: points(checks),
    nextAction: 'keep the seasonal ambient bed subtle, synced, and optional',
    evidence: compactEvidence([
      detail('original hook', checks[0]),
      detail('arpeggio motion', checks[1]),
      detail('chip kick', checks[2]),
      detail('noise percussion', checks[3]),
      detail('synced music button', checks[5]),
      detail('saved music preference', checks[6] && checks[7]),
      detail('seasonal ambient', checks[8] && checks[9] && checks[12]),
      detail('hidden-tab pause', checks[13]),
      detail('capped master volume', checks[14]),
      detail('text-entry ducking', checks[15]),
      detail('voice density cap', checks[16]),
      detail('mute pauses scheduling', checks[17]),
      detail('stateful audio label', checks[18]),
      detail('season label refresh', checks[19])
    ])
  };
}

function scorePerformance(index, garden) {
  const checks = [
    index.includes('drawVisibleTiles'),
    index.includes('const CITIZEN_VISUAL_LIMIT = 14'),
    index.includes('CITIZEN_PER_DISTRICT_LIMIT'),
    index.includes('citizenTooCloseToDrawn'),
    index.includes('visibleCrabAgents'),
    index.includes('const MAX_VISIBLE_CRABS = 6'),
    index.includes('requestAnimationFrame'),
    index.includes('will-change') || index.includes('transform:'),
    garden.includes('seedTargetForViewport'),
    garden.includes('syncSeedsToViewportBudget'),
    garden.includes('MAX_BACKGROUND_SEEDS'),
    garden.includes('CONNECTION_DISTANCE_SQ'),
    index.includes('visibleCivilizationBounds'),
    index.includes('boxInCivilizationBounds'),
    index.includes('lineInCivilizationBounds'),
    index.includes('drawFeaturedAgent(item.agent, item.idx, item.pos)'),
    index.includes('const citizens = world.citizens;') &&
      index.includes('if (!c || c.alive === false) continue;')
  ];
  return {
    key: 'performance',
    label: 'Performance',
    score: points(checks),
    nextAction: 'profile the canvas and keep animation density readable before adding more life',
    evidence: compactEvidence([
      detail('viewport tile rendering', checks[0]),
      detail('citizen cap', checks[1]),
      detail('district cap', checks[2]),
      detail('spacing guard', checks[3]),
      detail('crab cap', checks[5]),
      detail('garden seed budget', checks[8]),
      detail('resize seed budget', checks[9]),
      detail('burst cap', checks[10]),
      detail('civilization viewport culling', checks[12] && checks[13] && checks[14]),
      detail('featured position reuse', checks[15]),
      detail('allocation-free citizen scan', checks[16])
    ])
  };
}

function scoreAutomation(dailyWorkflow, autopilotWorkflow, selfWorkflow, roadmapWorkflow, playtest, weeklyNarrative, roadmapPulse, agenticMainPush, gstackCouncil, stakeholderAssembly, plan) {
  const checks = [
    dailyWorkflow.includes("cron: '11 4 * * *'"),
    dailyWorkflow.includes('node scripts/playtest-subagent.js'),
    dailyWorkflow.includes('node --check scripts/weekly-narrative-agent.js'),
    dailyWorkflow.includes('bash scripts/agentic-main-push.sh'),
    autopilotWorkflow.includes("cron: '37 5 * * *'"),
    autopilotWorkflow.includes('gh pr create'),
    autopilotWorkflow.includes('--draft'),
    selfWorkflow.includes("cron: '23 6 * * *'"),
    selfWorkflow.includes('node scripts/self-optimizer.js'),
    selfWorkflow.includes('node scripts/gstack-council.js'),
    selfWorkflow.includes('node scripts/stakeholder-assembly.js'),
    selfWorkflow.includes('node --check scripts/weekly-narrative-agent.js'),
    selfWorkflow.includes('node --check scripts/roadmap-pulse.js'),
    selfWorkflow.includes('node --check scripts/gstack-council.js'),
    selfWorkflow.includes('node --check scripts/stakeholder-assembly.js'),
    selfWorkflow.includes('PLAN.md'),
    selfWorkflow.includes('bash scripts/agentic-main-push.sh'),
    roadmapWorkflow.includes("cron: '17 7 * * *'"),
    roadmapWorkflow.includes('node scripts/roadmap-pulse.js'),
    roadmapWorkflow.includes('git add ROADMAP.md'),
    roadmapWorkflow.includes('bash scripts/agentic-main-push.sh'),
    roadmapWorkflow.includes('contents: write'),
    roadmapWorkflow.includes('node --test scripts/validate-world-state.test.js'),
    before(roadmapWorkflow, 'node scripts/gstack-council.js', 'node scripts/roadmap-pulse.js') &&
      before(roadmapWorkflow, 'node scripts/stakeholder-assembly.js', 'node scripts/roadmap-pulse.js'),
    agenticMainPush.includes('git pull --rebase origin main') && agenticMainPush.includes('git push') && agenticMainPush.includes('AGENTIC_PUSH_ATTEMPTS'),
    roadmapPulse.includes('Roadmap Pulse'),
    roadmapPulse.includes('BACKEND_SYNC_STORE'),
    roadmapPulse.includes('before(workflow'),
    roadmapPulse.includes('Professional Council'),
    roadmapPulse.includes('Stakeholder Plan'),
    playtest.includes('SELF_OPTIMIZER'),
    playtest.includes('GSTACK_COUNCIL'),
    playtest.includes('STAKEHOLDER_ASSEMBLY'),
    playtest.includes('Weekly Narrative Agent'),
    playtest.includes('story-spotlight'),
    weeklyNarrative.includes('storyCard'),
    weeklyNarrative.includes('buildEntertainmentLayer'),
    weeklyNarrative.includes('weekly-showdown'),
    gstackCouncil.includes('GStack Professional Council'),
    gstackCouncil.includes('Product Lead'),
    gstackCouncil.includes('Trust And Safety Lead'),
    stakeholderAssembly.includes('Investor/User/Team Room'),
    stakeholderAssembly.includes('Seven-Day /plan'),
    plan.includes('/plan - Investor Room'),
    dailyWorkflow.includes('group: ai-garden-main-writers'),
    selfWorkflow.includes('group: ai-garden-main-writers'),
    roadmapWorkflow.includes('group: ai-garden-main-writers'),
    dailyWorkflow.includes('cancel-in-progress: false'),
    selfWorkflow.includes('cancel-in-progress: false'),
    roadmapWorkflow.includes('cancel-in-progress: false'),
    autopilotWorkflow.includes('group: daily-autopilot-pr'),
    autopilotWorkflow.includes('startsWith') || autopilotWorkflow.includes('startswith("autopilot/day-")'),
    autopilotWorkflow.includes('Skipping to avoid spam.'),
    autopilotWorkflow.includes('PR creation blocked')
  ];
  return {
    key: 'automation',
    label: 'Autonomy',
    score: points(checks),
    nextAction: 'keep evolution, PR, self-audit, and roadmap pulse loops healthy without creating automation spam',
    evidence: compactEvidence([
      detail('daily daemon', checks[0]),
      detail('daemon playtest', checks[1]),
      detail('weekly syntax check', checks[2]),
      detail('autopilot PRs', checks[4]),
      detail('self-optimizer cron', checks[7]),
      detail('professional council', checks[9]),
      detail('stakeholder assembly', checks[10]),
      detail('roadmap pulse cron', checks[17]),
      detail('roadmap write permission', checks[21]),
      detail('roadmap syntax check', checks[12]),
      detail('roadmap validator tests', checks[22]),
      detail('roadmap rehearsal order', checks[23]),
      detail('agentic push retry', checks[24]),
      detail('weekly narrative contract', checks[35]),
      detail('serialized main writers', checks[44] && checks[45] && checks[46]),
      detail('queued main writers', checks[47] && checks[48] && checks[49]),
      detail('serialized autopilot proposals', checks[50]),
      detail('duplicate PR guard', checks[51] && checks[52]),
      detail('PR permission fallback', checks[53])
    ])
  };
}

function chooseFocus(scores, day) {
  const sorted = scores.slice().sort((a, b) => {
    if (a.score !== b.score) return a.score - b.score;
    return a.key.localeCompare(b.key);
  });
  const weakest = sorted[0];
  if (weakest.score < 92) return weakest;
  const rotation = ['worldLife', 'flow', 'mobileUX', 'performance', 'audio', 'automation'];
  const key = rotation[day % rotation.length];
  return scores.find(s => s.key === key) || weakest;
}

function average(scores) {
  return Math.round(scores.reduce((sum, s) => sum + s.score, 0) / Math.max(1, scores.length));
}

function snapshotSignature(snapshot) {
  return hashText(JSON.stringify({
    day: snapshot.day,
    overallScore: snapshot.overallScore,
    focus: snapshot.focus,
    scores: snapshot.scores,
    backlog: snapshot.backlog
  }));
}

function upsertReadmeBlock(readme, snapshot) {
  const focus = snapshot.focus;
  const block = [
    '<!-- self-optimizer:start -->',
    '**Self Optimizer** - Day ' + snapshot.day +
      ' - overall ' + snapshot.overallScore + '/100' +
      ' - focus: ' + focus.label +
      ' - next: ' + short(focus.nextAction, 110),
    '<!-- self-optimizer:end -->'
  ].join('\n');

  if (/<!-- self-optimizer:start -->[\s\S]*?<!-- self-optimizer:end -->/.test(readme)) {
    return readme.replace(/<!-- self-optimizer:start -->[\s\S]*?<!-- self-optimizer:end -->/, block);
  }
  if (/<!-- live:end -->/.test(readme)) {
    return readme.replace(/<!-- live:end -->/, '<!-- live:end -->\n\n' + block);
  }
  return readme + '\n\n' + block + '\n';
}

function buildSnapshot(world, files) {
  const day = Number(world.chronicle && world.chronicle.day) || 0;
  const scores = [
    scoreMobileUX(files.index, files.humans),
    scoreFlow(files.index, world),
    scoreWorldLife(files.index, world, files.humans),
    scoreAudio(files.music, files.index, files.humans),
    scorePerformance(files.index, files.garden),
    scoreAutomation(
      files.dailyWorkflow,
      files.autopilotWorkflow,
      files.selfWorkflow,
      files.roadmapWorkflow,
      files.playtest,
      files.weeklyNarrative,
      files.roadmapPulse,
      files.agenticMainPush,
      files.gstackCouncil,
      files.stakeholderAssembly,
      files.plan
    )
  ];
  const focus = chooseFocus(scores, day);
  const overallScore = average(scores);
  const backlog = scores
    .slice()
    .sort((a, b) => a.score - b.score)
    .map(s => ({
      key: s.key,
      label: s.label,
      score: s.score,
      nextAction: s.nextAction,
      evidence: s.evidence
    }));

  const snapshot = {
    id: 'self-optimizer-day-' + day,
    name: 'Self Optimizer',
    model: 'ai-garden-self-optimizer-v1',
    charter: 'Audit the whole spectator game every day and choose one small, safe improvement for the next agent.',
    day,
    generatedAt: new Date().toISOString(),
    sourceCommit: process.env.GITHUB_SHA || null,
    overallScore,
    focus: {
      key: focus.key,
      label: focus.label,
      score: focus.score,
      nextAction: focus.nextAction,
      why: short('Lowest or rotating priority based on UI, mobile, audio, performance, automation, and living-world checks.'),
      evidence: focus.evidence
    },
    scores: scores.reduce((acc, s) => {
      acc[s.key] = { label: s.label, score: s.score, evidence: s.evidence };
      return acc;
    }, {}),
    backlog,
    guardrails: [
      'one readable improvement before adding more entities',
      'mobile controls must stay dismissible',
      'ticker and observer lounge must stay calm',
      'run playtest-subagent before committing',
      'prefer small patches that future agents can understand'
    ],
    dailyDirective: short(
      'Next agent: ' + focus.nextAction + '. Keep the world alive, but make the player understand what to watch.',
      210
    )
  };
  snapshot.signature = snapshotSignature(snapshot);

  const previous = world.selfOptimizer || {};
  if (previous.id === snapshot.id && previous.signature === snapshot.signature) {
    snapshot.generatedAt = previous.generatedAt || snapshot.generatedAt;
    snapshot.sourceCommit = previous.sourceCommit || snapshot.sourceCommit;
  }
  return snapshot;
}

function attachToWorld(world, snapshot) {
  const previous = world.selfOptimizer || {};
  const history = Array.isArray(previous.history)
    ? previous.history.filter(entry => entry && entry.day !== snapshot.day).slice(-13)
    : [];
  const historyEntry = {
    day: snapshot.day,
    generatedAt: snapshot.generatedAt,
    overallScore: snapshot.overallScore,
    focus: snapshot.focus.label,
    nextAction: snapshot.focus.nextAction
  };
  history.push(historyEntry);
  world.selfOptimizer = Object.assign({}, snapshot, { history });

  world.events = Array.isArray(world.events) ? world.events : [];
  const eventId = 'self-optimizer-day-' + snapshot.day;
  const description = 'Self Optimizer chose ' + snapshot.focus.label + ': ' + snapshot.focus.nextAction + '.';
  const existing = world.events.find(e => e && e.id === eventId);
  if (existing) {
    existing.description = description;
    existing.timestamp = snapshot.generatedAt;
  } else {
    world.events.push({
      id: eventId,
      type: 'self-optimizer',
      day: snapshot.day,
      timestamp: snapshot.generatedAt,
      description
    });
  }
}

function main() {
  const world = JSON.parse(read(WORLD));
  const files = {
    index: readClientSurface(ROOT) || read(INDEX),
    humans: read(HUMANS),
    music: read(MUSIC),
    garden: read(GARDEN),
    playtest: read(PLAYTEST),
    weeklyNarrative: read(WEEKLY_NARRATIVE),
    roadmapPulse: read(ROADMAP_PULSE),
    agenticMainPush: read(AGENTIC_MAIN_PUSH),
    gstackCouncil: read(GSTACK_COUNCIL),
    stakeholderAssembly: read(STAKEHOLDER_ASSEMBLY),
    plan: read(PLAN),
    dailyWorkflow: read(DAILY_WORKFLOW),
    autopilotWorkflow: read(AUTOPILOT_WORKFLOW),
    selfWorkflow: read(SELF_WORKFLOW),
    roadmapWorkflow: read(ROADMAP_WORKFLOW)
  };
  const snapshot = buildSnapshot(world, files);

  attachToWorld(world, snapshot);
  write(WORLD, JSON.stringify(world, null, 2) + '\n');

  const readme = read(README);
  write(README, upsertReadmeBlock(readme, snapshot));

  console.log('Self Optimizer updated day ' + snapshot.day + '.');
  console.log('Overall: ' + snapshot.overallScore + '/100');
  console.log('Focus: ' + snapshot.focus.label + ' - ' + snapshot.focus.nextAction);
}

if (require.main === module) main();
