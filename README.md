# Snake Game

[![Test and deploy](https://github.com/lucaspinheirogit/snake-game/actions/workflows/deploy.yml/badge.svg)](https://github.com/lucaspinheirogit/snake-game/actions/workflows/deploy.yml)

**▶ Play it: [lucaspinheirogit.github.io/snake-game](https://lucaspinheirogit.github.io/snake-game/)**

![The game page: a dark blue candy-bar phone with a green pixel LCD showing the snake, next to Windows 98-style readme and high score windows on a teal background](docs/screenshot.png)

Snake on an old-school candy-bar phone, in a homepage straight out of 1999. Built with
[p5.js](https://p5js.org).

Eat the dots to grow and score. The **battery** in the top corner of the screen drains as the snake
gets hungry and refills when it eats: if it runs out, the snake starves. Fill the whole screen to
win.

## Controls

| Action                     | Keyboard                     | Phone                  |
| -------------------------- | ---------------------------- | ---------------------- |
| Move                       | arrow keys / `W` `A` `S` `D` | `2` `4` `6` `8`, ▲ / ▼ |
| Start / pause / play again | `Space` / `Enter`            | `5` or **Navi**        |
| Restart                    | `R`                          | **C**                  |
| Sound on / off             | `M`                          | `#`                    |

A direction key also starts the game. Your high score and sound setting are saved in the browser.

## What's on the page

- **The phone**: a pixel-perfect 96 × 64 dot-matrix LCD with a green backlight, status bar (score,
  sound, battery) and title screen; a Navi key, C key, up/down rocker and tilted oval number keys.
  Keys click and the game beeps (square-wave, like the real thing), and phones vibrate on game over.
- **The homepage around it**: scrolling ticker, WordArt title, Windows 98-style `readme.txt` and
  `hiscore.exe` windows with a red LED high-score counter, 88 × 31 badges and an "under
  construction" footer. The ticker stops if you prefer reduced motion.

## Getting started

Requires Node.js 20.19 or newer.

```bash
npm install
npm run dev      # start a dev server at http://localhost:5173
npm test         # run the unit tests
npm run build    # production build in dist/
npm run preview  # serve the production build locally
```

## Deployment

Every push to `master` is tested, built and published to
[GitHub Pages](https://lucaspinheirogit.github.io/snake-game/) by
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). Pull requests run the same tests and
build, without deploying. You can also redeploy by hand from the **Actions** tab
(**Test and deploy → Run workflow**).

`dist/` is a plain static site with relative asset paths, so it works from the `/snake-game/`
sub-path and on any other static host too.

## Project layout

```
index.html        page markup: phone, screen and keypad
src/main.js       entry point: wires game, input, rendering, sound, high score
src/game.js       pure game logic (no p5, no DOM), unit-tested
src/lcd.js        96 x 64 monochrome framebuffer and 3x5 pixel font
src/screens.js    title, status bar, playfield and dialogs drawn onto the LCD
src/render.js     p5 sketch: steps the game, paints LCD dots on the canvas
src/input.js      keyboard + on-screen keys → game actions
src/sound.js      Web Audio beeps
src/p5.js         slim p5 build with just the modules we use
src/style.css     the phone and the retro page
tests/            Vitest unit tests
public/           static files copied as-is (favicon)
docs/             architecture notes, code review, screenshot
.github/          CI and GitHub Pages deployment
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how it fits together and
[docs/CODE_REVIEW.md](docs/CODE_REVIEW.md) for what changed in the 2.0 rewrite.
