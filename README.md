# Snake Game

A retro snake game played on a classic candy-bar phone, built with [p5.js](https://p5js.org).

Eat the red food to grow and score. The snake slowly fades as it gets hungry: if it goes too long
without eating, it starves. Fill the whole screen to beat the game.

## Controls

| Action         | Keyboard                     | Phone keypad        |
| -------------- | ---------------------------- | ------------------- |
| Move           | `W` `A` `S` `D` / arrow keys | `2` `4` `6` `8`     |
| Pause / resume | `Space`                      | `5`                 |
| Restart        | `R`                          | `5` after game over |

Your best score is saved in the browser.

## Getting started

Requires Node.js 20.19 or newer.

```bash
npm install
npm run dev      # start a dev server at http://localhost:5173
npm test         # run the unit tests
npm run build    # production build in dist/
npm run preview  # serve the production build locally
```

`dist/` is a plain static site, so you can host it anywhere: GitHub Pages, Netlify, Vercel, etc.
Asset paths are relative, so it also works from a sub-path.

## Project layout

```
index.html        page markup: phone, screen and keypad
src/main.js       entry point: wires game, input, rendering and high score
src/game.js       pure game logic (no p5, no DOM), fully unit-tested
src/input.js      keyboard + on-screen keypad → game actions
src/render.js     p5 sketch that steps and draws the game
src/p5.js         slim p5 build with just the modules we use
src/style.css     phone styling
tests/            Vitest unit tests
docs/             architecture notes and code review
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how it fits together and
[docs/CODE_REVIEW.md](docs/CODE_REVIEW.md) for what changed in the 2.0 rewrite.
