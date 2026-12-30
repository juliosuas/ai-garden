import { drawPixelText } from './pixel-text.js';
import { createSpeechLayer } from './speech.js';
import { LANDMARKS, drawVisibleTiles, fillWorldRect, screenFromWorld } from './tiles.js';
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

function drawLandmarks(ctx, camera, session) {
  for (const mark of LANDMARKS) {
    const viewW = camera.screenW / camera.scale;
    const viewH = camera.screenH / camera.scale;
    if (mark.x < camera.x - 80 || mark.x > camera.x + viewW + 80) continue;
    if (mark.y < camera.y - 80 || mark.y > camera.y + viewH + 80) continue;
    ctx.globalAlpha = 0.28;
    fillWorldRect(ctx, camera, mark.x - 13, mark.y - 8, 26, 16, mark.color);
    ctx.globalAlpha = 1;
    fillWorldRect(ctx, camera, mark.x - 6, mark.y - 4, 12, 8, 'rgba(10,12,18,0.76)');
    if (session.worldLabelsVisible && camera.scale >= 3) {
      const p = screenFromWorld(camera, mark.x + 12, mark.y - 9);
      drawPixelText(ctx, mark.name.slice(0, 12), p.x, p.y, '#f8fafc', false, session);
    }
  }
}

function dayNightTint(now) {
  const hour = (now || new Date()).getHours() + (now || new Date()).getMinutes() / 60;
  if (hour >= 6 && hour < 8) return 'rgba(255,180,60,0.10)';
  if (hour >= 8 && hour < 17) return 'rgba(255,240,200,0.03)';
  if (hour >= 17 && hour < 19) return 'rgba(255,100,50,0.14)';
  if (hour >= 19 && hour < 21) return 'rgba(40,40,120,0.18)';
  return 'rgba(10,10,40,0.30)';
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
    drawLandmarks(ctx, cam, view);
    drawCivilizationProjection(ctx, cam, world, view);
    drawTerritories(ctx, cam, world);
    drawStructures(ctx, cam, world);
    drawAgentMarks(ctx, cam, world);
    drawPlants(ctx, cam, world, view, frameCount);
    drawActors(ctx, cam, world, view, frameCount);
    drawParticles(ctx, cam, view, frameCount);
    speech.draw(ctx, cam);
    ctx.fillStyle = dayNightTint();
    ctx.fillRect(0, 0, cam.screenW, cam.screenH);
    drawWeather(ctx, cam, view, frameCount);
    if (minimap && typeof minimap.draw === 'function') minimap.draw();
  }

  function update(dt) {
    if (hidden()) return;
    camera.tick();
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
