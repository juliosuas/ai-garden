# Client 2.0.0 architecture

Version 2.0.0 is a static browser client. GitHub Pages serves the repository root. There is no bundler. `index.html` loads `client/main.js` as an ES module. That file constructs every other module.

The daily daemon and `experiments/world-state.json` are unchanged. The client fetches that JSON. It does not write it.

## Why the client is split

The previous default page kept the simulation, camera, and quiet shell in one document. Tests scraped function source out of `index.html` because those functions closed over globals such as `world` and `camX`.

Version 2.0.0 uses a composition root plus modules that each own their state. `client/main.js` constructs modules, passes getters, and starts the loop. Cross-module calls go through constructors or the methods those constructors return.

This shape keeps one writer for each piece of state. A test can import a named function without scraping HTML.

## Data shapes

Five shapes cross module boundaries. Field lists live in `client/types.js`.

- `WorldSnapshot` is the parsed, frozen copy of `experiments/world-state.json`. The loader owns it.
- `HistoryEntry` is one chronicle row after parse. `headline` is always a string.
- `SessionState` is visitor-local preference and mode, including `demo` for `?demo=1`.
- `Camera` is the view onto the 2304 by 1728 world. The camera module is the only writer.
- `PanelView` is the World panel. The UI module is the only writer.

Parse happens once at the load boundary. After `parseWorldSnapshot`, internal code trusts `WorldSnapshot` and `HistoryEntry`.

## Module ownership

| Module | Files | Owns |
| --- | --- | --- |
| Composition root | `client/main.js` | Construction order, the animation loop, wiring |
| Types | `client/types.js` | JSDoc typedefs. No runtime state |
| World load | `client/world/load.js` | Fetch, offline fallback, the current snapshot |
| World parse | `client/world/parse.js` | Boundary validation and freeze |
| History format | `client/world/history.js` | Headline text and counted rows |
| Session | `client/session.js` | `SessionState` and `localStorage` prefs |
| Camera | `client/camera.js` | `Camera` |
| Input | `client/input.js` | Drag, pinch, wheel, keys, tap versus drag |
| Render | `client/render/*.js` | Canvas, pixel font, speech bubbles, minimap |
| UI | `client/ui/*.js` | Quiet shell, `PanelView`, discover, popups |
| Audio | `client/audio/music.js` | AudioContext, mute, mood, season |
| Council | `client/council/*.js` | Session phase, transcript, civic counts |
| Witness | `client/witness/perception.js` | Counted speech lines |
| Speech lines | `client/speech/lines.js` | Dialogue wrappers |
| i18n | `client/i18n/en.js` | Default UI strings |
| Visitor ritual | `client/visitor/humans.js` | Chat, omens, Miracle Records |

Only `client/world/load.js` fetches world JSON. Council, visitor, and UI receive the snapshot from the composition root.

The visitor ritual is constructed with `mountOverlay: false`. Quiet mode does not show its overlay. The module still owns its state.

## Load path

1. `index.html` loads `client/main.js`.
2. `startGardenApp` reads `location.search`. If `demo=1`, it sets `SessionState.demo` and adds `garden-demo` on `body`.
3. The root constructs session, camera, audio, council, minimap, render loop, quiet shell, and visitor ritual.
4. `loadWorldSnapshot` fetches `experiments/world-state.json` with a cache-busting query.
5. On success, parse freezes a shared snapshot. On failure, parse builds an offline snapshot.
6. The shell refreshes. The council starts. The render loop starts.

If fetch fails, the day line reads `Local world`.

## History headlines

Daemon history rows carry `headline` and nested `events`. They do not carry `text`. The old `index.html` history renderer concatenated `e.text`, so a panel could show the string `undefined`.

Version 2.0.0 fixes display at the history formatter.

1. `parseHistoryEntry` always sets `headline` to a string.
2. `formatHistoryHeadline` prefers a string `headline`, then a string `text`.
3. If both are missing, the formatter returns `Day N` when `day` is present, otherwise `History entry unavailable.`
4. History headlines never render `undefined`.

Overview traces use nested event headlines. Empty history shows `History begins with what happens here.`

## Recording mode

`?demo=1` is recording mode. CSS hides sound, **World**, zoom, **Explore**, the first-visit hint, and the offline notice. The wordmark and the live day stay visible. The camera holds the capital. The place caption shows the district name and population.

`?demo=1&tour=1` glides through the busiest districts every 7 seconds. Pointer down or wheel cancels the tour. Demo mode does not queue canvas speech for a tap.

## Deployment and local run

Relative ES module imports work when the host serves `.js` as JavaScript. Cache-busting query strings are not required.

```sh
python3 -m http.server 8000
node --test tests/client/*.test.js
```

Open `http://localhost:8000/` after the static server starts.

## Related docs

- [MIGRATION-2.0.0.md](MIGRATION-2.0.0.md) for the move off the inline runtime
- [modules/data.md](modules/data.md) for load, parse, history, and session
- [modules/render.md](modules/render.md) for camera, input, and canvas
- [modules/ui.md](modules/ui.md) for the quiet shell
- [modules/audio.md](modules/audio.md) for ambient music
- [modules/council.md](modules/council.md) for the session council
- [modules/visitor.md](modules/visitor.md) for the visitor ritual
