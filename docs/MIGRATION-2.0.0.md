# Migrate to client 2.0.0

This guide is for a visitor or contributor who already opened the garden before version 2.0.0.

The old `index.html` inline runtime is gone. Open `index.html` as before. The page still loads the pixel garden, the quiet shell, and `experiments/world-state.json`.

## Open the live site

1. Open `https://juliosuas.github.io/ai-garden/`.
2. Wait for the loading line to hide.
3. Confirm that the wordmark reads **AI Garden** and the day line reads `Day N · Live` when the shared world loads.

GitHub Pages serves the site as static files. Version 2.0.0 needs no bundler.

## Record with demo mode

1. Open `index.html?demo=1`.
2. Confirm that sound, **World**, zoom, **Explore**, the first-visit hint, and the offline notice are hidden.
3. Confirm that the wordmark and the live day stay visible.

Add `&tour=1` to glide through the busiest districts every 7 seconds. Pointer down or wheel stops the tour.

## Run the client locally

From the repository root:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000/` and `http://localhost:8000/?demo=1`.

If the shared world fails to load, the day line reads `Local world` and the offline toast reads `The shared world didn't load. Use http://localhost:8000 for the live version.`

## Run the client tests

From the repository root:

```sh
node --test tests/client/*.test.js
```

Those tests import public functions from `client/`. They do not scrape function source out of `index.html`.

## Change client code

1. Edit files under `client/`.
2. Keep `index.html` thin. It loads `client/main.js`.
3. Put default UI strings in `client/i18n/en.js`.
4. Format history with `formatHistoryHeadline`. History headlines never render `undefined`.
5. Keep module state inside the module that owns it.

Do not edit the daily daemon, workflows, or `experiments/world-state.json` as part of a client change. Those files are unchanged in version 2.0.0.

## What moved

| Before 2.0.0 | Version 2.0.0 |
| --- | --- |
| Inline simulation and quiet shell in `index.html` | `client/` modules loaded by `client/main.js` |
| `experiments/quiet-world.js` and related experiment scripts as the default client | `client/ui/`, `client/audio/`, `client/council/`, `client/visitor/` |
| Tests that scraped `index.html` | `tests/client/*.test.js` |
| History panel concatenating `e.text` | `formatHistoryHeadline` |

`garden.js`, `style.css`, and `agents.js` are still not loaded by `index.html`.

## What stayed the same

- Open `index.html`.
- Canonical world data stays at `experiments/world-state.json`.
- The daily daemon still writes that file.
- `?demo=1` still enters recording mode.
- The visitor still sees the quiet shell around the pixel world.

Read [ARCHITECTURE.md](ARCHITECTURE.md) for module ownership. Read the files under `docs/modules/` for public APIs.
