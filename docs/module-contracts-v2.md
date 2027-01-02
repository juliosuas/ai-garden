# AI Garden client 2.0.0 module contracts

This document is the public API for the version 2.0.0 browser client. Implementers export these names. Tests import these names. Internal helpers may exist. They are not part of this contract.

All modules are ES modules. GitHub Pages serves them as static files. No bundler is required.

## Data shapes

```js
/**
 * Parsed canonical world. The loader freezes this object.
 * Modules may read fields. Modules must not mutate fields.
 *
 * @typedef {Object} WorldSnapshot
 * @property {true} frozen Marker set by parseWorldSnapshot.
 * @property {number} day Chronicle day. Integer >= 1 after parse. Defaults to 1.
 * @property {string} created ISO timestamp or empty string.
 * @property {HistoryEntry[]} history Chronicle rows, oldest first.
 * @property {Object[]} plants Plant records used by the renderer.
 * @property {Object[]} structuresBuilt Built-structure ids or records from the daemon.
 * @property {Object[]} structures Render structures rebuilt from structuresBuilt.
 * @property {Object[]} citizens Citizen records. `alive !== false` counts as living.
 * @property {Object[]} mascots Founding mascot records.
 * @property {Object[]} factions Faction records.
 * @property {Object} government `{ type, leader }`.
 * @property {Object} chronicle `{ day, born, died, battles, structures, warsDeclared, genesis }`.
 * @property {Object} economy `{ resources: { food, wood, stone, gold }, repairReserveWood? }`.
 * @property {Object[]} threats Threat records.
 * @property {Object[]} wars War records.
 * @property {Object[]} events World event records.
 * @property {Object[]} agentActions Agent action ledger.
 * @property {Object[]} crabAgents Crab agent records.
 * @property {Object[]} crabActions Crab action ledger.
 * @property {Object[]|Object} featuredAgents Featured cast, or `{ agents }` / `{ cast }`.
 * @property {Object|null} civilizationView Districts, roads, settlement sites. Null if absent.
 * @property {Object|null} map Map metadata. Null if absent.
 * @property {Object|null} societyDirector Daily society director block.
 * @property {Object|null} gameWonderAgent Wonderwright block, including `focusMoment`.
 * @property {Object|null} weeklyNarrativeDirector Weekly arc block.
 * @property {Object[]} landscapeEvents Landscape event records.
 * @property {Object[]} convivenciaEvents Convivencia event records.
 * @property {Object[]} agentMarks Agent mark records.
 * @property {Object[]} milestones Milestone records.
 * @property {number} wishes Shared wish count. Session taps do not write this back.
 * @property {number} totalVisits Shared visit count from the daemon file.
 * @property {boolean} shared True when the snapshot came from the network fetch.
 */

/**
 * One chronicle row after parse.
 * Daemon rows have `headline` and `events`. They do not have `text`.
 * Local session notes may have `text` and `agent`.
 *
 * @typedef {Object} HistoryEntry
 * @property {number} day Day number. Integer >= 0.
 * @property {string} headline Display headline. Always a string. Never undefined.
 * @property {HistoryEvent[]} events Nested events. Empty array if none.
 * @property {string} timestamp ISO timestamp or empty string.
 * @property {string} [text] Legacy session note. Optional.
 * @property {string} [agent] Legacy session agent name. Optional.
 * @property {string} [author] Daemon author if present.
 */

/**
 * Nested chronicle event.
 *
 * @typedef {Object} HistoryEvent
 * @property {string} id Event id or empty string.
 * @property {string} kind Event kind or empty string.
 * @property {string} headline Event headline. Always a string.
 * @property {string[]} refs Related ids.
 * @property {Object} [construction]
 * @property {Object} [timberHarvest]
 * @property {Object} [foodGathering]
 * @property {Object} [foodNeeds]
 */

/**
 * Visitor-local session. Not written to world-state.json.
 *
 * @typedef {Object} SessionState
 * @property {number} localVisits Count of this browser's visits.
 * @property {number} totalTimeSpent Seconds spent, local only.
 * @property {boolean} musicMuted Default true.
 * @property {boolean} worldLabelsVisible Default false in the quiet client.
 * @property {boolean} reducedMotion From preference or the media query.
 * @property {1|2|3} pace Simulation pace. Default 1.
 * @property {boolean} demo True when `?demo=1`.
 * @property {boolean} tour True when `?demo=1&tour=1`.
 * @property {boolean} sharedWorldLoaded True after a successful world fetch.
 * @property {boolean} worldReady True after load success or offline fallback.
 * @property {boolean} offline True when the shared world fetch failed.
 */

/**
 * View onto the world. Owned by the camera module.
 *
 * @typedef {Object} Camera
 * @property {number} x World origin x. Clamped.
 * @property {number} y World origin y. Clamped.
 * @property {number} scale Integer pixel scale. Viewport minimum through 6.
 * @property {number} screenW Viewport width in CSS pixels.
 * @property {number} screenH Viewport height in CSS pixels.
 * @property {number} worldW Always 2304.
 * @property {number} worldH Always 1728.
 * @property {'FREE'|'PANNING'|'SMOOTH_NAV'|'FOLLOWING'|'DEMO_HOLD'|'DEMO_TOUR'} mode
 * @property {boolean} userControlled True after the visitor moves the view.
 * @property {number|null} navTargetX Smooth-nav target origin x.
 * @property {number|null} navTargetY Smooth-nav target origin y.
 * @property {boolean} minimapZoomed True when the minimap is camera-centered.
 */

/**
 * World panel state. Owned by the UI module.
 *
 * @typedef {Object} PanelView
 * @property {boolean} open True when the World dialog is open.
 * @property {'overview'|'council'|'settings'} tab Active tab. Meaningful when open.
 */
```

