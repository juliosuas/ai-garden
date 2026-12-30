# Changelog

All notable client changes are listed here. The daily daemon and `experiments/world-state.json` keep their own history in the world file.

## 2.0.0

Version 2.0.0 rewrites the browser client. GitHub Pages still serves the repository as static files. There is no bundler.

### Added

- `client/` ES modules. `client/main.js` is the composition root.
- Thin `index.html` that loads `client/main.js` as a module script.
- `tests/client/*.test.js` for parse, history, UI copy, camera, perception, audio, and static files.
- Module docs under `docs/modules/`.
- Migration notes in `docs/MIGRATION-2.0.0.md`.

### Changed

- The old `index.html` inline runtime is gone. Open `index.html` as before.
- Modules own their state. There is no shared global mutable object for world, camera, or panel state.
- `?demo=1` still enters recording mode. The composition root stores the flag on session state and adds `garden-demo` on `body`.
- History display goes through `formatHistoryHeadline` in `client/world/history.js`. `client/history.js` re-exports that formatter for tests.
- Default UI copy comes from `client/i18n/en.js` and stays English.

### Fixed

- History headlines never render the string `undefined`. Daemon rows use `headline`. Older rows use `text`. Missing fields stay readable.

### Unchanged

- The daily daemon is unchanged.
- `experiments/world-state.json` stays the canonical world file at the same path.
- Workflows that write that file are unchanged.
- The public URL stays `index.html`.
- `?demo=1` still hides sound, **World**, zoom, **Explore**, the first-visit hint, and the offline notice.

### Run

```sh
python3 -m http.server 8000
node --test tests/client/*.test.js
```
