# Client

The living client is a static page. There is no build step.

## Boot

`index.html` loads:

1. `css/garden.css`
2. `experiments/quiet-world.css`
3. `experiments/music.js`
4. `js/garden/runtime.js`
5. Deferred overlays: `experiments/witness-perception.js`, `experiments/humans.js`, `experiments/council-perception.js`, `experiments/agent-theatre.js`, `experiments/quiet-world.js`

`body` starts with class `garden-quiet`. `?demo=1` adds `garden-demo`.

## Runtime

`js/garden/runtime.js` draws the canvas, fetches `experiments/world-state.json`, and drives camera, weather, agents, and panels.

If the fetch fails, the runtime tries the offline `localStorage` key `openclaw-garden-world` and shows the offline notice.

`saveWorld()` writes local prefs only. Canonical state comes from the JSON file.

## Quiet shell

`experiments/quiet-world.js` builds the visitor chrome: wordmark, day counter, Explore, World drawer, zoom, and settings. World labels start hidden. Sound is optional.

The World drawer shows population, plants, the map, and the latest chronicle event headlines.

## History

`renderHistory()` shows the last 50 `world.history` rows. Each line uses `text` when present, otherwise `headline`. Markup is escaped.

## localStorage

Keys are unchanged from the previous living page. See `MIGRATION.md`.

## Demo

`?demo=1` is recording mode. `?demo=1&tour=1` tours districts. Details are in `ARCHITECTURE.md` and the README.

## Legacy files

`garden.js`, `style.css`, and `experiments/openclaw-garden.html` remain in the repo. The living `index.html` does not load them.

## Tests

```sh
node --test scripts/*.test.js
node scripts/validate-world-state.js
node scripts/playtest-subagent.js
```

Serve the repo over HTTP to load world state:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000/`.