World constants used by camera and render:

- `WORLD_W = 2304`
- `WORLD_H = 1728`
- Quiet start scale is `3`
- Scale clamp is `minZoomForViewport()` through `6`

## Composition root

File: `client/main.js`

```js
/**
 * Construct every module, load the world, mount the quiet shell, start the loop.
 * Reads `location.search` for demo and tour. Writes no domain state of its own
 * after construction.
 *
 * @returns {Promise<GardenApp>}
 */
export async function startGardenApp() {}

/**
 * Live handles for tests and the integrator. Getters return copies or frozen values.
 *
 * @typedef {Object} GardenApp
 * @property {() => WorldSnapshot} getWorld
 * @property {() => SessionState} getSession
 * @property {() => Camera} getCamera
 * @property {() => PanelView} getPanel
 * @property {() => void} stop
 */
```

`index.html` calls `startGardenApp()` from a module script. No other file boots the client.

## World load

File: `client/world/load.js`

```js
/**
 * Fetch `experiments/world-state.json` with a cache-busting query.
 * On success, parse and freeze. On failure, parse the offline fallback.
 *
 * @param {{ fetchImpl?: typeof fetch, url?: string, now?: () => number }} [options]
 * @returns {Promise<{ snapshot: WorldSnapshot, offline: boolean }>}
 */
export async function loadWorldSnapshot(options) {}

/**
 * Last successfully parsed snapshot, or the offline snapshot.
 *
 * @returns {WorldSnapshot}
 */
export function getWorldSnapshot() {}
```

The loader is the only module that calls `fetch` for world state. Council, visitor, and UI receive the snapshot from the composition root.

Offline fallback order:

1. Parsed empty defaults with `day = 1`
2. If `localStorage['openclaw-garden-world']` parses, overlay plants, structures, history, and related local fields
3. Set `shared = false`

## World parse

File: `client/world/parse.js`

```js
/**
 * Parse untrusted JSON into a frozen WorldSnapshot.
 * Missing arrays become empty arrays. Missing objects become safe defaults.
 * History rows pass through parseHistoryEntry.
 *
 * @param {unknown} raw
 * @param {{ shared?: boolean }} [options]
 * @returns {WorldSnapshot}
 */
export function parseWorldSnapshot(raw, options) {}

/**
 * Parse one history row. `headline` is always a string.
 *
 * @param {unknown} raw
 * @returns {HistoryEntry}
 */
export function parseHistoryEntry(raw) {}
```

`parseHistoryEntry` headline rule:

1. If `raw.headline` is a non-empty string, use it trimmed.
2. Else if `raw.events` contains an object whose `headline` is a non-empty string, use the first such headline trimmed.
3. Else if `raw.text` is a non-empty string, use it trimmed.
4. Else use `''`.

## History format

File: `client/world/history.js`

These functions are pure. They accept parsed `HistoryEntry` values or raw daemon rows. They never concatenate a missing field.

