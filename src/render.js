import p5 from './p5.js'
import { step } from './game.js'
import { createLcd } from './lcd.js'
import { drawScreen } from './screens.js'

export const TICKS_PER_SECOND = 10
/** Canvas pixels per LCD dot (the last row/column of each is the dot gap). */
export const DOT = 6

const COLORS = {
  glass: '#b4c88a', // backlit LCD
  off: 'rgba(40, 60, 20, 0.07)', // faint unlit dots, like a real dot-matrix screen
  on: '#22301a',
}

/**
 * Mount a p5 sketch that steps the game and draws it as LCD dots.
 * @param {HTMLElement} parent
 * @param {ReturnType<import('./game.js').createGame>} game
 * @param {{ onTick?: (game) => void, view: () => { highScore: number, sound: boolean } }} hooks
 */
export function mountSketch(parent, game, hooks) {
  const lcd = createLcd(96, 64)

  return new p5((p) => {
    let glass

    p.setup = () => {
      p.createCanvas(lcd.width * DOT, lcd.height * DOT)
      p.frameRate(TICKS_PER_SECOND)
      p.canvas.setAttribute('role', 'img')
      p.canvas.setAttribute('aria-label', 'Snake game screen')
      glass = paintGlass(lcd)
    }

    p.draw = () => {
      step(game)
      hooks.onTick?.(game)
      drawScreen(lcd, game, { frame: p.frameCount, ...hooks.view() })

      const ctx = p.drawingContext
      ctx.drawImage(glass, 0, 0)
      ctx.fillStyle = COLORS.on
      for (let y = 0; y < lcd.height; y++) {
        for (let x = 0; x < lcd.width; x++) {
          if (lcd.pixels[y * lcd.width + x]) ctx.fillRect(x * DOT, y * DOT, DOT - 1, DOT - 1)
        }
      }
    }
  }, parent)
}

/** Pre-render the empty screen: backlight colour plus the grid of unlit dots. */
function paintGlass(lcd) {
  const canvas = document.createElement('canvas')
  canvas.width = lcd.width * DOT
  canvas.height = lcd.height * DOT
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = COLORS.glass
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = COLORS.off
  for (let y = 0; y < lcd.height; y++) {
    for (let x = 0; x < lcd.width; x++) ctx.fillRect(x * DOT, y * DOT, DOT - 1, DOT - 1)
  }
  return canvas
}
