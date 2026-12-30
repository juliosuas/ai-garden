/**
 * Visitor ritual: Mirror Trial, chat, omens, and Miracle Records.
 *
 * Chat and omens stay local-only in this rewrite. Network posting to ntfy or
 * any production backend is disabled unless deps.networkEnabled === true.
 * Tests leave that flag unset, so no public topic and no world-state fetch run.
 *
 * The ritual reads getWorld(). It never fetches world-state.json.
 * Visitor messages stay UI records. They do not become canonical citizen memory.
 * Quiet default constructs this module with mountOverlay false and does not
 * mount the overlay.
 */

const CHAT_STORE = 'ai-garden-chat-v2';
const NICK_STORE = 'ai-garden-human-nick';
const OMEN_STORE = 'ai-garden-divine-omens-v1';
const RECEIPT_STORE = 'ai-garden-impact-receipts-v1';
const PROFILE_STORE = 'ai-garden-god-profile-v1';
const CHAT_CAP = 200;
const OMEN_CAP = 80;
const RECEIPT_CAP = 40;
const NTFY = 'https://ntfy.sh/ai-garden-humans-v2';

const SIGNS = Object.freeze({
  rain: { label: 'RAIN', axis: 'mercy' },
  eclipse: { label: 'ECLIPSE', axis: 'dread' },
  lightning: { label: 'LIGHTNING', axis: 'judgment' },
  comet: { label: 'COMET', axis: 'prophecy' },
  stars: { label: 'STARS', axis: 'wonder' },
  festival: { label: 'FESTIVAL', axis: 'revelry' }
});

const MASKS = Object.freeze({
  mercy: { label: 'Mercy', preferredAct: 'rain' },
  judgment: { label: 'Judgment', preferredAct: 'lightning' },
  chaos: { label: 'Chaos', preferredAct: 'comet' },
  silence: { label: 'Silence', preferredAct: 'eclipse' }
});

function storageOf(session) {
  if (session && session.storage) return session.storage;
  if (typeof localStorage !== 'undefined') return localStorage;
  return null;
}

function readJson(storage, key, fallback) {
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (_) {
    return fallback;
  }
}

function writeJson(storage, key, value) {
  if (!storage) return;
  try { storage.setItem(key, JSON.stringify(value)); } catch (_) {}
}

function clip(value, max) {
  return String(value || '').trim().slice(0, max);
}

function uid(prefix) {
  return prefix + '-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function witnessReply(perception, world, act) {
  if (perception && typeof perception.replyText === 'function') {
    return perception.replyText(world || {}, act);
  }
  return 'The public stores cannot yet be counted.';
}

function featuredName(world) {
  const raw = world && world.featuredAgents;
  const list = Array.isArray(raw) ? raw : (raw && (raw.agents || raw.cast)) || [];
  const first = list[0];
  if (!first) return 'AI Witness';
  return clip(typeof first === 'string' ? first : first.name, 24) || 'AI Witness';
}

/**
 * @param {{
 *   getWorld: () => object,
 *   perception: object,
 *   session: object,
 *   mountOverlay: boolean,
 *   networkEnabled?: boolean,
 *   fetchImpl?: typeof fetch,
 *   root?: ParentNode
 * }} deps
 */
