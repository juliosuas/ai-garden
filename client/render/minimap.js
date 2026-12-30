import { TILE, TILES_H, TILES_W, tileKindAt, tileMinimapColor } from './tiles.js';

function canvasPoint(canvas, mx, my) {
  let x = Number(mx) || 0;
  let y = Number(my) || 0;
  if (canvas && typeof canvas.getBoundingClientRect === 'function') {
    const bounds = canvas.getBoundingClientRect();
    if (bounds && bounds.width && bounds.height) {
      x *= canvas.width / bounds.width;
      y *= canvas.height / bounds.height;
    }
  }
  return { x, y };
}

function projection(canvas, camera) {
  const mw = canvas && canvas.width ? canvas.width : 176;
  const mh = canvas && canvas.height ? canvas.height : 132;
  const worldW = camera.worldW || 2304;
  const worldH = camera.worldH || 1728;
  const zoomFactor = camera.minimapZoomed ? 2 : 1;
  const sx = (mw * zoomFactor) / worldW;
  const sy = (mh * zoomFactor) / worldH;
  let offX = 0;
  let offY = 0;
  if (camera.minimapZoomed) {
    const viewCX = camera.x + (camera.screenW / camera.scale) / 2;
    const viewCY = camera.y + (camera.screenH / camera.scale) / 2;
    offX = -(viewCX * sx - mw / 2);
    offY = -(viewCY * sy - mh / 2);
  }
  return { mw, mh, sx, sy, offX, offY, worldW, worldH };
}

/**
 * @param {{ canvas: HTMLCanvasElement, camera: object, mx: number, my: number }} args
 * @returns {{ x: number, y: number }}
 */
export function minimapToWorld(args) {
  const canvas = args && args.canvas;
  const camera = (args && args.camera) || {};
  const point = canvasPoint(canvas, args && args.mx, args && args.my);
  const proj = projection(canvas, camera);
  return {
    x: (point.x - proj.offX) / proj.sx,
    y: (point.y - proj.offY) / proj.sy,
  };
}

function featuredList(world) {
  const raw = world && world.featuredAgents;
  if (Array.isArray(raw)) return raw;
  if (raw && Array.isArray(raw.agents)) return raw.agents;
  if (raw && Array.isArray(raw.cast)) return raw.cast;
  return [];
}

function mascotPoint(mascot) {
  if (!mascot) return null;
  if (Number.isFinite(mascot.x) && Number.isFinite(mascot.y)) return { x: mascot.x, y: mascot.y };
  const pos = mascot.mascot && mascot.mascot.position;
  if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.y)) return { x: pos.x, y: pos.y };
  return null;
}

/**
 * @param {{ canvas: HTMLCanvasElement, camera: { getState: Function }, getWorld: Function }} deps
 */
export function createMinimapView(deps) {
  const canvas = deps.canvas;
  const camera = deps.camera;
  const getWorld = deps.getWorld;

  return {
    draw() {
      if (!canvas || typeof canvas.getContext !== 'function') return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      const cam = camera.getState();
      const world = getWorld() || {};
      const proj = projection(canvas, cam);
      ctx.fillStyle = '#1a3a1a';
      ctx.fillRect(0, 0, proj.mw, proj.mh);

      for (let ty = 0; ty < TILES_H; ty++) {
        for (let tx = 0; tx < TILES_W; tx++) {
          ctx.fillStyle = tileMinimapColor(tileKindAt(tx, ty, world));
          ctx.fillRect(proj.offX + tx * TILE * proj.sx, proj.offY + ty * TILE * proj.sy, TILE * proj.sx + 1, TILE * proj.sy + 1);
        }
      }

      const districts = world.civilizationView && Array.isArray(world.civilizationView.districts)
        ? world.civilizationView.districts
        : [];
      for (const district of districts) {
        ctx.fillStyle = district.color || '#d6b36a';
        ctx.fillRect(proj.offX + district.x * proj.sx - 1, proj.offY + district.y * proj.sy - 1, 3, 3);
      }

      for (const structure of world.structures || []) {
        if (!Number.isFinite(structure.x) || !Number.isFinite(structure.y)) continue;
        ctx.fillStyle = '#f8e5a2';
        ctx.fillRect(proj.offX + structure.x * proj.sx, proj.offY + structure.y * proj.sy, 2, 2);
      }

      for (const plant of world.plants || []) {
        ctx.fillStyle = plant.color || '#4ade80';
        ctx.fillRect(proj.offX + plant.x * proj.sx, proj.offY + plant.y * proj.sy, 1, 1);
      }

      for (const mascot of world.mascots || []) {
        const point = mascotPoint(mascot);
        if (!point) continue;
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(proj.offX + point.x * proj.sx - 1, proj.offY + point.y * proj.sy - 1, 3, 3);
      }

      for (const crab of world.crabAgents || []) {
        ctx.fillStyle = crab.color || '#fb923c';
        ctx.fillRect(proj.offX + (Number(crab.homeX) || 40) * proj.sx, proj.offY + (Number(crab.homeY) || 80) * proj.sy, 2, 2);
      }

      for (const agent of featuredList(world)) {
        const home = agent.home || {};
        const x = Number.isFinite(agent.homeX) ? agent.homeX : home.x;
        const y = Number.isFinite(agent.homeY) ? agent.homeY : home.y;
        if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
        ctx.fillStyle = agent.color || '#f8fafc';
        ctx.fillRect(proj.offX + x * proj.sx - 1, proj.offY + y * proj.sy - 1, 3, 3);
      }

      const vw = (cam.screenW / cam.scale) * proj.sx;
      const vh = (cam.screenH / cam.scale) * proj.sy;
      const vpX = proj.offX + cam.x * proj.sx;
      const vpY = proj.offY + cam.y * proj.sy;
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(0, 0, proj.mw, vpY);
      ctx.fillRect(0, vpY + vh, proj.mw, proj.mh - vpY - vh);
      ctx.fillRect(0, vpY, vpX, vh);
      ctx.fillRect(vpX + vw, vpY, proj.mw - vpX - vw, vh);
      ctx.fillStyle = 'rgba(74,222,128,0.16)';
      ctx.fillRect(vpX, vpY, vw, vh);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(vpX - 1, vpY - 1, 3, 3);
      ctx.fillRect(vpX + vw - 2, vpY - 1, 3, 3);
      ctx.fillRect(vpX - 1, vpY + vh - 2, 3, 3);
      ctx.fillRect(vpX + vw - 2, vpY + vh - 2, 3, 3);
    },
    toWorld(mx, my) {
      return minimapToWorld({ canvas, camera: camera.getState(), mx, my });
    },
  };
}
