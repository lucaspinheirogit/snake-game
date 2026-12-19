import { describe, expect, it } from 'vitest'
import { createGame, placeFood, restart, step, togglePause, turn } from '../src/game.js'
import { handleAction } from '../src/input.js'

/** Game with food parked out of the way unless a test moves it. */
const setup = (overrides = {}) => {
  const game = createGame({ random: () => 0.999, ...overrides })
  return game
}

describe('movement', () => {
  it('moves one cell per tick in the current direction', () => {
    const game = setup()
    step(game)
    expect(game.snake[0]).toEqual({ x: 2, y: 1 })
  })

  it('wraps around every edge, staying on the board', () => {
    const game = setup({ cols: 5, rows: 4 })
    game.snake = [{ x: 4, y: 0 }]
    step(game)
    expect(game.snake[0]).toEqual({ x: 0, y: 0 })

    turn(game, 'up')
    step(game)
    expect(game.snake[0]).toEqual({ x: 0, y: 3 })
  })

  it('buffers quick turns instead of dropping them', () => {
    const game = setup()
    turn(game, 'down')
    turn(game, 'left')
    step(game)
    expect(game.snake[0]).toEqual({ x: 1, y: 2 })
    step(game)
    expect(game.snake[0]).toEqual({ x: 0, y: 2 })
  })

  it('never lets a long snake reverse into itself, even with two quick keys', () => {
    const game = setup()
    game.snake = [
      { x: 5, y: 5 },
      { x: 4, y: 5 },
      { x: 3, y: 5 },
    ]
    expect(turn(game, 'left')).toBe(false)
    expect(turn(game, 'up')).toBe(true)
    expect(turn(game, 'down')).toBe(false) // opposite of the queued "up"
    step(game)
    expect(game.status).toBe('playing')
  })

  it('lets a one-cell snake turn around', () => {
    const game = setup()
    expect(turn(game, 'left')).toBe(true)
  })
})

describe('eating and dying', () => {
  it('grows, scores and refills life when eating', () => {
    const game = setup()
    game.food = { x: 2, y: 1 }
    game.life = 10
    step(game)
    expect(game.snake).toHaveLength(2)
    expect(game.score).toBe(50)
    expect(game.life).toBe(game.config.maxLife)
  })

  it('ends the game when the snake bites itself', () => {
    const game = setup()
    game.snake = [
      { x: 5, y: 5 },
      { x: 6, y: 5 },
      { x: 6, y: 6 },
      { x: 5, y: 6 },
      { x: 4, y: 6 },
    ]
    game.direction = { x: 0, y: 1 } // down into (5,6)
    step(game)
    expect(game.status).toBe('over')
  })

  it('may move into the cell the tail is leaving', () => {
    const game = setup()
    game.snake = [
      { x: 5, y: 5 },
      { x: 6, y: 5 },
      { x: 6, y: 6 },
      { x: 5, y: 6 },
    ]
    game.direction = { x: 0, y: 1 }
    step(game)
    expect(game.status).toBe('playing')
  })

  it('starves when life runs out', () => {
    const game = setup({ maxLife: 3 })
    step(game)
    step(game)
    expect(game.status).toBe('playing')
    step(game)
    expect(game.status).toBe('over')
  })

  it('is won when the board fills up', () => {
    const game = setup({ cols: 3, rows: 1 })
    game.snake = [
      { x: 1, y: 0 },
      { x: 0, y: 0 },
    ]
    game.food = { x: 2, y: 0 }
    step(game)
    expect(game.status).toBe('won')
  })
})

describe('food placement', () => {
  it('never places food on the snake', () => {
    const game = setup({ cols: 3, rows: 1 })
    game.snake = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ]
    for (const r of [0, 0.5, 0.999]) {
      game.random = () => r
      expect(placeFood(game)).toEqual({ x: 2, y: 0 })
    }
  })
})

describe('game flow', () => {
  it('does not advance or accept turns while paused', () => {
    const game = setup()
    togglePause(game)
    expect(turn(game, 'down')).toBe(false)
    step(game)
    expect(game.snake[0]).toEqual({ x: 1, y: 1 })
  })

  it('restart resets everything', () => {
    const game = setup()
    game.score = 300
    game.snake.push({ x: 0, y: 1 })
    game.status = 'over'
    restart(game)
    expect(game).toMatchObject({ score: 0, status: 'playing', life: game.config.maxLife })
    expect(game.snake).toHaveLength(1)
  })

  it('the middle key pauses during play and restarts after game over', () => {
    const game = setup()
    handleAction(game, 'pause')
    expect(game.status).toBe('paused')
    game.status = 'over'
    game.score = 100
    handleAction(game, 'pause')
    expect(game.status).toBe('playing')
    expect(game.score).toBe(0)
  })
})
