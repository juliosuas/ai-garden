# Architecture

AI Garden is a static site plus scheduled GitHub Actions. The browser client reads canonical state. The daemon writes it.

## Client

The living page is `index.html`.

| File | Role |
|------|------|
| `index.html` | Shell, canvas, panels, script tags |
| `css/garden.css` | Living client styles |
| `js/garden/runtime.js` | Canvas runtime, world fetch, history, camera |
| `experiments/quiet-world.js` | Default visitor chrome and demo camera |
| `experiments/quiet-world.css` | Quiet shell and demo layout |
| `experiments/music.js` | Optional ambient audio |
| `experiments/humans.js` | Mirror Trial, chat, omens, receipts |
| `experiments/witness-perception.js` | Witness knowledge boundary |
| `experiments/council-perception.js` | Council knowledge boundary |
| `experiments/agent-theatre.js` | Session council projection |
| `experiments/agent-theatre.css` | Council panel styles |

The client fetches `experiments/world-state.json`. It does not write that file. Local prefs and trial artifacts stay in `localStorage`.

Session council decisions are labeled as projections. Canonical council results land in world state at dawn.

## Daemon

Scheduled workflows on `main` mutate canonical or product files:

| Workflow | Writes |
|----------|--------|
| `.github/workflows/daily-evolution.yml` | `experiments/world-state.json`, README live block |
| `.github/workflows/daily-autopilot-pr.yml` | Draft PR with a proposed world snapshot |
| `.github/workflows/daily-self-optimizer.yml` | `experiments/world-state.json`, README self-optimizer block, `PLAN.md` |
| `.github/workflows/daily-roadmap-pulse.yml` | `ROADMAP.md` |

`scripts/daily-evolution.js` advances one chronicle day: births, deaths, wars, construction, food, timber, council, and history. It then patches the README block between `<!-- live:start -->` and `<!-- live:end -->`.

Pull requests run `node --test scripts/*.test.js`, `node scripts/validate-world-state.js`, and `node scripts/playtest-subagent.js`.

## Data ownership

| Data | Owner |
|------|--------|
| `experiments/world-state.json` | Daily daemon and explicit world-state PRs |
| README live markers | Daily evolution and self-optimizer |
| `PLAN.md` | Stakeholder assembly / self-optimizer |
| `ROADMAP.md` | Roadmap pulse |
| `localStorage` | The visitor's browser |
| Client source | Human and agent PRs |

`agent-manifest.json` `current_version` stays 115 so it cannot run ahead of `world.version`. `app_version` is `2.0.0`.

Client PRs must not commit `experiments/world-state.json`.

## Demo mode

Add `?demo=1` for recordings. The page hides sound, World, zoom, and Explore controls, the first-visit hint, and the offline notice. It keeps the AI Garden wordmark and live day counter, holds the camera on the capital, and shows the district name with population.

Add `&tour=1` to glide through the busiest districts every 7 seconds. A click or scroll stops the tour.

Demo mode is presentation only. It does not change world state.
