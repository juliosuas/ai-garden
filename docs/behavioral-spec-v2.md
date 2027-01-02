# AI Garden browser client behavioral spec, version 2.0.0

This spec records user-visible behavior of the current default client on `main`, then the fixes version 2.0.0 must ship. Tests in `tests/client/` encode the required history, Spanish, and static-file behavior. The rewrite itself is out of scope for this document.

Observed on a static server at `http://127.0.0.1:8765/index.html` with `experiments/world-state.json` day 221. Production ntfy was blocked during that observation.

## Default client

The default page is `index.html`. It loads the pixel canvas, `experiments/music.js`, and `experiments/quiet-world.js`. Quiet-world CSS hides the legacy dashboard. The visitor sees the quiet shell around the living world.

Canonical world data lives in `experiments/world-state.json`. The client fetches `experiments/world-state.json` with a cache-busting query. Opening `index.html` over a static HTTP server loads that file. After a successful load, the day label reads `Day N · Live`, where `N` is `chronicle.day`.

## Home view

On first paint after the world loads, the home view shows:

- the pixel world on `#game`
- the wordmark `AI Garden`
- the day, currently `Day 221 · Live` when the shared world loads
- a sound control, muted, labeled for turning sound on
- a `World` control
- an `Explore` control
- a short hint, `Drag to look around. Tap to discover.`

Explore is disabled until the world is ready, then enabled. The first visit starts on the capital district when one exists. Explore advances through named landmarks and writes the place name under the control.

Sound stays off until a user gesture. On load, `GardenMusic` is muted and not playing. The sound control and the Settings ambient-sound control start audio only after a click. A stored preference that music was on last visit still waits for a press.

If the shared world fails to load, the default client shows the English offline toast `The shared world didn't load. Use http://localhost:8000 for the live version.` and the day label `Local world`.

## World panel

`World` opens one dialog titled `Your world`. Tabs: `Overview`, `Council`, `Settings`.

Overview shows:

- resident count, living citizens, labeled `residents`
- plant count, labeled `plants`
- the command map, with the note `Tap the map to travel.`
- `Latest traces`, the last few event headlines from recent history

On the observed load, Overview showed 435 residents, 457 plants, and these traces:

- `Orchard: Food stores meet the bounded communal reserve; the orchard rests. Stock 32/32 (winter).`
- `Communal meal: 18/18 food shared among 433 inhabitants; 16 stored.`
- `Woodland: Timber stores are sufficient; the woodland rests. Stock 21/24.`

Council hosts the live agent theatre. Settings exposes world labels, ambient sound, reduce motion, and pace 1× / 2× / 3×.

At 390px viewport width the World panel opens as a bottom sheet the full viewport width. Overview, tabs, map, and traces remain reachable. Zoom controls hide at this width on the current client. Version 2.0.0 must keep the World panel usable at 390px.

## History and traces

`experiments/world-state.json` stores two history row shapes.

Older rows use `text`. Example, day 14:

```json
{ "day": 14, "visit": 191, "agent": "Jeffrey", "text": "🗺️ The Night of Many Maps. ...", "timestamp": "2026-03-28T02:54:00Z" }
```

Daemon rows use `headline` and nested `events`. They have no `text`. Example, day 221:

```json
{ "day": 221, "headline": "• Construction paused: Work requires 4 available wood and 2 stone; the repair reserve stays protected. Available wood 16; stone 0.", "events": [ ... ] }
```

Current Overview traces already pick string event headlines, so Latest traces on the quiet home view did not show `undefined` on the observed load.

The legacy history renderer in `index.html` concatenates `e.text`. A daemon row therefore renders the word `undefined`. Version 2.0.0 must not do that.

Required formatter behavior, owned at `client/history.js` after the rewrite, and provided now as the spec oracle:

- Daemon rows use `headline` when it is a non-empty string.
- Older rows use `text` when `headline` is missing.
- If `headline` is missing or not a string, including an object, the formatter still returns a readable string.
- The formatter picks a real string. It never returns the word `undefined`.
- History views and Latest traces never render the string `undefined`.

## Recording mode

`?demo=1` adds `garden-demo` on `body`. CSS hides sound, World, zoom, Explore, the hint, and the offline notice. The wordmark `AI Garden` and the day stay visible. The pixel world stays visible.

## Mobile layout

At 390px width the home view still shows the wordmark, day, sound, World, and Explore. The World panel is usable: tabs, Overview counts, map, and traces fit the viewport.

## Static deployment

`index.html` and `experiments/world-state.json` must exist as static files. A static server that serves the repo root can open the default client and load the shared world with no application backend.

## Spanish UI

Search of client HTML, CSS, and JS found one Spanish UI string:

| File | String |
| --- | --- |
| `experiments/openclaw-garden.html` | `Sin conexión — mostrando última versión guardada` |

The default client files `index.html`, `experiments/quiet-world.js`, `experiments/quiet-world.css`, `experiments/music.js`, `experiments/humans.js`, `experiments/agent-theatre.js`, and `experiments/agent-theatre.css` contain no Spanish UI strings. Version 2.0.0 must ship English UI. Any remaining copy of that offline toast must be translated.

## Version 2.0.0 files this spec covers

Version 2.0.0 must ship a default `index.html` and `experiments/world-state.json`. UI files the Spanish test scans:

- `index.html`
- `client/` JavaScript and CSS, including `client/history.js`
- `experiments/quiet-world.js`
- `experiments/quiet-world.css`
- `experiments/music.js`
- `experiments/humans.js`
- `experiments/agent-theatre.js`
- `experiments/agent-theatre.css`
- `experiments/openclaw-garden.html`, if that page remains in the tree

## Shared state

The current client keeps mutable globals such as `world`, `sharedWorldLoaded`, camera fields, and `GardenMusic` module state. Version 2.0.0 must not share global mutable state across the new client. Each module owns its state, or receives it as an argument.

## Out of scope for this QA pass

Do not rewrite the client here. Do not change the daily daemon, workflows, or `experiments/world-state.json`. Do not post to ntfy or live chat.