```js
/**
 * Display text for one history row.
 * Prefers `headline`, then `text`. Returns '' when both are missing.
 * Never returns the string 'undefined'.
 *
 * @param {HistoryEntry|Object|null|undefined} entry
 * @returns {string}
 */
export function formatHistoryHeadline(entry) {}

/**
 * Latest traces for the quiet Overview list.
 * Walks the last three history rows, newest first, then nested events.
 * Keeps only events whose headline is a non-empty string.
 * Returns at most three headlines.
 *
 * @param {HistoryEntry[]} history
 * @returns {string[]}
 */
export function latestTraceHeadlines(history) {}

/**
 * @param {HistoryEntry[]} history
 * @returns {{ label: string, text: string }|null}
 */
export function councilReserveRow(history) {}

/**
 * @param {HistoryEntry[]} history
 * @returns {{ label: string, text: string }|null}
 */
export function constructionRow(history) {}

/**
 * @param {HistoryEntry[]} history
 * @returns {{ label: string, text: string }|null}
 */
export function timberHarvestRow(history) {}

/**
 * @param {HistoryEntry[]} history
 * @returns {{ label: string, text: string }|null}
 */
export function foodGatheringRow(history) {}

/**
 * @param {HistoryEntry[]} history
 * @returns {{ label: string, text: string }|null}
 */
export function foodNeedsRow(history) {}

/**
 * Counted story-log rows in the current order:
 * orchard, rations, woodland, public work, repair reserve.
 *
 * @param {HistoryEntry[]} history
 * @returns {{ label: string, text: string }[]}
 */
export function countedHistoryRows(history) {}
```

Row helper rules stay the same as today:

- Search the last three history rows, newest first
- `councilReserveRow` finds `event.kind === 'council-consequence'` and uses `event.headline`
- `constructionRow` finds `event.construction.type === 'funded-construction-v1'`
- `timberHarvestRow` finds `event.timberHarvest.type === 'woodland-timber-v1'`
- `foodGatheringRow` finds `event.foodGathering.type === 'orchard-food-v1'`
- `foodNeedsRow` finds `event.foodNeeds.type === 'communal-rations-v1'`
- Labels stay `Repair reserve · Day N`, `Public work · Day N`, `Woodland · Day N`, `Orchard · Day N`, `Rations · Day N`

## Session

File: `client/session.js`

```js
/**
 * @param {{ storage?: Storage, search?: string, matchMedia?: typeof window.matchMedia }} [options]
 * @returns {SessionStore}
 */
export function createSessionStore(options) {}

/**
 * @typedef {Object} SessionStore
 * @property {() => SessionState} getState
 * @property {(patch: Partial<SessionState>) => SessionState} update
 * @property {() => void} savePrefs
 * @property {() => SessionState} loadPrefs
 */
```

Storage key stays `openclaw-garden-local`. Saved fields are `localVisits`, `totalTimeSpent`, `camX`, `camY`, and `musicMuted`. Default `musicMuted` is true. The session store increments `localVisits` once at construction, matching current load behavior.

`worldLabelsVisible` starts false. Reduced motion starts from `prefers-reduced-motion: reduce`. Pace starts at 1.

## Camera

File: `client/camera.js`

```js
/**
 * @param {{ screenW: number, screenH: number, scale?: number }} viewport
 * @returns {CameraController}
 */
export function createCamera(viewport) {}

/**
 * @typedef {Object} CameraController
 * @property {() => Camera} getState
 * @property {(screenW: number, screenH: number) => Camera} resize
 * @property {(x: number, y: number) => Camera} setOrigin
 * @property {(dx: number, dy: number) => Camera} panByScreen
 * @property {(nextScale: number, anchor?: { screenX: number, screenY: number }) => Camera} setScale
 * @property {(worldX: number, worldY: number) => Camera} navigateTo
 * @property {(worldX: number, worldY: number) => Camera} holdOn
 * @property {() => Camera} tick
 * @property {() => number} minZoomForViewport
 * @property {() => Camera} clamp
 */
```

Behavior kept from the current client:

- `navigateTo` centers the view on a world point, sets mode `SMOOTH_NAV`, and marks the camera user-controlled
- `setScale` keeps the world point under the anchor, or the view center if no anchor is given
- Wheel zoom uses the cursor as anchor
- Pinch zoom uses the midpoint as anchor
- `minZoomForViewport` is `max(2, ceil(screenW / 2304), ceil(screenH / 1728))`
- Demo hold uses `holdOn` for the capital and sets mode `DEMO_HOLD`
- Demo tour uses `navigateTo` and sets mode `DEMO_TOUR`

