# Daemon

The daily daemon is GitHub Actions plus Node scripts. It runs on `main` with no human in the loop.

## Daily evolution

Workflow: `.github/workflows/daily-evolution.yml`  
Schedule: 04:11 UTC  
Script: `scripts/daily-evolution.js`

The script reads `experiments/world-state.json`, advances one day, writes the file back, and patches the README live block.

The commit adds only:

- `experiments/world-state.json`
- `README.md`

Leave those daemon writes alone in client PRs. Do not hand-edit the README live markers.

## Other scheduled writers

| Workflow | Time (UTC) | Writes |
|----------|------------|--------|
| Daily autopilot PR | 05:37 | Draft PR |
| Daily self-optimizer | 06:23 | `experiments/world-state.json`, README self-optimizer block, `PLAN.md` |
| Daily roadmap pulse | 07:17 | `ROADMAP.md` |

Writers share the `ai-garden-main-writers` concurrency group.

## Supporting scripts

`scripts/daily-evolution.js` calls council, construction, food, timber, society, narrative, and visual refresh modules under `scripts/`.

`scripts/validate-world-state.js` checks JSON shape, mascot identity, and that `agent-manifest.current_version` is not ahead of `world.version`.

## Client relationship

The client reads the world file the daemon writes. Client PRs change presentation and tests. They do not commit `experiments/world-state.json`.
