# Data modules

These modules load, parse, and format world data. They also hold visitor-local session state. Modules own their state. Callers read copies or frozen snapshots.

The daily daemon and `experiments/world-state.json` are unchanged. The loader fetches that file. No data module writes it.

## Files

| File | Role |
| --- | --- |
| `client/types.js` | JSDoc typedefs and world size constants |
| `client/world/load.js` | Fetch and offline fallback |
| `client/world/parse.js` | Boundary parse and freeze |
| `client/world/history.js` | Headline and counted-row formatters |
| `client/history.js` | Re-export of the history formatters |
| `client/session.js` | `SessionState` and local prefs |

## World load

`client/world/load.js` is the only module that fetches world JSON.

```js
export async function loadWorldSnapshot(options) {}
export function getWorldSnapshot() {}
```

`loadWorldSnapshot` fetches `experiments/world-state.json` with a cache-busting query. On success it parses with `{ shared: true }` and returns `{ snapshot, offline: false }`. On failure it parses the offline fallback and returns `{ snapshot, offline: true }`.

Offline fallback order:

1. Parsed empty defaults with `day = 1`
2. If `localStorage['openclaw-garden-world']` parses, overlay plants, structures, history, and related local fields
3. Set `shared` to false

`getWorldSnapshot` returns the last parsed snapshot. Before the first load it returns a frozen empty snapshot.

## World parse

```js
export function parseWorldSnapshot(raw, options) {}
export function parseHistoryEntry(raw) {}
```

`parseWorldSnapshot` turns untrusted JSON into a frozen `WorldSnapshot`. Missing arrays become empty arrays. Missing objects become safe defaults. History rows pass through `parseHistoryEntry`. `day` comes from `chronicle.day`, then `raw.day`, then `1`.

`parseHistoryEntry` headline rule:

1. If `raw.headline` is a non-empty string, use it trimmed.
2. Else if a nested event has a non-empty string `headline`, use the first such headline trimmed.
3. Else if `raw.text` is a non-empty string, use it trimmed.
4. Else use `''`.

After parse, `headline` is always a string. It is never `undefined`.

## History format

```js
export function formatHistoryHeadline(entry) {}
export const formatHistoryEntry = formatHistoryHeadline;
export function latestTraceHeadlines(history) {}
export function councilReserveRow(history) {}
export function constructionRow(history) {}
export function timberHarvestRow(history) {}
export function foodGatheringRow(history) {}
export function foodNeedsRow(history) {}
export function countedHistoryRows(history) {}
```

`formatHistoryHeadline` display rule:

1. If `entry` is null or not an object, return `History entry unavailable.`
2. If `headline` is a non-empty string, return that string.
3. Else if `text` is a non-empty string, return that string.
4. Else if `day` is a number or a non-empty string, return `Day ` plus that day.
5. Else return `History entry unavailable.`

History headlines never render the string `undefined`. Object headlines fall through. Tests import `formatHistoryEntry` from `client/history.js`.

`latestTraceHeadlines` walks the last three history rows, newest first, then nested events. It keeps only events whose `headline` is a non-empty string. It returns at most three headlines.

Counted row helpers search the last three history rows, newest first:

| Helper | Match | Label |
| --- | --- | --- |
| `councilReserveRow` | `event.kind === 'council-consequence'` | `Repair reserve · Day N` |
| `constructionRow` | `event.construction.type === 'funded-construction-v1'` | `Public work · Day N` |
| `timberHarvestRow` | `event.timberHarvest.type === 'woodland-timber-v1'` | `Woodland · Day N` |
| `foodGatheringRow` | `event.foodGathering.type === 'orchard-food-v1'` | `Orchard · Day N` |
| `foodNeedsRow` | `event.foodNeeds.type === 'communal-rations-v1'` | `Rations · Day N` |

`countedHistoryRows` returns those rows in orchard, rations, woodland, public work, repair reserve order. Null rows are dropped.

## Session

```js
export function createSessionStore(options) {}
```

The store owns `SessionState`. `getState` returns a copy. `update` writes known fields. `savePrefs` writes `localStorage['openclaw-garden-local']`. Saved fields are `localVisits`, `totalTimeSpent`, `camX`, `camY`, and `musicMuted`.

Defaults:

- `musicMuted` is true
- `worldLabelsVisible` is false
- `reducedMotion` follows `prefers-reduced-motion: reduce`
- `pace` is 1
- `demo` is true when the search string has `demo=1`
- `tour` is true when the search string has `demo=1` and `tour=1`

Construction increments `localVisits` once.

## Types

`client/types.js` exports `WORLD_W` as 2304 and `WORLD_H` as 1728. It holds no runtime state.

## Tests

```sh
node --test tests/client/world-parse.test.js tests/client/history-format.test.js tests/client/history-bug.test.js tests/client/history-rows.test.js
```
