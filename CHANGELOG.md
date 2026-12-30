# Changelog

## 2.0.0 — 2026-12-30

AI Garden 2.0 is a client release. The living page is still `index.html`. The canvas runtime now lives in `js/garden/runtime.js`, with styles in `css/garden.css`. The default visitor shell is `experiments/quiet-world.js` and `experiments/quiet-world.css`. Overlays stay in `experiments/`.

Canonical state stays `experiments/world-state.json`. The daily daemon still writes that file and the README live block. No world-state rewrite is required.

The history panel reads `text` when present, otherwise `headline`. Chronicle rows no longer render as `undefined`.

Browser localStorage keys are unchanged.

`agent-manifest.json` keeps `current_version` at 115 because the validator requires `current_version <= world.version`. `app_version` is `2.0.0`.

`garden.js` and `style.css` remain in the repo as earlier garden files. They are not the living engine.
