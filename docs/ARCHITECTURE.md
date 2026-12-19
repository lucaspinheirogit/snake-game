# Architecture

The game is split so that the rules don't depend on how they are drawn or controlled.

```
 keyboard / keypad ──► input.js ──► game.js ◄── render.js (p5, 12 ticks/s)
                                      ▲
                                  main.js (wires everything, high score)
```

## `src/game.js` — rules

Plain JavaScript working on a grid of cells (30 × 22 by default). No p5, no DOM, so it runs in
Node and is covered by the tests in `tests/game.test.js`.

State (returned by `createGame()`):

| Field       | Meaning                                            |
| ----------- | -------------------------------------------------- |
| `snake`     | array of `{x, y}` cells, head first                |
| `direction` | current `{x, y}` unit vector                       |
| `queue`     | buffered turns (max 2) applied one per tick        |
| `food`      | `{x, y}` or `null` when the board is full          |
| `life`      | ticks left before starving; refilled on every meal |
| `score`     | 50 points per meal                                 |
| `status`    | `'playing'`, `'paused'`, `'over'` or `'won'`       |

Functions: `createGame(options)`, `step(game)`, `turn(game, 'up' | 'down' | 'left' | 'right')`,
`togglePause(game)`, `restart(game)`, `placeFood(game)`.

Rules worth knowing:

- **Wrap-around**: leaving one edge brings the snake back on the opposite edge.
- **Turn buffer**: quick key presses between two ticks are queued, not lost, and a turn is
  checked against the last _queued_ direction, so pressing ↑ then ← while moving → can't make
  the snake reverse into itself. A one-cell snake may turn around freely.
- **Tail rule**: the head may move into the cell the tail is leaving on the same tick.
- **Hunger**: every tick without food costs 1 life (100 ticks ≈ 8 s). At 0 the snake starves.
- **Food** is drawn from free cells only, so it never spawns under the snake. When no free cell
  is left, the game is won.

`createGame` accepts overrides for any of `DEFAULTS` plus a `random` function, which is how the
tests make food placement deterministic.

## `src/render.js` — drawing

A p5 [instance-mode](https://github.com/processing/p5.js/wiki/Global-and-instance-mode) sketch.
`draw()` runs at 12 frames per second and calls `step(game)` once per frame, then draws the board,
the score and an overlay for paused / game over / won. The snake's opacity follows `life`.

The canvas is 600 × 440 px (20 px cells); CSS scales it to fit the phone on small screens.

`src/p5.js` builds p5 from its modular entry points (`p5/core` + color, math, shape, type) instead
of the full bundle, which halves the JavaScript size.

## `src/input.js` — controls

Maps `KeyboardEvent.code` (layout-independent `W`/`A`/`S`/`D`, arrows, Space, `R`) and keypad
buttons (`data-action` on `pointerdown`, which works for mouse and touch) to the actions `up`,
`down`, `left`, `right`, `pause`, `restart`. The `5` key pauses during play and starts a new game
after it ends. The pressed key on the keypad briefly lights up.

## `src/main.js` — wiring

Creates the game, binds input, mounts the sketch and keeps the high score in `localStorage`
(key `snake-game:high-score`). In dev mode the game state is available as `window.__game` for
poking at it from the console, e.g. `__game.life = 1`.

## Known quirks

- On page load p5 2.x tries to fetch a translation file for its friendly-error messages
  (`./en-US.json`, then jsDelivr). For English there is none, so one 404 appears in the network
  tab. It is harmless and comes from p5 itself.
- Game speed is tied to p5's frame rate, so a hidden or throttled browser tab slows the game down.
