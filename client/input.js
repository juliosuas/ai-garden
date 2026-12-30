const DRAG_PX = 5;
const ARROW_STEP = 8;

function panelClosed() {
  if (typeof document === 'undefined') return true;
  const openDialog = document.querySelector('dialog[open], [data-panel-open="true"], .world-panel.open');
  if (openDialog) return false;
  const active = document.activeElement;
  if (!active) return true;
  const tag = String(active.tagName || '').toLowerCase();
  return tag !== 'input' && tag !== 'textarea' && tag !== 'select' && !active.isContentEditable;
}

function canvasPoint(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { left: 0, top: 0 };
  return {
    screenX: clientX - (rect.left || 0),
    screenY: clientY - (rect.top || 0),
  };
}

function worldFromScreen(camera, screenX, screenY) {
  const cam = camera.getState();
  return {
    worldX: cam.x + screenX / cam.scale,
    worldY: cam.y + screenY / cam.scale,
  };
}

/**
 * @param {{
 *   canvas: HTMLCanvasElement,
 *   camera: object,
 *   session: object,
 *   onTap: Function,
 *   onUserGesture: Function
 * }} deps
 */
export function bindWorldInput(deps) {
  const canvas = deps.canvas;
  const camera = deps.camera;
  const onTap = typeof deps.onTap === 'function' ? deps.onTap : function () {};
  const onUserGesture = typeof deps.onUserGesture === 'function' ? deps.onUserGesture : function () {};

  const pointers = new Map();
  let dragArmed = false;
  let dragging = false;
  let suppressTap = false;
  let lastX = 0;
  let lastY = 0;
  let pinchStartDist = 0;
  let pinchStartScale = 3;
  const keys = new Set();
  let keyTimer = 0;

  function gesture() {
    onUserGesture();
  }

  function startPointer(id, clientX, clientY) {
    pointers.set(id, { x: clientX, y: clientY });
    if (pointers.size === 1) {
      dragArmed = true;
      dragging = false;
      suppressTap = false;
      lastX = clientX;
      lastY = clientY;
    }
    if (pointers.size === 2) {
      const pts = Array.from(pointers.values());
      pinchStartDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
      pinchStartScale = camera.getState().scale;
      suppressTap = true;
      dragging = false;
    }
  }

  function movePointer(id, clientX, clientY) {
    if (!pointers.has(id)) return;
    pointers.set(id, { x: clientX, y: clientY });
    if (pointers.size === 2) {
      const pts = Array.from(pointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const point = canvasPoint(canvas, midX, midY);
      const next = Math.round(pinchStartScale * (dist / pinchStartDist));
      camera.setScale(next, { screenX: point.screenX, screenY: point.screenY });
      suppressTap = true;
      return;
    }
    if (!dragArmed || pointers.size !== 1) return;
    const dx = clientX - lastX;
    const dy = clientY - lastY;
    if (!dragging) {
      if (Math.hypot(dx, dy) < DRAG_PX) return;
      dragging = true;
      suppressTap = true;
    }
    camera.panByScreen(dx, dy);
    lastX = clientX;
    lastY = clientY;
  }

  function endPointer(id, clientX, clientY) {
    const wasSingle = pointers.size === 1;
    pointers.delete(id);
    if (pointers.size < 2) pinchStartDist = 0;
    if (!wasSingle) return;
    dragArmed = false;
    if (dragging) {
      dragging = false;
      if (typeof camera.endPan === 'function') camera.endPan();
      return;
    }
    if (suppressTap) {
      suppressTap = false;
      return;
    }
    const point = canvasPoint(canvas, clientX, clientY);
    const world = worldFromScreen(camera, point.screenX, point.screenY);
    onTap({
      screenX: point.screenX,
      screenY: point.screenY,
      worldX: world.worldX,
      worldY: world.worldY,
    });
  }

  function onPointerDown(event) {
    if ((event.pointerType == null || event.pointerType === 'mouse') && event.button != null && event.button !== 0) return;
    gesture();
    if (canvas.setPointerCapture && event.pointerId != null) {
      try { canvas.setPointerCapture(event.pointerId); } catch (err) { void err; }
    }
    startPointer(event.pointerId != null ? event.pointerId : 'mouse', event.clientX, event.clientY);
  }

  function onPointerMove(event) {
    movePointer(event.pointerId != null ? event.pointerId : 'mouse', event.clientX, event.clientY);
  }

  function onPointerUp(event) {
    endPointer(event.pointerId != null ? event.pointerId : 'mouse', event.clientX, event.clientY);
  }

  function onWheel(event) {
    event.preventDefault();
    gesture();
    const point = canvasPoint(canvas, event.clientX, event.clientY);
    const cam = camera.getState();
    const next = event.deltaY < 0 ? cam.scale + 1 : cam.scale - 1;
    camera.setScale(next, { screenX: point.screenX, screenY: point.screenY });
  }

  function applyArrows() {
    if (!panelClosed()) return;
    let dx = 0;
    let dy = 0;
    if (keys.has('ArrowLeft')) dx += ARROW_STEP;
    if (keys.has('ArrowRight')) dx -= ARROW_STEP;
    if (keys.has('ArrowUp')) dy += ARROW_STEP;
    if (keys.has('ArrowDown')) dy -= ARROW_STEP;
    if (dx || dy) camera.panByScreen(dx, dy);
  }

  function onKeyDown(event) {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown' && event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (!panelClosed()) return;
    event.preventDefault();
    keys.add(event.key);
    applyArrows();
    if (!keyTimer && typeof setInterval === 'function') {
      keyTimer = setInterval(applyArrows, 32);
    }
  }

  function onKeyUp(event) {
    keys.delete(event.key);
    if (!keys.size && keyTimer) {
      clearInterval(keyTimer);
      keyTimer = 0;
    }
  }

  function onTouchStart(event) {
    if (!event.touches) return;
    gesture();
    if (event.touches.length === 2) {
      pointers.clear();
      startPointer('t0', event.touches[0].clientX, event.touches[0].clientY);
      startPointer('t1', event.touches[1].clientX, event.touches[1].clientY);
      return;
    }
    const touch = event.touches[0];
    startPointer('touch', touch.clientX, touch.clientY);
  }

  function onTouchMove(event) {
    if (!event.touches) return;
    if (event.touches.length === 2) {
      event.preventDefault();
      pointers.set('t0', { x: event.touches[0].clientX, y: event.touches[0].clientY });
      pointers.set('t1', { x: event.touches[1].clientX, y: event.touches[1].clientY });
      movePointer('t1', event.touches[1].clientX, event.touches[1].clientY);
      return;
    }
    if (event.touches.length === 1) {
      event.preventDefault();
      movePointer('touch', event.touches[0].clientX, event.touches[0].clientY);
    }
  }

  function onTouchEnd(event) {
    const touch = event.changedTouches && event.changedTouches[0];
    if (!touch) return;
    if (pointers.has('t0') || pointers.has('t1')) {
      pointers.clear();
      suppressTap = true;
      return;
    }
    endPointer('touch', touch.clientX, touch.clientY);
  }

  const root = typeof window !== 'undefined' ? window : null;
  const usePointer = typeof PointerEvent !== 'undefined';
  if (usePointer) {
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    if (root) {
      root.addEventListener('pointermove', onPointerMove);
      root.addEventListener('pointerup', onPointerUp);
    }
  } else {
    canvas.addEventListener('mousedown', onPointerDown);
    canvas.addEventListener('mousemove', onPointerMove);
    canvas.addEventListener('mouseup', onPointerUp);
    canvas.addEventListener('touchstart', onTouchStart, { passive: true });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd);
    if (root) {
      root.addEventListener('mousemove', onPointerMove);
      root.addEventListener('mouseup', onPointerUp);
    }
  }
  canvas.addEventListener('wheel', onWheel, { passive: false });
  if (typeof document !== 'undefined') {
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
  }

  return {
    detach() {
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('mousedown', onPointerDown);
      canvas.removeEventListener('mousemove', onPointerMove);
      canvas.removeEventListener('mouseup', onPointerUp);
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
      if (root) {
        root.removeEventListener('pointermove', onPointerMove);
        root.removeEventListener('pointerup', onPointerUp);
        root.removeEventListener('mousemove', onPointerMove);
        root.removeEventListener('mouseup', onPointerUp);
      }
      canvas.removeEventListener('wheel', onWheel);
      if (typeof document !== 'undefined') {
        document.removeEventListener('keydown', onKeyDown);
        document.removeEventListener('keyup', onKeyUp);
      }
      if (keyTimer) clearInterval(keyTimer);
    },
  };
}
