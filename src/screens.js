/**
 * Draws the game onto the LCD framebuffer: title screen, status bar,
 * playfield and the pause / game over / win dialogs.
 */
import {
  clear,
  drawText,
  drawTextCentered,
  fillRect,
  setPixel,
  strokeRect,
  textWidth,
} from './lcd.js'

export const CELL = 4
/** Top-left pixel of the playfield's inside (just within its border). */
export const FIELD = { x: 2, y: 11 }

/**
 * @param {ReturnType<import('./lcd.js').createLcd>} lcd
 * @param {ReturnType<import('./game.js').createGame>} game
 * @param {{ frame: number, highScore: number, sound: boolean }} view
 */
export function drawScreen(lcd, game, view) {
  clear(lcd)
  if (game.status === 'ready') return drawTitle(lcd, view)

  drawStatusBar(lcd, game, view)
  drawField(lcd, game, view)

  if (game.status === 'paused') drawDialog(lcd, ['PAUSED', '', '5: RESUME'])
  if (game.status === 'over') drawDialog(lcd, ['GAME OVER', `SCORE ${game.score}`, '5: AGAIN'])
  if (game.status === 'won') drawDialog(lcd, ['YOU WIN!', `SCORE ${game.score}`, '5: AGAIN'])
}

function drawTitle(lcd, { frame, highScore }) {
  drawTextCentered(lcd, 'SNAKE', 4, { scale: 3 })

  // A little snake slithering towards a snack.
  const wiggle = Math.floor(frame / 4) % 2
  const body = [
    { x: 8, y: 0 },
    { x: 7, y: 0 },
    { x: 6, y: 0 },
    { x: 6, y: 1 },
    { x: 5, y: 1 },
    { x: 4, y: 1 },
    { x: 4, y: 0 },
    { x: 3, y: 0 },
    { x: 2, y: 0 },
  ]
  drawSnake(lcd, body, { x: 24, y: 25 + wiggle })
  drawFood(lcd, { x: 11, y: 0 }, { x: 24, y: 25 + wiggle })

  if (Math.floor(frame / 6) % 2 === 0) drawTextCentered(lcd, '5: PLAY', 42)
  drawTextCentered(lcd, `HI ${String(highScore).padStart(4, '0')}`, 54)
}

function drawStatusBar(lcd, game, { frame, sound }) {
  drawText(lcd, String(game.score).padStart(4, '0'), 2, 2)

  // Battery = hunger. It drains every tick and refills when the snake eats.
  const bx = lcd.width - 17
  strokeRect(lcd, bx, 1, 14, 7)
  fillRect(lcd, bx + 14, 3, 1, 3)
  const level = Math.max(0, game.life / game.config.maxLife)
  const low = level < 0.25
  if (!low || Math.floor(frame / 3) % 2 === 0) {
    fillRect(lcd, bx + 2, 3, Math.ceil(level * 10), 3)
  }

  if (sound) drawText(lcd, '♪', bx - 6, 2)
}

function drawField(lcd, game, { frame }) {
  const { cols, rows, maxLife } = game.config
  strokeRect(lcd, FIELD.x - 1, FIELD.y - 1, cols * CELL + 2, rows * CELL + 1)
  if (game.food) drawFood(lcd, game.food, FIELD)

  // A starving snake flickers.
  const starving = game.status === 'playing' && game.life < maxLife * 0.15
  if (!starving || frame % 2 === 0) drawSnake(lcd, game.snake, FIELD)
}

/** Each cell is 3x3 pixels with a 1-pixel gap, bridged between neighbours. */
function drawSnake(lcd, cells, origin) {
  cells.forEach((cell, i) => {
    const px = origin.x + cell.x * CELL
    const py = origin.y + cell.y * CELL
    fillRect(lcd, px, py, 3, 3)
    if (i === 0) setPixel(lcd, px + 1, py + 1, 0) // eye

    const next = cells[i + 1]
    if (!next) return
    if (next.x === cell.x + 1 && next.y === cell.y) fillRect(lcd, px + 3, py, 1, 3)
    if (next.x === cell.x - 1 && next.y === cell.y) fillRect(lcd, px - 1, py, 1, 3)
    if (next.y === cell.y + 1 && next.x === cell.x) fillRect(lcd, px, py + 3, 3, 1)
    if (next.y === cell.y - 1 && next.x === cell.x) fillRect(lcd, px, py - 1, 3, 1)
  })
}

function drawFood(lcd, cell, origin) {
  const px = origin.x + cell.x * CELL
  const py = origin.y + cell.y * CELL
  setPixel(lcd, px + 1, py)
  setPixel(lcd, px, py + 1)
  setPixel(lcd, px + 2, py + 1)
  setPixel(lcd, px + 1, py + 2)
}

/** A bordered box in the middle of the screen with centered lines of text. */
function drawDialog(lcd, lines) {
  const lineHeight = 8
  const w = Math.max(...lines.map((l) => textWidth(l))) + 10
  const h = lines.length * lineHeight + 5
  const x = Math.floor((lcd.width - w) / 2)
  const y = Math.floor((FIELD.y + lcd.height - h) / 2)
  fillRect(lcd, x - 1, y - 1, w + 2, h + 2, 0)
  strokeRect(lcd, x, y, w, h)
  lines.forEach((line, i) => drawTextCentered(lcd, line, y + 4 + i * lineHeight))
}
