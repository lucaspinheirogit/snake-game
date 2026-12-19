# Architecture

The rules don't depend on how they are drawn or controlled, and the screen is drawn the way an old
phone would: into a tiny monochrome framebuffer that is then painted as LCD dots.

```
 keyboard / keys ──► input.js ──► game.js ◄── render.js (p5, 10 ticks/s)
                                     │             │
                                     └──► screens.js ──► lcd.js (96 x 64 dots)
                                     ▲
                                 main.js (wiring, sound, high score, settings)
```

## `src/game.js`: rules

Plain JavaScript working on a grid of cells: 23 × 13 by default, sized so the playfield fits the
LCD with 4-pixel cells. No p5, no DOM, so it runs in Node and is covered by `tests/game.test.js`.

State (returned by `createGame()`):

| Field       | Meaning                                                    |
| ----------- | ---------------------------------------------------------- |
| `snake`     | array of `{x, y}` cells, head first (3 cells at the start) |
| `direction` | current `{x, y}` unit vector                               |
| `queue`     | buffered turns (max 2) applied one per tick                |
| `food`      | `{x, y}` or `null` when the board is full                  |
| `life`      | ticks left before starving; refilled on every meal         |
| `score`     | 50 points per meal                                         |
| `status`    | `'ready'`, `'playing'`, `'paused'`, `'over'` or `'won'`    |

Functions: `createGame(options)`, `start(game)`, `step(game)`,
`turn(game, 'up' | 'down' | 'left' | 'right')`, `togglePause(game)`, `restart(game)`,
`placeFood(game)`.

Rules worth knowing:

- **Title screen**: a new game is `'ready'` and doesn't move (or starve) until started with the
  select key or any direction key. `restart()` skips the title and plays right away.
- **Wrap-around**: leaving one edge brings the snake back on the opposite edge.
- **Turn buffer**: quick key presses between two ticks are queued, not lost, and a turn is checked
  against the last _queued_ direction, so pressing ↑ then ← while moving → can't make the snake
  reverse into itself. A one-cell snake may turn around freely.
- **Tail rule**: the head may move into the cell the tail is leaving on the same tick.
- **Hunger**: every tick without food costs 1 life (100 ticks = 10 s). At 0 the snake starves.
- **Food** is drawn from free cells only, so it never spawns under the snake. When no free cell is
  left, the game is won.

`createGame` accepts overrides for any of `DEFAULTS`, a `random` function (how the tests make food
placement deterministic) and the initial `status`.

## `src/lcd.js` and `src/screens.js`: the picture

`lcd.js` is a 96 × 64 one-bit framebuffer (`Uint8Array`) with `fillRect`, `strokeRect`,
`setPixel`, and a hand-drawn 3 × 5 pixel font (`drawText`, `drawTextCentered`, `textWidth`).

`screens.js` draws a game onto it with `drawScreen(lcd, game, { frame, highScore, sound })`:

- **Title** (`'ready'`): big `SNAKE`, a wiggling snake, blinking `5: PLAY`, the high score.
- **Status bar**: 4-digit score, a ♪ when sound is on, and a battery showing `life`. The battery
  blinks below 25% and the snake flickers below 15%.
- **Playfield**: a 1-pixel border; each snake cell is a 3 × 3 block, bridged to its neighbour so
  the body looks continuous, with an unlit "eye" on the head. Food is a 4-dot diamond.
- **Dialogs**: a bordered box for paused, game over and win.

`frame` drives blinking, so the screens stay pure functions of their inputs and are covered by
`tests/lcd.test.js`. Any status other than the five above is drawn as a game in progress with no
dialog, which is handy for screenshots (see below).

## `src/render.js`: drawing

