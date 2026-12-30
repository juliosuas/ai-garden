# Render modules

These modules draw the pixel world and move the camera. The camera module owns `Camera`. Input calls camera methods. Input does not write camera fields.

World size is 2304 by 1728. Quiet start scale is 3. Scale is an integer from the viewport minimum through 6.

## Files

| File | Role |
| --- | --- |
| `client/camera.js` | `Camera` writer |
| `client/input.js` | Pointer, wheel, pinch, and keys |
| `client/render/loop.js` | Animation loop and draw order |
| `client/render/tiles.js` | Terrain tiles and landmarks |
| `client/render/civilization.js` | Districts, territories, structures, marks, plants |
| `client/render/actors.js` | Citizens, mascots, crabs, featured agents, hit test |
| `client/render/speech.js` | Speech bubbles |
| `client/render/pixel-text.js` | Bitmap text |
| `client/render/minimap.js` | Command map pixels and pointer mapping |
| `client/speech/lines.js` | Dialogue wrappers over witness perception |
| `client/styles/canvas.css` | Pixel canvas styles |

## Camera

```js
export function createCamera(viewport) {}
```

The controller methods are `getState`, `resize`, `setOrigin`, `panByScreen`, `setScale`, `navigateTo`, `holdOn`, `tick`, `minZoomForViewport`, `clamp`, `setMinimapZoomed`, and `endPan`. `getState` returns a copy.

- `navigateTo` centers the view on a world point and sets mode `SMOOTH_NAV`, or `DEMO_TOUR` when the camera is already in a demo mode.
- `holdOn` centers the view and sets mode `DEMO_HOLD`.
- `setScale` keeps the world point under the anchor, or the view center if no anchor is given.
- `minZoomForViewport` is `max(2, ceil(screenW / 2304), ceil(screenH / 1728))`.

## Input

```js
export function bindWorldInput(deps) {}
```

Rules:

- Drag starts after 5 CSS pixels and pans the camera.
- A drag suppresses the following tap.
- Wheel changes integer scale toward the cursor.
- Two-finger pinch changes scale toward the midpoint.
- Arrow keys pan while the World panel is closed.
- `onUserGesture` fires on pointer down or wheel so a demo tour can stop.
- `onTap` receives screen and world coordinates.

## Loop

```js
export function createRenderLoop(deps) {}
```

The loop returns `start`, `stop`, `update`, `draw`, `speech`, and `hitTest`. Updates pause while `document.hidden` is true. The 2d context sets `imageSmoothingEnabled` to false.

Terrain uses the main palette, the village tile map, and the same open-world river and road rules. Grass brightness follows garden stage from plant count. Day and night overlays use Mexico City time (UTC-6). The canvas draws at most 14 citizens, with the district and spacing caps from main, and only the OpenClaw and Claude crabs. Village props come from the built-structure list, not from the civilization structure records.

Draw order is tiles, landmarks, civilization, territories, structures, marks, plants, actors, particles, speech, day-night tint, weather, then the minimap.

The speech layer is created with `{ quietWorldUi: true }`.

## Pixel text

```js
export function drawPixelText(ctx, text, x, y, color, requested, view) {}
export function pixelTextWidth(text) {}
```

If `view.worldLabelsVisible` is false and `requested` is not true, strings longer than 2 characters are skipped. Drawn text is uppercase bitmap glyphs.

## Speech

```js
export function createSpeechLayer(options) {}
export function normalizePixelSpeech(text) {}
export function wrapPixelSpeech(text, maxChars) {}
```

If `quietWorldUi` is true and `options.force` is not true, `addSpeechBubble` returns without adding a bubble. Requested character speech passes `{ force: true }`. Demo mode skips canvas speech for a tap.

`wrapPixelSpeech` uppercases, strips accents, and wraps to at most three lines.

## Minimap

```js
export function createMinimapView(deps) {}
export function minimapToWorld(args) {}
```

`minimapToWorld` takes `canvas`, `camera`, `mx`, and `my`. Pointer coordinates are CSS pixels. An unzoomed center on a 176 by 132 canvas maps to world `(1152, 864)`. A CSS-scaled zoomed center uses the camera center.

A click on the minimap navigates the camera and closes the World panel.

## Actors and hit test

```js
export function drawActors(ctx, camera, world, session, frameCount) {}
export function gameWonderFocus(world) {}
export function hitTestWorld(world, camera, worldX, worldY, frameCount) {}
```

`gameWonderFocus` reads `world.gameWonderAgent.focusMoment` and returns null when `x` is not finite.

Tap hit order is featured agent, mascot, citizen, crab, structure, plant, threat, then empty ground.

## Speech lines

`client/speech/lines.js` exports dialogue wrappers. Each wrapper calls witness perception. If perception is missing, the wrapper returns `STORES NEED A RECOUNT`.

```js
export function featuredAgentDialogueLine(world, agent, salt, perception) {}
export function mascotDialogueLine(world, mascot, salt, perception) {}
export function citizenDialogueLine(world, citizen, salt, perception) {}
export function crabDialogueLine(world, crab, salt, perception) {}
export function civicPulseText(world, salt, perception) {}
export function civicPulseAnchor(world, event, fallbackIdx) {}
export function civicPulseDialogueSources(world, camera, frameCount, perception) {}
export function ambientDialogueSources(args) {}
export function focusNextFeaturedAgent(args) {}
export function focusGameWonderMoment(args) {}
```

`focusGameWonderMoment` writes interface text. It does not call `addSpeechBubble`.

## Tests

```sh
node --test tests/client/camera-minimap.test.js tests/client/speech-labels.test.js
```
