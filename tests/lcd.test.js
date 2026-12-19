import { describe, expect, it } from 'vitest'
import { createGame } from '../src/game.js'
import { createLcd, drawText, fillRect, getPixel, textWidth } from '../src/lcd.js'
import { CELL, FIELD, drawScreen } from '../src/screens.js'

/** Render the LCD as text rows, '#' for lit pixels. */
const rows = (lcd, x, y, w, h) =>
  Array.from({ length: h }, (_, j) =>
    Array.from({ length: w }, (_, i) => (getPixel(lcd, x + i, y + j) ? '#' : '.')).join(''),
  )

describe('lcd', () => {
  it('draws 3x5 glyphs with a 1-pixel gap', () => {
    const lcd = createLcd(8, 5)
    drawText(lcd, '10', 0, 0)
    expect(rows(lcd, 0, 0, 7, 5)).toEqual(['.#..###', '##..#.#', '.#..#.#', '.#..#.#', '###.###'])
  })

  it('measures text', () => {
    expect(textWidth('')).toBe(0)
    expect(textWidth('AB')).toBe(7)
    expect(textWidth('AB', 2)).toBe(14)
  })

  it('clips drawing to the screen', () => {
    const lcd = createLcd(4, 4)
    fillRect(lcd, -2, -2, 10, 10)
    expect(lcd.pixels.every(Boolean)).toBe(true)
  })
})

describe('screens', () => {
  const view = { frame: 0, highScore: 0, sound: false }

  it('fits the whole playfield on the 96 x 64 screen', () => {
    const game = createGame()
    expect(FIELD.x + game.config.cols * CELL).toBeLessThanOrEqual(96 - 2)
    expect(FIELD.y + game.config.rows * CELL).toBeLessThanOrEqual(64 - 1)
  })

  it('draws the snake as connected 3x3 blocks with an eye on the head', () => {
    const lcd = createLcd()
    const game = createGame({ status: 'playing', random: () => 0.999 })
    game.snake = [
      { x: 1, y: 0 },
      { x: 0, y: 0 },
    ]
    drawScreen(lcd, game, view)
    expect(rows(lcd, FIELD.x, FIELD.y, 8, 3)).toEqual(['#######.', '#####.#.', '#######.'])
  })

  it('shows the score in the status bar', () => {
    const lcd = createLcd()
    const game = createGame({ status: 'playing' })
    game.score = 0
    drawScreen(lcd, game, view)
    // "0000": the first zero's top row
    expect(rows(lcd, 2, 2, 3, 1)).toEqual(['###'])
  })
})