`smoothNavigateTo(worldX, worldY)` in current tests maps to `camera.navigateTo(worldX, worldY)`.

## Input

File: `client/input.js`

```js
/**
 * @param {{
 *   canvas: HTMLCanvasElement,
 *   camera: CameraController,
 *   session: SessionStore,
 *   onTap: (hit: CanvasTap) => void,
 *   onUserGesture: () => void
 * }} deps
 * @returns {{ detach: () => void }}
 */
export function bindWorldInput(deps) {}

/**
 * @typedef {Object} CanvasTap
 * @property {number} screenX
 * @property {number} screenY
 * @property {number} worldX
 * @property {number} worldY
 */
```

Rules:

- Drag starts after 5 CSS pixels and pans the camera
- A drag suppresses the following tap
- Wheel changes integer scale toward the cursor
- Two-finger pinch changes scale toward the midpoint
- Arrow keys pan while the World panel is closed
- `onUserGesture` fires on pointer down or wheel so demo tour can stop
- Input never writes `Camera` fields. It calls camera methods

## World render

### Loop

File: `client/render/loop.js`

```js
/**
 * @param {{
 *   canvas: HTMLCanvasElement,
 *   camera: CameraController,
 *   session: SessionStore,
 *   getWorld: () => WorldSnapshot,
 *   minimap: MinimapView
 * }} deps
 * @returns {RenderLoop}
 */
export function createRenderLoop(deps) {}

/**
 * @typedef {Object} RenderLoop
 * @property {() => void} start
 * @property {() => void} stop
 * @property {(dt: number) => void} update
 * @property {() => void} draw
 * @property {SpeechLayer} speech
 * @property {(worldX: number, worldY: number) => DiscoverHit|null} hitTest
 */
```

The loop pauses updates while `document.hidden` is true, matching current `renderPaused` behavior. Draw order stays tiles, landmarks, civilization, territories, structures, marks, plants, critters, citizens, threats, crabs, mascots, featured agents, particles, speech, weather.

### Pixel text

File: `client/render/pixel-text.js`

```js
/**
 * Draw bitmap text. If labels are hidden and `requested` is not true,
 * strings longer than 2 characters are skipped.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} text
 * @param {number} x
 * @param {number} y
 * @param {string} color
 * @param {boolean} [requested]
 * @param {{ worldLabelsVisible: boolean }} view
 * @returns {void}
 */
export function drawPixelText(ctx, text, x, y, color, requested, view) {}
```

Current tests call `drawPixelText(text, x, y, color, requested)` with `worldLabelsVisible` in scope. The new signature adds `ctx` and `view` so the function does not close over a global. Tests import `drawPixelText` and pass those values.

### Speech

File: `client/render/speech.js`

```js
/**
 * @param {{ quietWorldUi: boolean }} options
 * @returns {SpeechLayer}
 */
export function createSpeechLayer(options) {}

/**
 * @typedef {Object} SpeechLayer
 * @property {(
 *   x: number,
 *   y: number,
 *   text: string,
 *   color?: string,
 *   options?: { force?: boolean, speakerId?: string, life?: number, maxChars?: number }
 * ) => void} addSpeechBubble
 * @property {() => SpeechBubble[]} getBubbles
 * @property {() => void} update
 * @property {(ctx: CanvasRenderingContext2D, camera: Camera) => void} draw
 */

/**
 * @param {string} text
 * @returns {string}
 */
export function normalizePixelSpeech(text) {}

/**
 * @param {string} text
 * @param {number} maxChars
 * @returns {string[]}
 */
export function wrapPixelSpeech(text, maxChars) {}
```

Quiet rule: if `quietWorldUi` is true and `options.force` is not true, `addSpeechBubble` returns without adding a bubble. Requested character speech passes `{ force: true, speakerId }`.

### Minimap

File: `client/render/minimap.js`

```js
/**
 * @param {{
 *   canvas: HTMLCanvasElement,
 *   camera: CameraController,
 *   getWorld: () => WorldSnapshot
 * }} deps
 * @returns {MinimapView}
 */
export function createMinimapView(deps) {}

/**
 * Map a pointer on the minimap canvas to world coordinates.
 * Pointer coordinates are CSS pixels. The canvas may be scaled by layout.
 *
 * @param {{
 *   canvas: HTMLCanvasElement,
 *   camera: Camera,
 *   mx: number,
 *   my: number
 * }} args
 * @returns {{ x: number, y: number }}
 */
export function minimapToWorld(args) {}

/**
 * @typedef {Object} MinimapView
 * @property {() => void} draw
 * @property {(mx: number, my: number) => { x: number, y: number }} toWorld
 */
```

