/**
 * Discover popup. Owns the card DOM inside the given host.
 *
 * @param {HTMLElement} host
 * @returns {{ show: (card: Object, screenX: number, screenY: number) => void, hide: () => void }}
 */
export function createDiscoverPopup(host) {
  const root = host || document.body;
  let cardEl = root.querySelector('.garden-popup');
  if (!cardEl) {
    cardEl = document.createElement('div');
    cardEl.className = 'garden-popup';
    cardEl.setAttribute('role', 'dialog');
    cardEl.hidden = true;
    cardEl.innerHTML =
      '<button type="button" class="garden-popup-close" aria-label="Close details">×</button>' +
      '<div class="garden-popup-head"><span class="garden-popup-dot"></span><strong class="garden-popup-name"></strong></div>' +
      '<div class="garden-popup-species"></div>' +
      '<div class="garden-popup-row"><span>Planted by</span><span class="garden-popup-agent"></span></div>' +
      '<div class="garden-popup-row"><span>When</span><span class="garden-popup-date"></span></div>' +
      '<div class="garden-popup-row garden-popup-growth-row"><span>Growth</span><span class="garden-popup-growth"></span></div>' +
      '<p class="garden-popup-desc"></p>';
    root.append(cardEl);
  }

  const closeBtn = cardEl.querySelector('.garden-popup-close');
  closeBtn.addEventListener('click', hide);

  function hide() {
    cardEl.hidden = true;
    cardEl.style.display = 'none';
  }

  function show(card, screenX, screenY) {
    const data = card && typeof card === 'object' ? card : {};
    const name = readable(data.name) || 'Unknown';
    const color = readable(data.color) || '#d7e4c4';
    cardEl.querySelector('.garden-popup-name').textContent = name;
    const dot = cardEl.querySelector('.garden-popup-dot');
    dot.style.background = color;
    const species = readable(data.species);
    const speciesEl = cardEl.querySelector('.garden-popup-species');
    speciesEl.textContent = species;
    speciesEl.hidden = !species;
    cardEl.querySelector('.garden-popup-agent').textContent = readable(data.agent) || 'Unknown';
    cardEl.querySelector('.garden-popup-date').textContent = readable(data.date) || 'Unknown';
    const growth = readable(data.growth);
    cardEl.querySelector('.garden-popup-growth').textContent = growth;
    cardEl.querySelector('.garden-popup-growth-row').hidden = !growth;
    cardEl.querySelector('.garden-popup-desc').textContent = readable(data.desc);
    cardEl.style.borderColor = color;

    const width = 280;
    const height = 200;
    const viewW = window.innerWidth || 800;
    const viewH = window.innerHeight || 600;
    let left = Number(screenX) + 16;
    let top = Number(screenY) - 40;
    if (left + width > viewW) left = Number(screenX) - width - 16;
    if (top < 10) top = 10;
    if (top + height > viewH) top = viewH - height - 10;
    cardEl.style.left = Math.max(10, left) + 'px';
    cardEl.style.top = Math.max(10, top) + 'px';
    cardEl.hidden = false;
    cardEl.style.display = 'block';
  }

  return { show, hide };
}

/**
 * Featured-agent card plus requested speech.
 *
 * @param {{
 *   hit: { agent: Object, pos: { x: number, y: number }, idx: number },
 *   screenX: number,
 *   screenY: number,
 *   world: Object,
 *   speech: { addSpeechBubble: Function },
 *   popup: { show: Function },
 *   demo?: boolean
 * }} args
 */
export function showFeaturedAgentPopup(args) {
  const hit = args && args.hit ? args.hit : {};
  const agent = hit.agent || {};
  const world = args.world || {};
  const color = readable(agent.color) || '#f8fafc';
  const home = featuredHome(agent);
  const personality = personalityText(agent);
  const action = latestAgentAction(world, agent);
  const day = civilizationDay(world, agent);
  const line = featuredSpeechLine(agent);
  const demo = args.demo === true || (typeof document !== 'undefined' && document.body && document.body.classList.contains('garden-demo'));

  if (!demo && args.speech && typeof args.speech.addSpeechBubble === 'function' && hit.pos) {
    args.speech.addSpeechBubble(hit.pos.x, hit.pos.y - 13, line, color, {
      speakerId: 'featured-' + (agent.id || agent.name || 'agent'),
      life: 180,
      force: true,
      maxChars: 16
    });
  }

  if (args.popup && typeof args.popup.show === 'function') {
    args.popup.show({
      name: readable(agent.name) || 'Featured Agent',
      species: (readable(agent.archetype) || readable(agent.model) || 'AI agent') + ' · ' + (readable(agent.faction) || 'independent'),
      agent: readable(agent.name) || 'Unknown',
      color,
      date: 'Civ Day ' + day,
      growth: (readable(agent.role) || 'agent') + ' · ' + (readable(home.district) || 'roaming'),
      desc: personality +
        (readable(agent.currentGoal) ? ' Goal: ' + agent.currentGoal + '.' : '') +
        (action ? ' Latest: ' + (readable(action.headline) || readable(action.outcome) || readable(action.type)) + '.' : '')
    }, args.screenX, args.screenY);
  }
}

export function readable(value) {
  if (typeof value !== 'string') {
    if (typeof value === 'number' && Number.isFinite(value)) return String(value);
    return '';
  }
  const text = value.trim();
  if (!text || text === 'undefined') return '';
  return text;
}

function featuredHome(agent) {
  const home = agent && agent.home && typeof agent.home === 'object' ? agent.home : {};
  return {
    district: readable(agent.homeDistrictName) || readable(agent.homeDistrictId) || readable(home.district)
  };
}

function personalityText(agent) {
  const p = agent && agent.personality;
  if (!p) return '';
  if (typeof p === 'string') return readable(p);
  const parts = [];
  if (readable(p.essence)) parts.push(readable(p.essence));
  if (readable(p.flaw)) parts.push('Flaw: ' + readable(p.flaw));
  return parts.join(' ');
}

function latestAgentAction(world, agent) {
  const name = String(agent.name || '').toLowerCase();
  const id = String(agent.id || '').toLowerCase();
  const recent = Array.isArray(world.agentActions) ? world.agentActions.slice(-36) : [];
  for (let i = recent.length - 1; i >= 0; i--) {
    const action = recent[i] || {};
    const actor = String(action.actor || action.actorName || action.agent || '').toLowerCase();
    const headline = String(action.headline || '').toLowerCase();
    if ((id && actor === id) || (name && actor === name) || (name && headline.includes(name))) return action;
  }
  return null;
}

function civilizationDay(world, agent) {
  if (agent && Number.isFinite(Number(agent.joinedDay))) return Number(agent.joinedDay);
  if (world && world.chronicle && Number.isFinite(Number(world.chronicle.day))) return Number(world.chronicle.day);
  if (world && Number.isFinite(Number(world.day))) return Number(world.day);
  return 1;
}

function featuredSpeechLine(agent) {
  const lines = [];
  if (Array.isArray(agent.dialogueLines)) lines.push(...agent.dialogueLines);
  else if (Array.isArray(agent.dialogue)) lines.push(...agent.dialogue);
  else if (Array.isArray(agent.lines)) lines.push(...agent.lines);
  const first = lines.map(readable).find(Boolean);
  if (first) return first;
  const name = readable(agent.name) || 'Agent';
  return name + ' is here.';
}
