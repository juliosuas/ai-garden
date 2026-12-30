# AI Garden client 2.0.0 architecture

This document is the design for the browser client rewrite. It does not implement the rewrite. The live files under the repository root and `experiments/` stay the behavioral reference until implementers land `client/`.

The current default UI is the quiet shell. A visitor sees the **AI Garden** wordmark, the live day, sound, the **World** panel with **Overview**, **Council**, and **Settings**, **Explore**, zoom, tap to discover, and `?demo=1`. The canvas remains a pixel-art garden. GitHub Pages serves the site as static files.

## Data shapes first

Every later module reads or writes one of these five shapes. Full field lists live in `docs/module-contracts-v2.md`.

`WorldSnapshot` is the parsed, frozen copy of `experiments/world-state.json`. The loader owns it. No other module fetches that file. No other module mutates it.

`HistoryEntry` is one chronicle row after parse. Daemon rows carry `headline` and nested `events`. They do not carry `text`. Local session notes, if any, may carry `text`. After parse, `headline` is always a string.

`SessionState` is visitor-local preference and mode. It includes mute, labels, reduced motion, pace, demo flags, and visit count. It is not canonical world state.

`Camera` is the view onto the 2304 by 1728 world. It holds origin, integer scale, viewport size, and a mode. The camera module is the only writer.

`PanelView` is the World panel. It is closed, or it is open on `overview`, `council`, or `settings`. The UI module is the only writer.

## Chosen shape

The client is a composition root plus modules that each own their state. `index.html` becomes a thin document. `client/main.js` constructs every module, passes explicit dependencies, and starts the loop. Cross-module calls go through constructors or the methods those constructors return. There is no shared global mutable object.

Parse happens once at the load boundary. After `parseWorldSnapshot`, internal code trusts `WorldSnapshot` and `HistoryEntry`. History display always goes through `formatHistoryHeadline`. That function is the fix for the `undefined` headline bug.

This shape was chosen because each piece of state has one owner, each task has one path, and a test can import a named function without scraping HTML.

## Rejected alternative

The rejected shape keeps the current IIFE and global style, then splits `index.html` into files that still read and write `window.world`, `window.camX`, `window.SCALE`, and `window.worldLabelsVisible`.

That split would look modular in the file tree. It would keep the same coupling. Quiet-world.js today reaches into those globals, mutates the camera, and clicks hidden legacy buttons. Agent-theatre.js and humans.js each fetch `world-state.json` again. Tests scrape function source out of `index.html` because the functions close over those globals.

A second rejected shape is an event bus. Modules would publish camera, world, and panel events. Callers would not know who listens. Reader load would rise. Tests would assert on bus traffic instead of return values.

The composition root costs an explicit wiring file. That cost is paid once. The global split would keep paying it on every later change.

## Module list and ownership

| Module | Files | Owns | Does not own |
| --- | --- | --- | --- |
| Composition root | `client/main.js` | Construction order, the animation frame loop, wiring | Domain state |
| Types | `client/types.js` | JSDoc typedefs for the five shapes | Runtime state |
| World load | `client/world/load.js` | Fetch, offline fallback, the current `WorldSnapshot` | Camera, panels, audio |
| World parse | `client/world/parse.js` | Boundary validation and freeze | Fetch |
| History format | `client/world/history.js` | Headline text, overview traces, story-log rows | DOM |
| Session | `client/session.js` | `SessionState` and `localStorage` prefs | Canonical world |
| Camera | `client/camera.js` | `Camera` | Pointer devices |
| Input | `client/input.js` | Drag, pinch, wheel, keys, tap versus drag | Camera fields |
| World render | `client/render/*.js` | Canvas, pixel font, speech bubbles, minimap pixels, actor motion | Panel DOM |
| UI panels | `client/ui/*.js` | Quiet shell, `PanelView`, discover caption, popups, demo chrome | World parse |
| Audio | `client/audio/music.js` | AudioContext, mute, mood, season | Button labels |
| Council session | `client/council/session.js` | Observe, propose, debate, vote, act timers and transcript | Canonical dawn council |
| Council perception | `client/council/perception.js` | Allowlisted civic counts for the council | Visitor identity |
| Witness perception | `client/witness/perception.js` | Counted resident, crab, citizen, mascot, and civic lines | Narrative prose |
| Speech lines | `client/speech/lines.js` | Dialogue wrappers the current tests scrape from `index.html` | Perception tables |
| i18n | `client/i18n/en.js` | Every default-client UI string | Lore inside world JSON |
| Visitor ritual | `client/visitor/humans.js` | Chat, omens, Miracle Records, localStorage for that ritual | Default quiet chrome |

Perception modules stay pure. They already export `observe` and line helpers. Version 2.0.0 moves those files under `client/` and keeps the same behavior. Node tests that `require` the perception files switch to the new paths in the same wave that moves them.

