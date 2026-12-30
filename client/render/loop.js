import { createSpeechLayer } from './speech.js';
import { drawOpenWorldLandmarks, drawVisibleTiles } from './tiles.js';
import { gardenStage } from '../world/structure-defs.js';
import { tickMascots } from './actors.js';
import {
  drawAgentMarks,
  drawCivilizationProjection,
  drawPlants,
  drawStructures,
  drawTerritories,
} from './civilization.js';
import { drawActors, drawParticles, drawWeather, hitTestWorld } from './actors.js';

function sessionState(session) {
  if (!session) {
    return { worldLabelsVisible: false, reducedMotion: false, demo: false };
  }
  if (typeof session.getState === 'function') return session.getState();
  return session;
}

function getRealTimeDayPhase(now) {
  const date = now || new Date();
  const localH = (date.getUTCHours() - 6 + 24) % 24;
  const t = localH + date.getUTCMinutes() / 60;
  if (t >= 6 && t < 8) return { phase: 'dawn', progress: (t - 6) / 2 };
  if (t >= 8 && t < 17) return { phase: 'day', progress: (t - 8) / 9 };
  if (t >= 17 && t < 19) return { phase: 'dusk', progress: (t - 17) / 2 };
  if (t >= 19 && t < 21) return { phase: 'evening', progress: (t - 19) / 2 };
  return { phase: 'night', progress: t >= 21 ? (t - 21) / 9 : (t + 3) / 9 };
}

function getDayNightOverlay(now) {
  const info = getRealTimeDayPhase(now);
  if (info.phase === 'dawn') {
    const dawnA = 0.15 - info.progress * 0.1;
    return {
      color: 'rgba(255,180,60,' + Math.max(0, dawnA) + ')',
      overlay: 'rgba(10,10,40,' + (0.2 - info.progress * 0.2) + ')',
    };
  }
  if (info.phase === 'day') return { color: 'rgba(255,240,200,0.03)', overlay: null };
  if (info.phase === 'dusk') {
    return {
      color: 'rgba(255,100,50,' + (info.progress * 0.18) + ')',
      overlay: 'rgba(10,10,40,' + (info.progress * 0.15) + ')',
    };
  }
  if (info.phase === 'evening') return { color: 'rgba(40,40,120,' + (0.15 + info.progress * 0.1) + ')', overlay: null };
  return { color: 'rgba(10,10,40,0.3)', overlay: 'rgba(20,20,60,0.08)' };
}

/**
 * @param {{
 *   canvas: HTMLCanvasElement,
 *   camera: object,
 *   session: object,
 *   getWorld: Function,
 *   minimap: { draw: Function }
 * }} deps
 */
export function createRenderLoop(deps) {
  const canvas = deps.canvas;
  const camera = deps.camera;
  const session = deps.session;
  const getWorld = deps.getWorld;
  const minimap = deps.minimap;
  const speech = createSpeechLayer({ quietWorldUi: true });
  let frameCount = 0;
  let running = false;
  let raf = 0;
  let lastTs = 0;

  function hidden() {
    return typeof document !== 'undefined' && document.hidden;
  }

  function draw() {
    if (!canvas || typeof canvas.getContext !== 'function') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cam = camera.getState();
    const world = getWorld() || {};
    const view = sessionState(session);
    if (canvas.width !== cam.screenW || canvas.height !== cam.screenH) {
      canvas.width = cam.screenW;
      canvas.height = cam.screenH;
    }
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, cam.screenW, cam.screenH);

    drawVisibleTiles(ctx, cam, world, view, frameCount);
    drawOpenWorldLandmarks(ctx, cam, view, frameCount);
    drawCivilizationProjection(ctx, cam, world, view, frameCount);
    drawTerritories(ctx, cam, world);
    drawStructures(ctx, cam, world, frameCount);
    drawAgentMarks(ctx, cam, world);
    drawPlants(ctx, cam, world, view, frameCount);
    drawActors(ctx, cam, world, view, frameCount);
    drawParticles(ctx, cam, view, frameCount);
    speech.draw(ctx, cam);
    if (gardenStage(world.plants ? world.plants.length : 0) >= 5) {
      ctx.globalAlpha = Math.sin(frameCount * 0.01) * 0.02 + 0.04;
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(0, 0, cam.screenW, cam.screenH);
      ctx.globalAlpha = 1;
    }
    const night = getDayNightOverlay();
    if (night.color) {
      ctx.fillStyle = night.color;
      ctx.fillRect(0, 0, cam.screenW, cam.screenH);
    }
    if (night.overlay) {
      ctx.fillStyle = night.overlay;
      ctx.fillRect(0, 0, cam.screenW, cam.screenH);
    }
    drawWeather(ctx, cam, view, frameCount);
    if (minimap && typeof minimap.draw === 'function') minimap.draw();
  }

  function update(dt) {
    if (hidden()) return;
    camera.tick();
    tickMascots();
    speech.update();
    frameCount += 1;
    void dt;
  }

  function frame(ts) {
    if (!running) return;
    const dt = lastTs ? ts - lastTs : 16;
    lastTs = ts;
    const pace = sessionState(session).pace;
    const steps = pace === 2 || pace === 3 ? pace : 1;
    for (let i = 0; i < steps; i++) update(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }

  return {
    start() {
      if (running) return;
      running = true;
      lastTs = 0;
      if (typeof requestAnimationFrame === 'function') raf = requestAnimationFrame(frame);
      else draw();
    },
    stop() {
      running = false;
      if (raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf);
      raf = 0;
    },
    update,
    draw,
    speech,
    hitTest(worldX, worldY) {
      return hitTestWorld(getWorld() || {}, camera.getState(), worldX, worldY, frameCount);
    },
  };
}
