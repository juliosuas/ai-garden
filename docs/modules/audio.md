# Audio module

`client/audio/music.js` owns the procedural ambient bed. It owns `AudioContext`, mute, mood, season, and volume. The UI reads mute state through this controller.

Sound stays off until a user gesture. The module starts muted. `AudioContext` is created in `start`, which the sound button and the Settings ambient-sound control call after a click.

## Constructor

```js
export function createGardenMusic() {}
```

The controller methods:

| Method | Result |
| --- | --- |
| `toggleMute()` | Flips mute. Starts audio when unmuting. Returns true when now unmuted |
| `isMuted()` | Current mute flag |
| `isPlaying()` | Whether the scheduler is running |
| `getMood()` | `dawn`, `dusk`, `night`, or `rain` |
| `getSeason()` | `spring`, `summer`, `autumn`, or `winter` |
| `setMood(mood)` | Sets mood when the name is known |
| `setSeason(season)` | Sets season when the name is known. Returns the current season |
| `setVolume(volume)` | Clamps to 0 through 0.16 |
| `start()` | Creates or resumes the context and starts the scheduler |
| `stop()` | Stops the scheduler and fades master gain |

Default master volume is 0.12. Mute default is true. Season profiles stay spring, summer, autumn, and winter.

`?demo=1` hides the sound control. Demo mode does not start audio on its own.

## Tests

```sh
node --test tests/client/audio-council.test.js
```