The visitor ritual is constructed by the composition root. Quiet mode does not show its overlay, matching today’s `body.garden-quiet` rule. The module still owns its state so a later product change can show the ritual without putting chat state on `window`.

## Public API summary

Each module exports constructors or pure functions. Instances expose methods. Instances do not export their internal objects for mutation. Callers that need a value call a getter that returns a copy or a frozen snapshot.

The contracts document names every public function, including the replacements for functions that tests currently scrape from `index.html`.

## File tree

GitHub Pages keeps serving the repository root. The public URL stays `index.html`. Canonical world data stays at `experiments/world-state.json` because the daily daemon writes that path. The rewrite does not move the daemon, workflows, or that JSON file.

```
index.html
client/
  main.js
  types.js
  session.js
  camera.js
  input.js
  world/
    load.js
    parse.js
    history.js
  render/
    loop.js
    tiles.js
    civilization.js
    actors.js
    speech.js
    pixel-text.js
    minimap.js
  ui/
    shell.js
    panels.js
    discover.js
    popup.js
  audio/
    music.js
  council/
    session.js
    perception.js
  witness/
    perception.js
  speech/
    lines.js
  visitor/
    humans.js
  i18n/
    en.js
  styles/
    canvas.css
    quiet.css
    council.css
    visitor.css
docs/
  architecture-v2.md
  module-contracts-v2.md
```

`index.html` keeps charset, viewport, title, description, canonical URL, Open Graph tags, and the favicon. It links the four stylesheets under `client/styles/`. It contains one canvas, one loading node, one offline toast, and one popup host. It loads `<script type="module" src="client/main.js"></script>`. It does not contain the simulation, the quiet shell markup, or inline handlers.

Quiet shell markup moves into `client/ui/shell.js`, which creates the same controls the visitor sees today.

## Recording mode, mobile layout, pixel art, and Pages

`?demo=1` is read once in the composition root and stored on `SessionState.demo`. The root adds `garden-demo` on `body` before first paint, matching the current inline script. Demo mode hides sound, **World**, zoom, **Explore**, the first-visit hint, and the offline notice. It keeps the wordmark and the live day. The camera holds the capital. The place caption shows the district name and population. `&tour=1` glides through the busiest districts every 7 seconds. Pointer down or wheel cancels the tour. Layout stays tuned for 1920 by 1080 and 1080 by 1920 captures. Demo mode does not queue canvas speech for a tap, matching the current recording rule.

Mobile layout follows the quiet stylesheet, not the hidden legacy tools dock. At `max-width: 600px` the World panel is a bottom sheet, the zoom cluster hides, and pinch zoom remains. Tap targets stay at least 44px. Safe-area insets stay on the header and footer. The viewport meta tag continues to allow browser zoom.

Pixel-art identity stays on the canvas. The 2d context sets `imageSmoothingEnabled` to false. CSS keeps `image-rendering: pixelated` and `crisp-edges`. Scale is an integer from the viewport minimum through 6. Quiet start uses scale 3 and travels to the capital or the first landmark. World labels stay off until Settings turns them on. Requested speech still draws. The pixel font and uppercase speech wrap stay.

Static Pages deployment needs no bundler. Relative ES module imports work when Pages serves `.js` as JavaScript. `client/main.js` imports the rest. Cache-busting query strings may be added on the `index.html` module tag. They are not required for correctness. A local check is `python3 -m http.server` from the repository root, then open `/` and `/?demo=1`.

## History headline bug

Measured fact: daemon `history` entries have `headline` and nested `events`. They do not have `text`. `index.html` `renderHistory` concatenates `e.text`, so a history panel shows the string `undefined`. Quiet overview already keeps only string `event.headline` values. The bug remains wherever history is shown.

Version 2.0.0 fixes this at the history formatter boundary.

1. `parseHistoryEntry` copies a daemon row into a `HistoryEntry`. If `headline` is a non-empty string, that value is kept. Otherwise the parser uses the first nested event headline that is a string. Otherwise `headline` becomes `''`. The parser never leaves `headline` undefined.
2. `formatHistoryHeadline(entry)` returns `entry.headline` when it is a non-empty string. Else it returns `entry.text` when that is a non-empty string. Else it returns `''`. It never returns the string `undefined`.
3. Overview traces, any history list, ticker lines, and story-log rows call `formatHistoryHeadline` or the existing row helpers. Those row helpers already read `event.headline`. They stay, and they receive parsed entries.

`renderHistory` as a DOM writer in `index.html` goes away with the hidden history panel. The formatter remains the single display rule.

## Remaining Spanish UI strings

A search of client HTML, JS, and CSS found one remaining Spanish UI string.

| File | String |
| --- | --- |
| `experiments/openclaw-garden.html` | `🌐 Sin conexión — mostrando última versión guardada` |

`index.html` already uses the English offline toast. Quiet shell strings are English. Version 2.0.0 default client strings come from `client/i18n/en.js` and stay English. The openclaw experiment page is not the default client. See dropped items below.