Current tests call `minimapToWorld(mx, my)` with `MC`, `WORLD_W`, `WORLD_H`, `minimapZoomed`, `camX`, `camY`, `screenW`, `screenH`, and `SCALE` in scope. The new function takes those values on `args.canvas` and `args.camera`. Mapping math stays the same.

- Unzoomed center `(176, 132)` maps to world `(1152, 864)` for a 176 by 132 canvas
- CSS-scaled zoomed center uses camera center

### Tiles, civilization, actors

Files: `client/render/tiles.js`, `client/render/civilization.js`, `client/render/actors.js`

```js
/** @param {CanvasRenderingContext2D} ctx @param {Camera} camera @param {WorldSnapshot} world @param {SessionState} session */
export function drawVisibleTiles(ctx, camera, world, session) {}

/** @param {CanvasRenderingContext2D} ctx @param {Camera} camera @param {WorldSnapshot} world @param {SessionState} session */
export function drawCivilizationProjection(ctx, camera, world, session) {}

/** @param {CanvasRenderingContext2D} ctx @param {Camera} camera @param {WorldSnapshot} world @param {SessionState} session @param {number} frameCount */
export function drawActors(ctx, camera, world, session, frameCount) {}

/**
 * @param {WorldSnapshot} world
 * @returns {WonderFocus|null}
 */
export function gameWonderFocus(world) {}

/**
 * @typedef {Object} WonderFocus
 * @property {number} x
 * @property {number} y
 * @property {string} label
 * @property {string} title
 */
```

`gameWonderFocus` reads `world.gameWonderAgent.focusMoment` and returns null when `x` is not finite.

## UI panels

### Shell

File: `client/ui/shell.js`

```js
/**
 * Mount the quiet shell and World dialog. Owns PanelView.
 *
 * @param {{
 *   root: HTMLElement,
 *   session: SessionStore,
 *   camera: CameraController,
 *   audio: AudioController,
 *   council: CouncilSession,
 *   getWorld: () => WorldSnapshot,
 *   i18n: I18nTable,
 *   minimapCanvas: HTMLCanvasElement
 * }} deps
 * @returns {QuietShell}
 */
export function mountQuietShell(deps) {}

/**
 * @typedef {Object} QuietShell
 * @property {() => PanelView} getPanel
 * @property {(tab?: PanelView['tab']) => void} openPanel
 * @property {() => void} closePanel
 * @property {() => void} refresh
 * @property {() => void} unmount
 */
```

Visible controls, English copy from i18n:

- Wordmark `AI Garden`
- Day line `Day N · Live` or `Local world`
- Sound button
- **World** button
- Hint `Drag to look around. Tap to discover.`
- **Explore**
- Zoom in and zoom out, hidden at `max-width: 600px`
- World tabs **Overview**, **Council**, **Settings**

Overview shows living resident count, plant count, the minimap, and `latestTraceHeadlines`. Empty history shows `History begins with what happens here.`

Settings toggles world labels, ambient sound, reduce motion, and pace 1×, 2×, 3×.

### Discover

File: `client/ui/discover.js`

```js
/**
 * @param {{
 *   camera: CameraController,
 *   getWorld: () => WorldSnapshot,
 *   session: SessionStore,
 *   captionEl: HTMLElement
 * }} deps
 * @returns {DiscoverController}
 */
export function createDiscoverController(deps) {}

/**
 * @typedef {Object} DiscoverController
 * @property {() => void} exploreNext
 * @property {(hit: DiscoverHit) => void} reveal
 * @property {() => { x: number, y: number, label: string }[]} tourStops
 * @property {() => void} startDemoCamera
 * @property {() => void} stopTour
 */
```

**Explore** cycles `OPEN_WORLD_LANDMARKS` and writes the place name to the caption. Demo hold writes the capital label with population. Tour stops are up to eight districts, capital first, then by population.

Tap hit order stays featured agent, mascot, citizen, crab, structure, plant, threat, then empty ground. Empty ground does not open a panel. A character tap requests speech with `{ force: true }`. Demo mode skips canvas speech.

### Popup

File: `client/ui/popup.js`

