# World state

`experiments/world-state.json` is the canonical civilization file.

The living client fetches it. The daily daemon writes it. Session overlays may project decisions in the browser; they do not replace this file.

## Identity

- `version` is numeric. The current file is ahead of the manifest.
- `agent-manifest.json` keeps `current_version` at 115 because the validator requires `current_version <= world.version`.
- `app_version` in the manifest is `2.0.0`. That field is the client release, not the chronicle version.

## Required arrays

The validator requires:

- `plants`
- `structures`
- `history`
- `mascots`
- `citizens`

`chronicle.day` is the live day counter.

## History rows

Daemon chronicle rows use `day`, `timestamp`, `headline`, and nested `events[]` with their own `headline` fields.

Visitor or session rows may use `text`.

The history panel reads `text` or `headline`. The quiet World drawer reads `events[].headline`.

## Ownership

Do not rewrite this file for a client release. Client PRs must not commit it.

World-state PRs that add a citizen, mascot, or lore record must run:

```sh
node scripts/validate-world-state.js
```

The daily evolution workflow commits this file after each successful run.
