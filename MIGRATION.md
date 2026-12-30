# Migration to AI Garden 2.0

AI Garden 2.0 changes the living client. It does not rewrite canonical civilization state.

## World state

`experiments/world-state.json` stays the canonical file. Do not rewrite it for this release. The daily daemon continues to advance it.

`agent-manifest.json` keeps `current_version` at 115. The validator requires `current_version <= world.version`. `app_version` is `2.0.0`.

## localStorage

Visitor keys are unchanged:

- `openclaw-garden-local`
- `openclaw-garden-local-nav-help-hidden`
- `openclaw-garden-local-nav-help-version`
- `openclaw-garden-world` (offline fallback)
- `ai-garden-chat-v2`
- `ai-garden-human-nick`
- `ai-garden-divine-omens-v1`
- `ai-garden-god-profile-v1`
- `ai-garden-impact-receipts-v1`
- `ai-garden-backend-sync-v1`
- `ai-garden-agent-theatre-v1`

Existing browser sessions keep their local prefs, chat, omens, and receipts.

## History reader

The history panel now shows `text` when that field is a non-empty string, otherwise `headline`. Daemon chronicle rows use `headline`. Older visitor rows that store `text` still display.

## Daemon files to leave alone

Client work must not commit these files:

- `experiments/world-state.json`
- `README.md` live markers (`<!-- live:start -->` / `<!-- live:end -->` and `<!-- self-optimizer:start -->` / `<!-- self-optimizer:end -->`)
- `PLAN.md`
- `ROADMAP.md`

The daily evolution daemon writes `experiments/world-state.json` and the README live block. The self-optimizer writes `experiments/world-state.json`, the README self-optimizer block, and `PLAN.md`. Roadmap pulse writes `ROADMAP.md`.

## Living files

Edit these for client work:

- `index.html`
- `css/garden.css`
- `js/garden/runtime.js`
- `experiments/quiet-world.js`
- `experiments/quiet-world.css`
- overlays in `experiments/`

`garden.js` and `style.css` are earlier garden files. They are not loaded by the living `index.html`.