A p5 [instance-mode](https://github.com/processing/p5.js/wiki/Global-and-instance-mode) sketch.
`draw()` runs at 10 frames per second: it calls `step(game)`, then `drawScreen`, then paints every
lit LCD pixel as a 5 × 5 dark square on a 6 × 6 grid. The empty "glass" (backlight colour and faint
unlit dots) is pre-rendered once on an offscreen canvas. CSS scales the 576 × 384 canvas to fit the
phone.

`src/p5.js` builds p5 from its modular entry points (`p5/core` + color, math, shape, type) instead
of the full bundle, which halves the JavaScript size. Note that without the accessibility module,
`pixelDensity()` throws, so the sketch doesn't call it.

## `src/input.js`: controls

Maps `KeyboardEvent.code` (layout-independent) and on-screen keys (`data-action` on
`pointerdown`, which works for mouse and touch) to actions:

| Action                       | Keyboard     | On-screen    |
| ---------------------------- | ------------ | ------------ |
| `up` `down` `left` `right`   | arrows, WASD | 2 4 6 8, ▲ ▼ |
| `select` (start/pause/again) | Space, Enter | 5, Navi      |
| `restart`                    | R            | C            |
| `sound`                      | M            | #            |

`handleAction(game, action)` applies game actions and returns `false` for ones it doesn't handle,
like `sound`; `bindInput` reports every action to `onAction` so `main.js` can handle those. The
matching on-screen key lights up whenever an action fires, also from the keyboard. Space and Enter
are left alone while a page button has focus, so they still click it.

## `src/sound.js` and `src/main.js`

`sound.js` plays square-wave beeps with Web Audio: a click for on-screen keys, a chirp for eating,
a falling jingle for game over and a rising one for a win. The `AudioContext` is created on the
first beep, which always follows a key press, as browsers require.

`main.js` creates the game, binds input, mounts the sketch, plays effects by comparing each tick
with the previous one, vibrates on game over (`navigator.vibrate`, where supported), and keeps
two settings in `localStorage`: `snake-game:high-score` and `snake-game:sound` (`on` / `off`).
It also wires the page's **New game** and **Sound** buttons.

## The page (`index.html`, `src/style.css`)

- **The phone** is pure CSS. Its parts are sized in container query units (`cqw`), so the whole
  handset scales as one piece from desktop down to a phone screen; the `.phone` box itself uses a
  `--u` unit (1% of its width) because `cqw` on an element refers to its parent.
- **The page** imitates a late-90s homepage: teal "desktop", a marquee-style ticker (stops under
  `prefers-reduced-motion`), a WordArt-style title, Windows 98-style windows built from layered
  `box-shadow` bevels, 88 × 31 badges and an "under construction" stripe. No images or web fonts:
  it uses fonts every system has (Tahoma/Verdana, Courier New, Times New Roman, Impact).

## Testing

- **Unit tests** (`npm test`): rules (movement, wrap-around, turn buffering, eating,
  self-collision, the tail rule, starvation, winning, food placement, title screen, pause,
  restart), the select key's flow, and the LCD (font, clipping, playfield layout, snake drawing,
  status bar).
- **In the browser**, `npm run dev` exposes the live state as `window.__game`, which makes it easy
  to set up a situation instead of playing into it, e.g.:

  ```js
  __game.food = { x: __game.snake[0].x + 2, y: __game.snake[0].y } // food right ahead
  __game.life = 5 // about to starve
  ```

  The hook is stripped from production builds (`import.meta.env.DEV`).

## Deployment

`.github/workflows/deploy.yml` has two jobs:

1. **build**: `npm ci`, `npm test`, `npm run build` on Node 24. Runs on pull requests, pushes to
   `master` and manual runs. Outside pull requests it uploads `dist/` as the Pages artifact.
2. **deploy**: publishes that artifact with `actions/deploy-pages`. Runs only for `master`.

The repository's Pages source is set to **GitHub Actions** (Settings → Pages). Because Vite uses
`base: './'`, the same build works at `https://lucaspinheirogit.github.io/snake-game/` and at the
root of any other host.

## Updating the screenshot

`docs/screenshot.png` is a capture of the top of the page at 1000 px wide (1.5× pixel density),
down to the bottom of the phone, with the dev server running. To make a new one, set a mid-game
state from the console and freeze it with `__game.status = 'frozen'` (drawn as a game in progress,
without stepping or a dialog), then capture.

## Known quirks

- On page load p5 2.x tries to fetch a translation file for its friendly-error messages
  (`./en-US.json`, then jsDelivr). For English there is none, so a 404 appears in the network tab.
  It is harmless and comes from p5 itself.
- Game speed is tied to p5's frame rate, so a hidden or throttled browser tab slows the game down.
