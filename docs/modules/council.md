# Council modules

The session council is a fast projection. It is deterministic for a given day and cycle. It is not the canonical dawn council. `getView().canonical` is always false.

The council reads `getWorld()`. It does not fetch `experiments/world-state.json`. The daily daemon and that JSON file are unchanged.

Witness perception lives next to this council because speech and the visitor ritual share the same counted-line rules.

## Files

| File | Role |
| --- | --- |
| `client/council/session.js` | Phase timers, transcript, local decision trail |
| `client/council/perception.js` | Allowlisted civic counts for the council |
| `client/witness/perception.js` | Counted resident, crab, citizen, mascot, and civic lines |
| `client/styles/council.css` | Council tab styles |

## Session

```js
export function createCouncilSession(deps) {}
```

`deps` needs `host`, `getWorld`, and `perception`. Optional fields are `storage`, `phaseMs`, `schedule`, `cancel`, `isHidden`, and `emitTarget`.

The session returns `start`, `stop`, and `getView`.

`getView` returns:

- `phase`: `WAKE`, `OBSERVE`, `PROPOSE`, `DEBATE`, `VOTE`, or `ACT`
- `cycle`: integer cycle count
- `question`: current question text
- `transcript`: current transcript text
- `canonical`: always false

Default phase length is 4200 milliseconds. The session pauses when the tab is hidden. It stores a short local trail under `ai-garden-council-session-v2`. It emits `ai-garden:agent-decision` with `canonical: false`.

Phases stay Observe, Propose, Debate, Vote, Act after the wake read.

## Council perception

```js
export function observe(world) {}
export function describe(view) {}
```

`observe` returns counted `day`, `food`, `wood`, `wars`, and `threats`. If `economy.repairReserveWood` exists, the view also includes `reserveWood`. Development metadata, visitor identity, chat, omens, and narrative directors never enter this view.

`describe` turns that view into one sentence. A missing store count becomes `unknown`.

## Witness perception

```js
export function observe(world) {}
export function describe(view) {}
export function replyText(world, act) {}
export function residentLine(world, identity, salt) {}
export function crabLine(world, identity, salt) {}
export function citizenLine(world, profession, salt) {}
export function mascotLine(world, identity, salt) {}
export function civicLine(world, salt) {}
```

Spoken lines stay counted stores or a fixed attitude. Narrative headlines, visitor text, and development plans stay out. Identity keys select wording. Unknown keys do not throw.

`replyText` prefixes a fixed phenomenon sentence when `act` is a known omen, then appends the store description.

## Tests

```sh
node --test tests/client/audio-council.test.js tests/client/perception.test.js
```