```js
/**
 * @param {HTMLElement} host
 * @returns {{ show: (card: DiscoverCard, screenX: number, screenY: number) => void, hide: () => void }}
 */
export function createDiscoverPopup(host) {}

/**
 * Featured-agent card plus requested speech. Replaces `showFeaturedAgentPopup`.
 *
 * @param {{
 *   hit: { agent: Object, pos: { x: number, y: number }, idx: number },
 *   screenX: number,
 *   screenY: number,
 *   world: WorldSnapshot,
 *   speech: SpeechLayer,
 *   popup: { show: Function }
 * }} args
 * @returns {void}
 */
export function showFeaturedAgentPopup(args) {}
```

## Audio

File: `client/audio/music.js`

```js
/**
 * Procedural ambient bed. Starts muted. Owns AudioContext and mute state.
 *
 * @returns {AudioController}
 */
export function createGardenMusic() {}

/**
 * @typedef {Object} AudioController
 * @property {() => boolean} toggleMute Returns true when now unmuted.
 * @property {() => boolean} isMuted
 * @property {() => boolean} isPlaying
 * @property {() => string} getMood
 * @property {() => string} getSeason
 * @property {(mood: string) => void} setMood
 * @property {(season: string) => string} setSeason
 * @property {(volume: number) => void} setVolume
 * @property {() => void} start
 * @property {() => void} stop
 */
```

Default master volume stays 0.12. Mute default stays true. Season profiles stay spring, summer, autumn, winter. The UI reads mute state through this controller. The UI does not observe a hidden legacy music button.

## Council session

File: `client/council/session.js`

```js
/**
 * @param {{
 *   host: HTMLElement,
 *   getWorld: () => WorldSnapshot,
 *   perception: CouncilPerception,
 *   storage?: Storage
 * }} deps
 * @returns {CouncilSession}
 */
export function createCouncilSession(deps) {}

/**
 * @typedef {Object} CouncilSession
 * @property {() => void} start
 * @property {() => void} stop
 * @property {() => CouncilView} getView
 */

/**
 * @typedef {Object} CouncilView
 * @property {'WAKE'|'OBSERVE'|'PROPOSE'|'DEBATE'|'VOTE'|'ACT'} phase
 * @property {number} cycle
 * @property {string} question
 * @property {string} transcript
 * @property {boolean} canonical Always false for the session projection.
 */
```

The session council stays deterministic for a given day and cycle. Phases stay Observe, Propose, Debate, Vote, Act. It pauses when the tab is hidden. It emits `ai-garden:agent-decision` with `canonical: false`. It does not fetch world state. It reads `getWorld()`.

## Council perception

File: `client/council/perception.js`

```js
/**
 * Allowlisted civic counts. Development metadata, visitor identity, chat,
 * omens, and narrative directors never enter this view.
 *
 * @param {WorldSnapshot|Object} world
 * @returns {{ day: number, food: number|null, wood: number|null, wars: number, threats: number, reserveWood?: number|null }}
 */
export function observe(world) {}

/**
 * @param {{ day: number, food: number|null, wood: number|null, wars: number, threats: number, reserveWood?: number|null }} view
 * @returns {string}
 */
export function describe(view) {}
```

Node tests may `import` or `require` this module. Keep a CommonJS export only if a current test still uses `require`. Prefer updating those tests to the new path in the council wave.

## Witness perception

File: `client/witness/perception.js`

```js
/** @param {WorldSnapshot|Object} world */
export function observe(world) {}

/** @param {{ day: number|null, food: number|null, wood: number|null, stone: number|null }} view */
export function describe(view) {}

/** @param {WorldSnapshot|Object} world @param {string} [act] */
export function replyText(world, act) {}

/** @param {WorldSnapshot|Object} world @param {string} identity @param {number} salt */
export function residentLine(world, identity, salt) {}

/** @param {WorldSnapshot|Object} world @param {string} identity @param {number} salt */
export function crabLine(world, identity, salt) {}

/** @param {WorldSnapshot|Object} world @param {string} profession @param {number} salt */
export function citizenLine(world, profession, salt) {}

/** @param {WorldSnapshot|Object} world @param {string} identity @param {number} salt */
export function mascotLine(world, identity, salt) {}

/** @param {WorldSnapshot|Object} world @param {number} salt */
export function civicLine(world, salt) {}
```

Spoken lines stay counted stores or a fixed attitude. Narrative headlines, visitor text, and development plans stay out.

