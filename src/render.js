import p5 from './p5.js'
import { step } from './game.js'

export const CELL = 20
export const TICKS_PER_SECOND = 12

const COLORS = {
  screen: [86, 145, 68],
  snake: [0, 0, 0],
  outline: [100, 100, 100],
  food: [200, 20, 20],
  text: [0, 0, 0],
}

const MESSAGES = {
  paused: ['Paused', 'SPACE or 5 to resume'],
  over: ['Game over', 'R or 5 to play again'],
  won: ['You beat the game!', 'R or 5 to play again'],
}

/**
 * Mount a p5 sketch that steps and draws the game.
 * @param {HTMLElement} parent
 * @param {ReturnType<import('./game.js').createGame>} game
 * @param {{ onTick?: (game) => void }} [hooks]
 */
export function mountSketch(parent, game, hooks = {}) {
  const { cols, rows, maxLife } = game.config

  return new p5((p) => {
    p.setup = () => {
      p.createCanvas(cols * CELL, rows * CELL)
      p.frameRate(TICKS_PER_SECOND)
      p.textFont('monospace')
    }

    p.draw = () => {
      step(game)
      hooks.onTick?.(game)

      p.background(...COLORS.screen)

      // The snake fades out as it gets hungry.
      const alpha = p.map(game.life, 0, maxLife, 40, 255)
      p.fill(...COLORS.snake, alpha)
      p.stroke(...COLORS.outline, alpha)
      for (const cell of game.snake) p.rect(cell.x * CELL, cell.y * CELL, CELL, CELL)

      if (game.food) {
        p.fill(...COLORS.food)
        p.stroke(0)
        p.rect(game.food.x * CELL, game.food.y * CELL, CELL, CELL)
      }

      p.noStroke()
      p.fill(...COLORS.text)
      p.textSize(22)
      p.textAlign(p.RIGHT, p.BOTTOM)
      p.text(`Score: ${game.score}`, p.width - 16, p.height - 12)

      const message = MESSAGES[game.status]
      if (message) drawOverlay(p, message)
    }
  }, parent)
}

function drawOverlay(p, [title, hint]) {
  p.fill(0, 0, 0, 140)
  p.rect(0, 0, p.width, p.height)
  p.fill(255)
  p.textAlign(p.CENTER, p.CENTER)
  p.textSize(40)
  p.text(title, p.width / 2, p.height / 2 - 20)
  p.textSize(18)
  p.text(hint, p.width / 2, p.height / 2 + 24)
}
