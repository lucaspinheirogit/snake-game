# Code review and 2.0 changes

Review of the original version (commit `4341115`) and what the rewrite did about each finding.

## Bugs

| #   | Problem in the original                                                                                                                                                        | Fix                                                              |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| 1   | **Off-screen wrap.** Edge checks used `x > width` / `x < 0 → width`, so the snake spent a tick at `x = 600` or `y = 440`, outside the 600 × 440 canvas, before wrapping.       | Grid coordinates with modulo wrap: `(x + dx + cols) % cols`.     |
| 2   | **Starvation never ended.** When `life` dropped below 0, `die()` returned `true` every frame, resetting the score each frame, while an invisible snake kept moving.            | Explicit `status: 'over'` with a game-over screen.               |
| 3   | **Self-collision only half reset.** Biting yourself cleared the tail and score, but the snake kept its position and moved on with no feedback.                                 | Same game-over state; restart resets everything.                 |
| 4   | **`R` didn't fully restart.** It reset `life` and `score` but kept the tail and position.                                                                                      | `restart()` rebuilds the whole state.                            |
| 5   | **Reverse-into-self.** Two quick keys inside one frame (e.g. ↑ then ← while moving →) bypassed the "no 180° turn" check, since it compared against the current direction only. | Turn buffer validated against the last queued direction.         |
| 6   | **Food under the snake.** `pickLocation()` picked any cell, including ones the snake occupied.                                                                                 | Food is picked from free cells only; a full board means you win. |
| 7   | **`tail[-1]` writes.** With `total = 0`, `this.tail[this.total - 1] = …` set a `"-1"` property on the array each frame.                                                        | Snake is one array of cells, head first.                         |
| 8   | **No win state**, even though the tips said "Beat the game if you can".                                                                                                        | `status: 'won'` when the board is full.                          |
| 9   | **Implicit global** `canvas` (no declaration).                                                                                                                                 | Instance-mode p5, ES modules.                                    |

## Modernization

- **Dependencies**: p5.js 0.7.2 (2018, vendored minified files) → **p5.js 2.4** from npm.
  Removed the unused `p5.sound` and the empty `p5.dom.min.js`.
- **No external CSS**: dropped the unpinned Bootswatch/Bootstrap 4 stylesheet loaded from
  bootswatch.com (~150 kB for a few button styles). Styling is now self-contained.
- **Tooling**: Vite 8 for dev server and build, Vitest 5 for tests, `package.json` scripts.
- **Bundle size**: imports only the p5 modules needed (core, color, math, shape, type):
  1.19 MB → 566 kB minified (175 kB gzipped).
- **Structure**: rules (`game.js`) separated from rendering (`render.js`) and input (`input.js`),
  with grid coordinates instead of pixels. Rules are unit-tested (14 tests).
- **Input**: `KeyboardEvent.code` instead of magic `keyCode` numbers; arrow keys added; arrows
  and Space no longer scroll the page; keypad uses `pointerdown` (works on touch, no 300 ms delay)
  instead of inline `onclick` and focus hacks. Key `5` pauses / plays again.
- **Responsive layout**: the phone scales down to mobile widths; the tips no longer overlap it
  (they were `position: absolute` in the corner).
- **UX**: pause, game-over and win overlays; persistent high score; favicon.
- **Markup**: `lang="en"` (was `pt-br` with English content), semantic `main`/`section`/`aside`,
  `aria-label`s on the keypad, decorative keys removed from the tab order.
- **Deployment**: removed `now.json` (ZEIT Now v1 alias config; `now.sh` no longer exists).
  The game is now published to GitHub Pages by a GitHub Actions workflow that also runs the tests
  and build on every pull request.

## Not changed on purpose

- The look: phone shell, green screen, 20 px cells, 12 ticks per second and the hunger mechanic
  (the snake fades while hungry) all match the original.
- The single-cell snake may still turn around in place, as before.