## What is dropped, and why

The default visitor already cannot see the legacy dashboard. Quiet CSS hides the top bar, history, stats, memory, tools dock, events ticker, story primer, message board, fork button, and humans overlay. Version 2.0.0 drops that hidden chrome from the default document. Keeping it would preserve a second UI that the product no longer shows.

Dropped from the default client:

- Inline simulation in `index.html`
- Hidden history, stats, and memory panels, including `renderHistory` writing `e.text`
- Hidden tools dock, mobile TOOLS button, photo mode, ambience FX button, and message board
- Hidden events ticker and story log panel as visible chrome. Counted story-log row helpers remain as pure functions because tests and playtest still require those behaviors
- Duplicate fetches of `world-state.json` from theatre and humans. One loader owns the snapshot
- Shared globals `world`, `camX`, `camY`, `SCALE`, `worldLabelsVisible`, `prefersReducedMotion`, and `gameSpeed`
- `experiments/openclaw-garden.html` as a second living client. It still holds the Spanish offline toast. The default URL is `index.html`

Kept, because the quiet product or current tests still need the behavior:

- Quiet shell, World panel, Explore, zoom, tap to discover, `?demo=1`
- Pixel canvas, civilization projection, citizens, mascots, featured agents, crabs
- Session council in the Council tab
- Witness and council perception boundaries
- Optional ambient music
- Counted history row helpers
- Speech rules: quiet mode suppresses unsolicited bubbles and keeps requested speech
- Visitor ritual module, unmounted from quiet chrome

`garden.js`, `style.css`, and `agents.js` are not loaded by current `index.html`. The rewrite does not pull them into `client/`.

`scripts/playtest-subagent.js` currently searches `index.html` for legacy ids and function source. Those checks describe the old document. After the rewrite, playtest must assert the quiet client and the new public functions. This design does not keep dead markup so that old string checks pass.

## Implementation order

Temporary breakage of the live page is acceptable on implementer branches. `main` stays on the current client until the integrator lands a complete `client/` tree and a thin `index.html`. Do not ship a half-wired composition root to Pages.

Phase 0 lands first, on one branch, before parallel work. It adds types, parse, history formatters, i18n strings, empty module stubs that export the contracted names, the thin `index.html`, and `client/main.js` that constructs stubs. Check: `parseWorldSnapshot` and `formatHistoryHeadline` unit tests pass. A daemon history fixture never formats to `undefined`.

After phase 0, four implementers work in parallel. Their files do not overlap.

Implementer A owns data and session.

- `client/world/load.js`
- `client/world/parse.js`
- `client/world/history.js`
- `client/session.js`
- `client/types.js`

Check: fetch success yields a frozen `WorldSnapshot`. Fetch failure yields the offline snapshot and a toast flag. History helpers return counted headlines.

Implementer B owns camera, input, and render.

- `client/camera.js`
- `client/input.js`
- `client/render/loop.js`
- `client/render/tiles.js`
- `client/render/civilization.js`
- `client/render/actors.js`
- `client/render/speech.js`
- `client/render/pixel-text.js`
- `client/render/minimap.js`
- `client/styles/canvas.css`

Check: `minimapToWorld` matches the current center and edge mapping. Quiet `addSpeechBubble` ignores unsolicited lines. `drawPixelText` hides long labels until requested or enabled. Drag, pinch, wheel, and arrows move the camera.

Implementer C owns UI, i18n, and discover.

- `client/ui/shell.js`
- `client/ui/panels.js`
- `client/ui/discover.js`
- `client/ui/popup.js`
- `client/i18n/en.js`
- `client/styles/quiet.css`

Check: default chrome matches the quiet shell. Overview traces are string headlines. Mobile bottom sheet works. `?demo=1` hides the listed controls. No UI string is Spanish.

Implementer D owns audio, council, witness, speech lines, and the visitor ritual.

- `client/audio/music.js`
- `client/council/session.js`
- `client/council/perception.js`
- `client/witness/perception.js`
- `client/speech/lines.js`
- `client/visitor/humans.js`
- `client/styles/council.css`
- `client/styles/visitor.css`

Check: mute toggles. Council cycles without a second world fetch. Resident, crab, citizen, mascot, and civic lines match current perception tests. Speech wrappers import those lines.

The integrator owns `client/main.js` and `index.html` after the four land. The integrator wires constructors, starts the loop, and updates tests so they import the public functions named in the contracts. The integrator does not edit the daily daemon, workflows, or `experiments/world-state.json`.

Existing tests that scrape `index.html` keep their behavior claims. They change only the load path, from HTML slices to imports. The contracts list each old function name and the new export.

## Constraints this design keeps

Do not implement this rewrite in the architecture pass. Do not edit live client files from this pass. Do not modify the daily daemon, workflows, or `experiments/world-state.json`. Pull requests 46, 47, and 48 stay untouched.
