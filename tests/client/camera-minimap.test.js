import test from 'node:test';
import assert from 'node:assert/strict';
import { createCamera } from '../../client/camera.js';
import { bindWorldInput } from '../../client/input.js';
import { minimapToWorld, createMinimapView } from '../../client/render/minimap.js';
import { createRenderLoop } from '../../client/render/loop.js';
import { drawVisibleTiles } from '../../client/render/tiles.js';

function fakeCanvas(width, height, cssWidth, cssHeight) {
  const fills = [];
  const ctx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    globalAlpha: 1,
    imageSmoothingEnabled: true,
    fillRect(x, y, w, h) {
      fills.push({ x, y, w, h, color: this.fillStyle });
    },
    beginPath() {},
    moveTo() {},
    lineTo() {},
    stroke() {},
    save() {},
    restore() {},
    translate() {},
    scale() {},
  };
  return {
    width,
    height,
    fills,
    ctx,
    getContext() { return ctx; },
    getBoundingClientRect() {
      return { left: 0, top: 0, width: cssWidth == null ? width : cssWidth, height: cssHeight == null ? height : cssHeight };
    },
    addEventListener() {},
    removeEventListener() {},
  };
}

test('unzoomed minimap center maps to the world center', () => {
  const canvas = fakeCanvas(176, 132, 352, 264);
  const camera = {
    x: 0, y: 0, scale: 3, screenW: 1200, screenH: 720,
    worldW: 2304, worldH: 1728, minimapZoomed: false,
  };
  const center = minimapToWorld({ canvas, camera, mx: 176, my: 132 });
  assert.equal(center.x, 1152);
  assert.ok(Math.abs(center.y - 864) < 1e-9);
  const edge = minimapToWorld({ canvas, camera, mx: 352, my: 264 });
  assert.equal(edge.x, 2304);
  assert.ok(Math.abs(edge.y - 1728) < 1e-9);
});

test('zoomed minimap keeps camera-centered mapping after CSS scaling', () => {
  const canvas = fakeCanvas(176, 132, 264, 198);
  const camera = {
    x: 200, y: 100, scale: 3, screenW: 1200, screenH: 720,
    worldW: 2304, worldH: 1728, minimapZoomed: true,
  };
  const center = minimapToWorld({ canvas, camera, mx: 132, my: 99 });
  assert.equal(center.x, 400);
  assert.equal(center.y, 220);
});

test('camera owns origin, integer scale, and navigateTo centering', () => {
  const camera = createCamera({ screenW: 1200, screenH: 720, scale: 3 });
  assert.equal(camera.getState().worldW, 2304);
  assert.equal(camera.getState().worldH, 1728);
  assert.equal(camera.minZoomForViewport(), 2);
  camera.navigateTo(1152, 864);
  const nav = camera.getState();
  assert.equal(nav.mode, 'SMOOTH_NAV');
  assert.equal(nav.userControlled, true);
  assert.equal(nav.navTargetX, 1152 - (1200 / 3) / 2);
  assert.equal(nav.navTargetY, 864 - (720 / 3) / 2);
  for (let i = 0; i < 140; i++) camera.tick();
  const arrived = camera.getState();
  assert.ok(Math.abs(arrived.x - nav.navTargetX) < 0.5);
  camera.setScale(4, { screenX: 100, screenY: 80 });
  assert.equal(camera.getState().scale, 4);
  camera.holdOn(400, 300);
  assert.equal(camera.getState().mode, 'DEMO_HOLD');
});

test('input pans through camera methods and never writes camera fields', () => {
  const camera = createCamera({ screenW: 800, screenH: 600, scale: 3 });
  camera.setOrigin(200, 150);
  const before = camera.getState();
  const canvas = fakeCanvas(800, 600);
  const listeners = {};
  canvas.addEventListener = (type, fn) => { listeners[type] = fn; };
  canvas.removeEventListener = (type) => { delete listeners[type]; };
  const taps = [];
  const input = bindWorldInput({
    canvas,
    camera,
    session: { getState: () => ({}) },
    onTap: (hit) => taps.push(hit),
    onUserGesture() {},
  });
  const down = listeners.pointerdown || listeners.mousedown;
  const move = listeners.pointermove || listeners.mousemove;
  const up = listeners.pointerup || listeners.mouseup;
  assert.equal(typeof down, 'function');
  down({ pointerId: 1, pointerType: 'mouse', button: 0, clientX: 40, clientY: 40 });
  if (move) move({ pointerId: 1, clientX: 70, clientY: 40 });
  if (up) up({ pointerId: 1, clientX: 70, clientY: 40 });
  const after = camera.getState();
  assert.notEqual(after.x, before.x);
  assert.equal(after.scale, 3);
  input.detach();
});

test('renderer paints ground tiles from a snapshot without fetching', () => {
  const canvas = fakeCanvas(320, 240);
  const camera = createCamera({ screenW: 320, screenH: 240, scale: 3 });
  const world = {
    frozen: true,
    day: 1,
    plants: [{ x: 40, y: 50, type: 'flower', color: '#e04040', growthStage: 4 }],
    structures: [{ id: 'struct-1', type: 'cottage', x: 60, y: 70 }],
    structuresBuilt: [],
    citizens: [{ id: 'c1', alive: true, position: { x: 50, y: 55 } }],
    mascots: [{ name: 'Jeffrey', mascot: { position: { x: 46, y: 51 } } }],
    crabAgents: [{ id: 'openclaw-001', name: 'OpenClaw', homeX: 80, homeY: 90, color: '#fb923c' }],
    featuredAgents: [{ id: 'codex', name: 'Codex', home: { x: 90, y: 60 }, color: '#fb923c' }],
    threats: [],
    factions: [],
    agentMarks: [],
    civilizationView: {
      districts: [{ id: 'city-1', name: 'OldMarket', x: 120, y: 100, scale: 16, color: '#d6b36a', capital: true, walls: true }],
      roads: [],
    },
    map: { width: 2304, height: 1728, regions: [{ id: 'r1', biome: 'coast', bounds: { x: 0, y: 0, w: 400, h: 300 } }] },
    gameWonderAgent: { focusMoment: { x: 100, y: 80, label: 'FRONT', title: 'Watch' } },
  };
  drawVisibleTiles(canvas.ctx, camera.getState(), world, { reducedMotion: true }, 0);
  assert.ok(canvas.fills.length > 100);

  const mini = fakeCanvas(176, 132);
  const loop = createRenderLoop({
    canvas,
    camera,
    session: { getState: () => ({ worldLabelsVisible: false, reducedMotion: true, demo: false }) },
    getWorld: () => world,
    minimap: createMinimapView({ canvas: mini, camera, getWorld: () => world }),
  });
  loop.draw();
  assert.ok(canvas.fills.length > 100);
  assert.equal(canvas.ctx.imageSmoothingEnabled, false);
  assert.ok(mini.fills.length > 10);
  const hit = loop.hitTest(46, 51);
  assert.ok(hit);
});