export function createVisitorRitual(deps) {
  const getWorld = deps.getWorld;
  const perception = deps.perception;
  const session = deps.session;
  const networkEnabled = deps.networkEnabled === true;
  const fetchImpl = deps.fetchImpl || (typeof fetch === 'function' ? fetch : null);
  const store = storageOf(session);
  const hostRoot = deps.root || (typeof document !== 'undefined' ? document.body : null);

  let overlay = null;
  let chatLog = Array.isArray(readJson(store, CHAT_STORE, [])) ? readJson(store, CHAT_STORE, []) : [];
  let omens = Array.isArray(readJson(store, OMEN_STORE, [])) ? readJson(store, OMEN_STORE, []) : [];
  let receipts = Array.isArray(readJson(store, RECEIPT_STORE, [])) ? readJson(store, RECEIPT_STORE, []) : [];
  let profile = readJson(store, PROFILE_STORE, { mask: '' }) || { mask: '' };
  if (!MASKS[profile.mask]) profile.mask = '';

  function persist() {
    writeJson(store, CHAT_STORE, chatLog.slice(-CHAT_CAP));
    writeJson(store, OMEN_STORE, omens.slice(-OMEN_CAP));
    writeJson(store, RECEIPT_STORE, receipts.slice(-RECEIPT_CAP));
    writeJson(store, PROFILE_STORE, profile);
  }

  function postNetwork(payload) {
    if (!networkEnabled || !fetchImpl) return;
    try {
      fetchImpl(NTFY, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload)
      }).catch(function () {});
    } catch (_) {}
  }

  function renderChat() {
    if (!overlay) return;
    const list = overlay.querySelector('[data-visitor="chat-list"]');
    if (!list) return;
    list.replaceChildren();
    const doc = overlay.ownerDocument;
    if (!chatLog.length) {
      const empty = doc.createElement('li');
      empty.className = 'vr-empty';
      empty.textContent = 'No local messages yet.';
      list.append(empty);
      return;
    }
    for (const row of chatLog.slice(-40)) {
      const item = doc.createElement('li');
      item.className = 'vr-chat-row';
      item.dataset.kind = row.kind || 'chat';
      item.textContent = (row.nick || 'observer') + ': ' + (row.text || '');
      list.append(item);
    }
  }

  function renderOmens() {
    if (!overlay) return;
    const last = overlay.querySelector('[data-visitor="omen-last"]');
    const ledger = overlay.querySelector('[data-visitor="omen-ledger"]');
    const receiptEl = overlay.querySelector('[data-visitor="receipt"]');
    if (last) {
      const omen = omens[omens.length - 1];
      last.textContent = omen ? omen.title + ' · ' + omen.text : 'No local sign recorded.';
    }
    if (ledger) {
      ledger.replaceChildren();
      const doc = overlay.ownerDocument;
      for (const omen of omens.slice(-8).reverse()) {
        const item = doc.createElement('li');
        item.textContent = omen.title + ' · local session record';
        ledger.append(item);
      }
    }
    if (receiptEl) {
      const receipt = receipts[receipts.length - 1];
      receiptEl.textContent = receipt
        ? 'Miracle Record · ' + receipt.act + ' · ' + receipt.observation
        : 'No Miracle Record yet.';
    }
  }

  function pushChat(entry) {
    chatLog.push(entry);
    chatLog = chatLog.slice(-CHAT_CAP);
    persist();
    renderChat();
  }

  function chat(text, nick) {
    const world = getWorld() || {};
    const message = clip(text, 280);
    if (!message) return;
    const name = clip(nick, 24) || clip(store && store.getItem(NICK_STORE), 24) || 'observer';
    if (store && nick) {
      try { store.setItem(NICK_STORE, name); } catch (_) {}
    }
    const visitor = {
      id: uid('chat'),
      kind: 'chat',
      nick: name,
      text: message,
      ts: Date.now()
    };
    pushChat(visitor);
    postNetwork({ type: 'chat', nick: name, text: message, id: visitor.id });
    const reply = {
      id: uid('agent'),
      kind: 'agent',
      nick: featuredName(world),
      text: witnessReply(perception, world, null).slice(0, 360),
      ts: Date.now()
    };
    pushChat(reply);
  }

  function recordReceipt(act, observation) {
    const receipt = {
      id: uid('receipt'),
      act,
      mask: profile.mask || '',
      observation,
      ts: Date.now(),
      evidenceScope: 'local-session-v1'
    };
    receipts.push(receipt);
    receipts = receipts.slice(-RECEIPT_CAP);
    persist();
    renderOmens();
    return receipt;
  }

  function castOmen(act) {
    if (!Object.prototype.hasOwnProperty.call(SIGNS, act)) return false;
    const world = getWorld() || {};
    const observation = witnessReply(perception, world, act);
    const omen = {
      id: uid('omen'),
      act,
      title: SIGNS[act].label,
      text: observation,
      axis: SIGNS[act].axis,
      nick: 'observer',
      ts: Date.now(),
      evidenceScope: 'local-session-v1'
    };
    omens.push(omen);
    omens = omens.slice(-OMEN_CAP);
    persist();
    recordReceipt(act, observation);
    renderOmens();
    postNetwork({ type: 'god', act, nick: 'observer', omen });
    if (overlay) {
      overlay.dataset.omen = act;
    }
    return true;
  }

  function setMask(maskKey) {
    if (!MASKS[maskKey]) return profile.mask;
    profile.mask = maskKey;
    persist();
    if (overlay) overlay.dataset.mask = maskKey;
    return profile.mask;
  }

  function buildOverlay() {
    if (!hostRoot || typeof hostRoot.ownerDocument === 'undefined' && typeof document === 'undefined') return null;
    const doc = (hostRoot && hostRoot.ownerDocument) || document;
    const root = doc.createElement('div');
    root.id = 'visitor-ritual';
    root.className = 'visitor-ritual';
    root.setAttribute('aria-label', 'Visitor ritual');

    const trial = doc.createElement('section');
    trial.className = 'vr-trial';
    const trialTitle = doc.createElement('h2');
    trialTitle.textContent = 'Mirror Trial';
    trial.append(trialTitle);
    const maskRow = doc.createElement('div');
    maskRow.className = 'vr-masks';
    for (const key of Object.keys(MASKS)) {
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.dataset.mask = key;
      btn.textContent = MASKS[key].label;
      btn.addEventListener('click', function () { setMask(key); });
      maskRow.append(btn);
    }
    trial.append(maskRow);

    const signs = doc.createElement('div');
    signs.className = 'vr-signs';
    for (const act of Object.keys(SIGNS)) {
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.dataset.act = act;
      btn.textContent = SIGNS[act].label;
      btn.addEventListener('click', function () { castOmen(act); });
      signs.append(btn);
    }
    trial.append(signs);

    const omenLast = doc.createElement('p');
    omenLast.dataset.visitor = 'omen-last';
    omenLast.className = 'vr-omen-last';
    trial.append(omenLast);
    const ledger = doc.createElement('ul');
    ledger.dataset.visitor = 'omen-ledger';
    ledger.className = 'vr-omen-ledger';
    trial.append(ledger);
    const receipt = doc.createElement('p');
    receipt.dataset.visitor = 'receipt';
    receipt.className = 'vr-receipt';
    trial.append(receipt);

    const chatPanel = doc.createElement('section');
    chatPanel.className = 'vr-chat';
    const chatTitle = doc.createElement('h2');
    chatTitle.textContent = 'Observer Lounge';
    chatPanel.append(chatTitle);
    const list = doc.createElement('ul');
    list.dataset.visitor = 'chat-list';
    list.className = 'vr-chat-list';
    chatPanel.append(list);
    const form = doc.createElement('form');
    form.className = 'vr-chat-form';
    const nickIn = doc.createElement('input');
    nickIn.type = 'text';
    nickIn.maxLength = 24;
    nickIn.placeholder = 'nick';
    const msgIn = doc.createElement('input');
    msgIn.type = 'text';
    msgIn.maxLength = 280;
    msgIn.placeholder = 'say something';
    const send = doc.createElement('button');
    send.type = 'submit';
    send.textContent = 'send';
    form.append(nickIn, msgIn, send);
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      chat(msgIn.value, nickIn.value);
      msgIn.value = '';
    });
    chatPanel.append(form);
    const tip = doc.createElement('p');
    tip.className = 'vr-tip';
    tip.textContent = 'Visitor chat stays outside inhabitant knowledge.';
    chatPanel.append(tip);

    root.append(trial, chatPanel);
    return root;
  }

  function mount() {
    if (overlay || !hostRoot) return;
    overlay = buildOverlay();
    if (!overlay) return;
    hostRoot.append(overlay);
    renderChat();
    renderOmens();
  }

  function unmount() {
    if (!overlay) return;
    overlay.remove();
    overlay = null;
  }

  if (deps.mountOverlay === true) mount();

  return { mount, unmount, chat, castOmen };
}
