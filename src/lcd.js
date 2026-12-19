/**
 * A tiny monochrome framebuffer, like the dot-matrix LCD of an old phone.
 * Pure data: drawing it on a canvas is the renderer's job.
 */

// 3x5 pixel font. '#' = on.
const GLYPHS = {
  0: ['###', '#.#', '#.#', '#.#', '###'],
  1: ['.#.', '##.', '.#.', '.#.', '###'],
  2: ['###', '..#', '###', '#..', '###'],
  3: ['###', '..#', '.##', '..#', '###'],
  4: ['#.#', '#.#', '###', '..#', '..#'],
  5: ['###', '#..', '###', '..#', '###'],
  6: ['###', '#..', '###', '#.#', '###'],
  7: ['###', '..#', '..#', '.#.', '.#.'],
  8: ['###', '#.#', '###', '#.#', '###'],
  9: ['###', '#.#', '###', '..#', '###'],
  A: ['.#.', '#.#', '###', '#.#', '#.#'],
  B: ['##.', '#.#', '##.', '#.#', '##.'],
  C: ['.##', '#..', '#..', '#..', '.##'],
  D: ['##.', '#.#', '#.#', '#.#', '##.'],
  E: ['###', '#..', '##.', '#..', '###'],
  F: ['###', '#..', '##.', '#..', '#..'],
  G: ['.##', '#..', '#.#', '#.#', '.##'],
  H: ['#.#', '#.#', '###', '#.#', '#.#'],
  I: ['###', '.#.', '.#.', '.#.', '###'],
  J: ['..#', '..#', '..#', '#.#', '.#.'],
  K: ['#.#', '#.#', '##.', '#.#', '#.#'],
  L: ['#..', '#..', '#..', '#..', '###'],
  M: ['#.#', '###', '###', '#.#', '#.#'],
  N: ['##.', '#.#', '#.#', '#.#', '#.#'],
  O: ['.#.', '#.#', '#.#', '#.#', '.#.'],
  P: ['##.', '#.#', '##.', '#..', '#..'],
  Q: ['.#.', '#.#', '#.#', '##.', '.##'],
  R: ['##.', '#.#', '##.', '#.#', '#.#'],
  S: ['.##', '#..', '.#.', '..#', '##.'],
  T: ['###', '.#.', '.#.', '.#.', '.#.'],
  U: ['#.#', '#.#', '#.#', '#.#', '###'],
  V: ['#.#', '#.#', '#.#', '#.#', '.#.'],
  W: ['#.#', '#.#', '###', '###', '#.#'],
  X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
  Y: ['#.#', '#.#', '.#.', '.#.', '.#.'],
  Z: ['###', '..#', '.#.', '#..', '###'],
  ' ': ['...', '...', '...', '...', '...'],
  '!': ['.#.', '.#.', '.#.', '...', '.#.'],
  ':': ['...', '.#.', '...', '.#.', '...'],
  '-': ['...', '...', '###', '...', '...'],
  '.': ['...', '...', '...', '...', '.#.'],
  '♪': ['..#', '..#', '..#', '##.', '##.'],
}

export const GLYPH_WIDTH = 3
export const GLYPH_HEIGHT = 5

export function createLcd(width = 96, height = 64) {
  return { width, height, pixels: new Uint8Array(width * height) }
}

export function clear(lcd) {
  lcd.pixels.fill(0)
}

export function setPixel(lcd, x, y, on = 1) {
  if (x < 0 || y < 0 || x >= lcd.width || y >= lcd.height) return
  lcd.pixels[y * lcd.width + x] = on
}

export function getPixel(lcd, x, y) {
  return lcd.pixels[y * lcd.width + x] ?? 0
}

export function fillRect(lcd, x, y, w, h, on = 1) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) setPixel(lcd, i, j, on)
}

export function strokeRect(lcd, x, y, w, h, on = 1) {
  fillRect(lcd, x, y, w, 1, on)
  fillRect(lcd, x, y + h - 1, w, 1, on)
  fillRect(lcd, x, y, 1, h, on)
  fillRect(lcd, x + w - 1, y, 1, h, on)
}

/** Width in pixels of `text` drawn at `scale`. */
export function textWidth(text, scale = 1) {
  return text.length ? (text.length * (GLYPH_WIDTH + 1) - 1) * scale : 0
}

/** Draw upper-case text; unknown characters render as blanks. */
export function drawText(lcd, text, x, y, { scale = 1, on = 1 } = {}) {
  let cx = x
  for (const char of text.toUpperCase()) {
    const glyph = GLYPHS[char] ?? GLYPHS[' ']
    glyph.forEach((row, gy) => {
      ;[...row].forEach((cell, gx) => {
        if (cell === '#') fillRect(lcd, cx + gx * scale, y + gy * scale, scale, scale, on)
      })
    })
    cx += (GLYPH_WIDTH + 1) * scale
  }
}

/** Draw text centered horizontally on the screen. */
export function drawTextCentered(lcd, text, y, options = {}) {
  const x = Math.floor((lcd.width - textWidth(text, options.scale)) / 2)
  drawText(lcd, text, x, y, options)
}
