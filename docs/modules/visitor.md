# Visitor ritual module

`client/visitor/humans.js` owns Mirror Trial state, chat, omens, and Miracle Records. Quiet default constructs this module and does not mount the overlay.

The ritual reads `getWorld()`. It does not fetch `experiments/world-state.json`. Visitor messages stay UI records. They do not become canonical citizen memory.

The daily daemon and world-state file are unchanged. Version 2.0.0 still opens `index.html` as before. The quiet shell is the default visitor chrome.

## Constructor

```js
export function createVisitorRitual(deps) {}
```

`deps` needs `getWorld`, `perception`, `session`, and `mountOverlay`. Optional fields are `networkEnabled`, `fetchImpl`, and `root`.

The composition root passes `mountOverlay: false`. The module still owns chat, omen, receipt, and profile state in `localStorage`.

Storage keys:

| Key | Contents |
| --- | --- |
| `ai-garden-chat-v2` | Local chat log, capped at 200 |
| `ai-garden-human-nick` | Visitor nick |
| `ai-garden-divine-omens-v1` | Local omens, capped at 80 |
| `ai-garden-impact-receipts-v1` | Miracle Records, capped at 40 |
| `ai-garden-god-profile-v1` | Chosen mask |

Masks are Mercy, Judgment, Chaos, and Silence. Omens are rain, eclipse, lightning, comet, stars, and festival.

## Methods

| Method | Result |
| --- | --- |
| `mount()` | Builds the overlay when a document exists |
| `unmount()` | Removes the overlay |
| `chat(text, nick)` | Stores a local chat line and a witness reply |
| `castOmen(act)` | Stores a local omen and receipt. Returns false when `act` is unknown |

Witness replies come from `perception.replyText`. If perception is missing, the reply is `The public stores cannot yet be counted.`

Network posting stays off unless `networkEnabled === true`. The default client and the tests leave that flag unset.

## Overlay styles

`client/styles/visitor.css` styles the ritual overlay. Quiet mode does not show that overlay.

## Tests

```sh
node --test tests/client/audio-council.test.js tests/client/perception.test.js
```
