const WORLD_W = 2304;
const WORLD_H = 1728;
const MAX_SCALE = 6;
const QUIET_START_SCALE = 3;

function copyCamera(state) {
  return {
    x: state.x,
    y: state.y,
    scale: state.scale,
    screenW: state.screenW,
    screenH: state.screenH,
    worldW: state.worldW,
    worldH: state.worldH,
    mode: state.mode,
    userControlled: state.userControlled,
    navTargetX: state.navTargetX,
    navTargetY: state.navTargetY,
    minimapZoomed: state.minimapZoomed,
  };
}

function viewSize(state) {
  return {
    w: state.screenW / state.scale,
    h: state.screenH / state.scale,
  };
}

function clampOrigin(state) {
  const view = viewSize(state);
  const maxX = Math.max(0, WORLD_W - view.w);
  const maxY = Math.max(0, WORLD_H - view.h);
  state.x = Math.max(0, Math.min(state.x, maxX));
  state.y = Math.max(0, Math.min(state.y, maxY));
}

function minZoom(state) {
  if (!state.screenW || !state.screenH) return 2;
  return Math.max(2, Math.ceil(state.screenW / WORLD_W), Math.ceil(state.screenH / WORLD_H));
}

function clampScale(state, nextScale) {
  const rounded = Math.round(Number(nextScale) || QUIET_START_SCALE);
  return Math.max(minZoom(state), Math.min(MAX_SCALE, rounded));
}

function originForCenter(state, worldX, worldY) {
  const view = viewSize(state);
  const maxX = Math.max(0, WORLD_W - view.w);
  const maxY = Math.max(0, WORLD_H - view.h);
  return {
    x: Math.max(0, Math.min(worldX - view.w / 2, maxX)),
    y: Math.max(0, Math.min(worldY - view.h / 2, maxY)),
  };
}

/**
 * @param {{ screenW: number, screenH: number, scale?: number }} viewport
 */
export function createCamera(viewport) {
  const state = {
    x: 0,
    y: 0,
    scale: QUIET_START_SCALE,
    screenW: Number(viewport && viewport.screenW) || 0,
    screenH: Number(viewport && viewport.screenH) || 0,
    worldW: WORLD_W,
    worldH: WORLD_H,
    mode: 'FREE',
    userControlled: false,
    navTargetX: null,
    navTargetY: null,
    minimapZoomed: false,
  };
  state.scale = clampScale(state, viewport && viewport.scale != null ? viewport.scale : QUIET_START_SCALE);
  clampOrigin(state);

  function snapshot() {
    return copyCamera(state);
  }

  return {
    getState: snapshot,
    resize(screenW, screenH) {
      state.screenW = Number(screenW) || 0;
      state.screenH = Number(screenH) || 0;
      state.scale = clampScale(state, state.scale);
      clampOrigin(state);
      return snapshot();
    },
    setOrigin(x, y) {
      state.x = Number(x) || 0;
      state.y = Number(y) || 0;
      clampOrigin(state);
      return snapshot();
    },
    panByScreen(dx, dy) {
      state.x -= (Number(dx) || 0) / state.scale;
      state.y -= (Number(dy) || 0) / state.scale;
      state.mode = 'PANNING';
      state.userControlled = true;
      state.navTargetX = null;
      state.navTargetY = null;
      clampOrigin(state);
      return snapshot();
    },
    setScale(nextScale, anchor) {
      const oldScale = state.scale;
      const scale = clampScale(state, nextScale);
      const screenX = anchor && Number.isFinite(anchor.screenX) ? anchor.screenX : state.screenW / 2;
      const screenY = anchor && Number.isFinite(anchor.screenY) ? anchor.screenY : state.screenH / 2;
      const worldX = state.x + screenX / oldScale;
      const worldY = state.y + screenY / oldScale;
      state.scale = scale;
      state.x = worldX - screenX / state.scale;
      state.y = worldY - screenY / state.scale;
      clampOrigin(state);
      return snapshot();
    },
    navigateTo(worldX, worldY) {
      const target = originForCenter(state, Number(worldX) || 0, Number(worldY) || 0);
      state.navTargetX = target.x;
      state.navTargetY = target.y;
      state.mode = state.mode === 'DEMO_HOLD' || state.mode === 'DEMO_TOUR' ? 'DEMO_TOUR' : 'SMOOTH_NAV';
      state.userControlled = true;
      return snapshot();
    },
    holdOn(worldX, worldY) {
      const target = originForCenter(state, Number(worldX) || 0, Number(worldY) || 0);
      state.x = target.x;
      state.y = target.y;
      state.navTargetX = null;
      state.navTargetY = null;
      state.mode = 'DEMO_HOLD';
      clampOrigin(state);
      return snapshot();
    },
    tick() {
      if (state.navTargetX == null || state.navTargetY == null) return snapshot();
      const dx = state.navTargetX - state.x;
      const dy = state.navTargetY - state.y;
      if (Math.hypot(dx, dy) < 0.5) {
        state.x = state.navTargetX;
        state.y = state.navTargetY;
        state.navTargetX = null;
        state.navTargetY = null;
        if (state.mode === 'SMOOTH_NAV') state.mode = 'FREE';
        clampOrigin(state);
        return snapshot();
      }
      state.x += dx * 0.08;
      state.y += dy * 0.08;
      clampOrigin(state);
      return snapshot();
    },
    minZoomForViewport() {
      return minZoom(state);
    },
    clamp() {
      state.scale = clampScale(state, state.scale);
      clampOrigin(state);
      return snapshot();
    },
    setMinimapZoomed(zoomed) {
      state.minimapZoomed = !!zoomed;
      return snapshot();
    },
    endPan() {
      if (state.mode === 'PANNING') state.mode = 'FREE';
      return snapshot();
    },
  };
}