## Speech lines

File: `client/speech/lines.js`

These wrappers replace functions that tests scrape from `index.html`. Each wrapper calls witness perception. If perception is missing, the wrapper returns `STORES NEED A RECOUNT`.

```js
/**
 * @param {WorldSnapshot} world
 * @param {{ id?: string }} agent
 * @param {number} salt
 * @param {WitnessPerception} perception
 * @returns {string}
 */
export function featuredAgentDialogueLine(world, agent, salt, perception) {}

/**
 * @param {WorldSnapshot} world
 * @param {{ name?: string }} mascot
 * @param {number} salt
 * @param {WitnessPerception} perception
 * @returns {string}
 */
export function mascotDialogueLine(world, mascot, salt, perception) {}

/**
 * @param {WorldSnapshot} world
 * @param {{ profession?: string }} citizen
 * @param {number} salt
 * @param {WitnessPerception} perception
 * @returns {string}
 */
export function citizenDialogueLine(world, citizen, salt, perception) {}

/**
 * @param {WorldSnapshot} world
 * @param {{ id?: string }} crab
 * @param {number} salt
 * @param {WitnessPerception} perception
 * @returns {string}
 */
export function crabDialogueLine(world, crab, salt, perception) {}

/**
 * @param {WorldSnapshot} world
 * @param {number} salt
 * @param {WitnessPerception} perception
 * @returns {string}
 */
export function civicPulseText(world, salt, perception) {}

/**
 * @param {WorldSnapshot} world
 * @param {Object} event
 * @param {number} fallbackIdx
 * @returns {Object|null} District anchor or null.
 */
export function civicPulseAnchor(world, event, fallbackIdx) {}

/**
 * @param {WorldSnapshot} world
 * @param {Camera} camera
 * @param {number} frameCount
 * @param {WitnessPerception} perception
 * @returns {{ id: string, x: number, y: number, color: string, text: string }[]}
 */
export function civicPulseDialogueSources(world, camera, frameCount, perception) {}

/**
 * Visible landmark, mascot, featured, citizen, crab, and civic sources.
 * Quiet mode still computes sources. The speech layer decides whether to show them.
 *
 * @param {{
 *   world: WorldSnapshot,
 *   camera: Camera,
 *   frameCount: number,
 *   perception: WitnessPerception,
 *   actors: Object
 * }} args
 * @returns {{ id: string, x: number, y: number, color: string, text: string }[]}
 */
export function ambientDialogueSources(args) {}
```

`focusNextFeaturedAgent` moves to the discover and camera pair:

```js
/**
 * Cycle the featured cast, navigate to that agent, and request speech.
 *
 * @param {{
 *   world: WorldSnapshot,
 *   camera: CameraController,
 *   speech: SpeechLayer,
 *   frameCount: number,
 *   perception: WitnessPerception
 * }} args
 * @returns {{ name: string }|null}
 */
export function focusNextFeaturedAgent(args) {}
```

`focusGameWonderMoment` stays a camera plus UI cue. It writes interface text. It does not call `addSpeechBubble`.

```js
/**
 * @param {{
 *   world: WorldSnapshot,
 *   camera: CameraController,
 *   setCue: (text: string) => void
 * }} args
 * @returns {boolean} True when a focus moment existed.
 */
export function focusGameWonderMoment(args) {}
```

## i18n

File: `client/i18n/en.js`

```js
/**
 * Default client copy. Keys are stable. Values are English.
 *
 * @typedef {Object} I18nTable
 * @property {string} wordmark
 * @property {string} loading
 * @property {string} offlineToast
 * @property {string} hint
 * @property {string} explore
 * @property {string} world
 * @property {string} overview
 * @property {string} council
 * @property {string} settings
 * @property {string} historyEmpty
 * @property {(day: number) => string} dayLive
 * @property {string} localWorld
 */

/** @type {I18nTable} */
export const en = {};

/**
 * @param {keyof I18nTable} key
 * @returns {string|Function}
 */
export function t(key) {}
```

Required English strings include the current quiet copy and the current `index.html` offline toast: `The shared world didn't load. Use http://localhost:8000 for the live version.`

No default-client string is Spanish.

## Visitor ritual

File: `client/visitor/humans.js`

