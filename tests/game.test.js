import { describe, expect, it } from 'vitest'
import {
  DEFAULTS,
  createGame,
  placeFood,
  restart,
  start,
  step,
  togglePause,
  turn,
} from '../src/game.js'
import { handleAction } from '../src/input.js'

/**
 * A running game with a one-cell snake at (1, 1) heading right and the food
 * parked out of the way, unless a test overrides it.
 */
const setup = (overrides = {}) => {
  const game = createGame({ random: () => 0.999, status: 'playing', startLength: 1, ...overrides })
  game.snake = [{ x: 1, y: 1 }]
  game.food = placeFood(game)
  return game
}

describe('new game', () => {
  it('waits on the title screen until started', () => {
    const game = createGame()
    expect(game.status).toBe('ready')
    const before = structuredClone(game.snake)
    step(game)
    expect(game.snake).toEqual(before)
    start(game)
    expect(game.status).toBe('playing')
  })

  it('starts with a 3-cell snake in the middle row, heading right', () => {
    const game = createGame()
    const y = Math.floor(DEFAULTS.rows / 2)
    expect(game.snake).toEqual([
      { x: 3, y },
      { x: 2, y },
      { x: 1, y },
    ])
    expect(game.direction).toEqual({ x: 1, y: 0 })
  })

  it('a direction key starts the game from the title screen', () => {
    const game = createGame()
    expect(turn(game, 'up')).toBe(true)
    expect(game.status).toBe('playing')
  })
})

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

  it('restart resets everything and plays right away', () => {
    const game = createGame({ status: 'playing' })
    game.score = 300
    game.snake.push({ x: 0, y: 1 })
    game.status = 'over'
    restart(game)
    expect(game).toMatchObject({ score: 0, status: 'playing', life: game.config.maxLife })
    expect(game.snake).toHaveLength(DEFAULTS.startLength)
  })
})

describe('select key (5 / Navi / Space)', () => {
  it('starts, pauses, resumes and plays again', () => {
    const game = createGame()
    handleAction(game, 'select')
    expect(game.status).toBe('playing')
    handleAction(game, 'select')
    expect(game.status).toBe('paused')
    handleAction(game, 'select')
    expect(game.status).toBe('playing')

    game.status = 'over'
    game.score = 100
    handleAction(game, 'select')
    expect(game.status).toBe('playing')
    expect(game.score).toBe(0)
  })

  it('reports actions the game does not handle', () => {
    const game = createGame()
    expect(handleAction(game, 'sound')).toBe(false)
    expect(handleAction(game, 'up')).toBe(true)
  })
})
