# UI modules

These modules mount the quiet shell, the World panel, discover captions, and popups. The shell owns `PanelView`. Default copy is English and lives in `client/i18n/en.js`.

`?demo=1` hides sound, **World**, zoom, **Explore**, the first-visit hint, and the offline notice. The wordmark and the live day stay visible.

## Files

| File | Role |
| --- | --- |
| `client/ui/shell.js` | Quiet shell and `PanelView` |
| `client/ui/panels.js` | Overview, Council, and Settings fill |
| `client/ui/discover.js` | Explore, tap reveal, demo camera, tour |
| `client/ui/popup.js` | Discover cards |
| `client/i18n/en.js` | Default UI strings |
| `client/styles/quiet.css` | Quiet shell, mobile sheet, demo hiding |
| `client/styles/council.css` | Council tab styles |
| `client/styles/visitor.css` | Visitor overlay styles |

## Shell

```js
export function mountQuietShell(deps) {}
```

The shell returns `getPanel`, `openPanel`, `closePanel`, `refresh`, `unmount`, `discover`, and `popup`. `getPanel` returns a copy of `PanelView`.

Visible controls:

- Wordmark `AI Garden`
- Day line `Day N · Live` or `Local world`
- Sound button
- **World** button
- Hint `Drag to look around. Tap to discover.`
- **Explore**
- Zoom in and zoom out, hidden at `max-width: 600px`
- World tabs **Overview**, **Council**, **Settings**

**World** opens a dialog titled `Your world`. At `max-width: 600px` the panel is a bottom sheet.

If the shared world fails to load, the shell shows the offline toast `The shared world didn't load. Use http://localhost:8000 for the live version.`

## Overview

Overview shows living resident count, plant count, the minimap, and latest traces. A citizen counts as living unless `alive` is false.

`overviewTraceHeadlines` prefers nested event headlines, then row headlines or `text`. It never returns the string `undefined`. Empty history shows `History begins with what happens here.`

The map note is `Tap the map to travel.`

## Settings

Settings toggles world labels, ambient sound, reduce motion, and pace 1×, 2×, 3×. Sound starts only after a user gesture. A stored preference that music was on last visit still waits for a press.

## Discover

```js
export function createDiscoverController(deps) {}
export const OPEN_WORLD_LANDMARKS = [];
export function districtLabel(district) {}
```

**Explore** cycles `OPEN_WORLD_LANDMARKS` and writes the place name to the caption. Demo hold writes the capital label with population. Tour stops are up to eight districts, capital first, then by population. The tour interval is 7000 milliseconds.

Empty ground does not open a panel. A character tap requests speech with `{ force: true }` unless demo mode is on.

## Popup

```js
export function createDiscoverPopup(host) {}
export function showFeaturedAgentPopup(args) {}
export function readable(value) {}
```

`readable` returns a trimmed string, a finite number as text, or `''`. It drops the string `undefined`.

## i18n

```js
export const en = {};
export function t(key) {}
```

Required strings include `wordmark`, `offlineToast`, `hint`, `dayLive`, `localWorld`, and `historyEmpty`. No default-client string is Spanish.

## Tests

```sh
node --test tests/client/ui-copy.test.js tests/client/spanish-ui.test.js tests/client/static-files.test.js
```