```js
/**
 * Optional Mirror Trial, chat, omens, and Miracle Records.
 * Quiet default constructs this module and does not mount the overlay.
 *
 * @param {{
 *   getWorld: () => WorldSnapshot,
 *   perception: WitnessPerception,
 *   session: SessionStore,
 *   mountOverlay: boolean
 * }} deps
 * @returns {VisitorRitual}
 */
export function createVisitorRitual(deps) {}

/**
 * @typedef {Object} VisitorRitual
 * @property {() => void} mount
 * @property {() => void} unmount
 * @property {(text: string, nick?: string) => void} chat
 * @property {(act: string) => boolean} castOmen
 */
```

The ritual reads `getWorld()`. It does not fetch `world-state.json`. Visitor messages stay UI records. They do not become canonical citizen memory.

## Test import map

Current tests scrape these names from `index.html`. Version 2.0.0 tests import the replacements.

| Current scrape | Import from | Export |
| --- | --- | --- |
| `minimapToWorld` | `client/render/minimap.js` | `minimapToWorld` |
| `addSpeechBubble` | `client/render/speech.js` | `createSpeechLayer(...).addSpeechBubble` |
| `drawPixelText` | `client/render/pixel-text.js` | `drawPixelText` |
| `normalizePixelSpeech` | `client/render/speech.js` | `normalizePixelSpeech` |
| `wrapPixelSpeech` | `client/render/speech.js` | `wrapPixelSpeech` |
| `foodGatheringRow` | `client/world/history.js` | `foodGatheringRow` |
| `foodNeedsRow` | `client/world/history.js` | `foodNeedsRow` |
| `timberHarvestRow` | `client/world/history.js` | `timberHarvestRow` |
| `constructionRow` | `client/world/history.js` | `constructionRow` |
| `councilReserveRow` | `client/world/history.js` | `councilReserveRow` |
| `featuredAgentDialogueLine` | `client/speech/lines.js` | `featuredAgentDialogueLine` |
| `mascotDialogueLine` | `client/speech/lines.js` | `mascotDialogueLine` |
| `citizenDialogueLine` | `client/speech/lines.js` | `citizenDialogueLine` |
| `crabDialogueLine` | `client/speech/lines.js` | `crabDialogueLine` |
| `civicPulseText` | `client/speech/lines.js` | `civicPulseText` |
| `civicPulseAnchor` | `client/speech/lines.js` | `civicPulseAnchor` |
| `civicPulseDialogueSources` | `client/speech/lines.js` | `civicPulseDialogueSources` |
| `ambientDialogueSources` | `client/speech/lines.js` | `ambientDialogueSources` |
| `showFeaturedAgentPopup` | `client/ui/popup.js` | `showFeaturedAgentPopup` |
| `focusNextFeaturedAgent` | `client/speech/lines.js` | `focusNextFeaturedAgent` |
| `gameWonderFocus` | `client/render/actors.js` | `gameWonderFocus` |
| `smoothNavigateTo` | `client/camera.js` | `createCamera(...).navigateTo` |
| `focusGameWonderMoment` | `client/speech/lines.js` | `focusGameWonderMoment` |
| `GardenCouncilPerception.observe` | `client/council/perception.js` | `observe` |
| `GardenWitnessPerception.*` | `client/witness/perception.js` | same helper names |

Behavior claims stay:

- Quiet mode drops unsolicited speech and keeps forced character speech
- Hidden world labels skip long `drawPixelText` unless requested
- Minimap center and CSS-scaled zoom mapping stay numerically the same
- Counted history rows still surface orchard, rations, woodland, construction, and repair reserve
- Dialogue lines still rotate counted stores and a fixed attitude
- Watch navigation still writes camera cue text and does not add inhabitant speech

Add one new test at the history boundary:

- A daemon fixture `{ day: 221, headline: 'Construction paused: ...', events: [...] }` formats to that headline
- The same fixture must not format to `undefined`
- A row with only `text` still formats to that text

## Ownership invariants

- Only `client/world/load.js` fetches world JSON
- Only `client/world/parse.js` turns raw JSON into `WorldSnapshot`
- Only `client/world/history.js` turns a history row into display text
- Only `client/camera.js` writes `Camera`
- Only `client/session.js` writes `SessionState`
- Only `client/ui/shell.js` writes `PanelView`
- Only `client/audio/music.js` writes audio mute and mood
- Only `client/council/session.js` writes council phase and transcript
- Only `client/render/speech.js` writes the speech bubble list
- `client/main.js` constructs modules and passes getters. It does not keep a second copy of those states
