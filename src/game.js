/**
 * Pure snake game logic. No p5, no DOM: everything here works on grid cells
 * and can be unit-tested in Node.
 *
 * Coordinates are integer cells: x in [0, cols), y in [0, rows).
 */

export const DIRECTIONS = Object.freeze({
  up: Object.freeze({ x: 0, y: -1 }),
  down: Object.freeze({ x: 0, y: 1 }),
  left: Object.freeze({ x: -1, y: 0 }),
  right: Object.freeze({ x: 1, y: 0 }),
})

/** @typedef {'ready' | 'playing' | 'paused' | 'over' | 'won'} Status */

export const DEFAULTS = Object.freeze({
  // Sized to fit the 96 x 64 pixel LCD with 4-pixel cells.
  cols: 23,
  rows: 13,
  startLength: 3,
  /** Ticks the snake survives without eating. */
  maxLife: 100,
  pointsPerFood: 50,
  /** Max direction changes buffered between ticks. */
  inputBufferSize: 2,
})

/**
 * Create a new game state. It starts on the title screen (`'ready'`) unless
 * `status` says otherwise.
 * @param {Partial<typeof DEFAULTS> & { random?: () => number, status?: Status }} [options]
 */
export function createGame(options = {}) {
  const { random = Math.random, status = 'ready', ...rest } = options
  const config = { ...DEFAULTS, ...rest }
  const y = Math.floor(config.rows / 2)
  const game = {
    config,
    random,
    // Head first, lying horizontally and heading right.
    snake: Array.from({ length: config.startLength }, (_, i) => ({ x: config.startLength - i, y })),
    direction: DIRECTIONS.right,
    queue: [],
    food: null,
    life: config.maxLife,
    score: 0,
    /** @type {Status} */
    status,
  }
  game.food = placeFood(game)
  return game
}

/** Reset a game in place, keeping its config, and start playing right away. */
export function restart(game) {
  Object.assign(game, createGame({ ...game.config, random: game.random, status: 'playing' }))
  return game
}

/** Leave the title screen. */
export function start(game) {
  if (game.status === 'ready') game.status = 'playing'
  return game
}

export function togglePause(game) {
  if (game.status === 'playing') game.status = 'paused'
  else if (game.status === 'paused') game.status = 'playing'
  return game
}

const isOpposite = (a, b) => a.x === -b.x && a.y === -b.y
const sameCell = (a, b) => a.x === b.x && a.y === b.y

/**
 * Queue a direction change. It applies on the next tick(s), so several quick
 * key presses inside one tick are not lost, and the snake can never reverse
 * into its own neck.
 * @param {keyof typeof DIRECTIONS} name
 * @returns {boolean} whether the input was accepted
 */
export function turn(game, name) {
  const next = DIRECTIONS[name]
  if (!next) return false
  start(game) // a direction key also starts the game from the title screen
  if (game.status !== 'playing') return false
  if (game.queue.length >= game.config.inputBufferSize) return false

  const last = game.queue.at(-1) ?? game.direction
  if (sameCell(last, next)) return false
  // A single-cell snake may turn around freely, like the original game.
  if (game.snake.length > 1 && isOpposite(last, next)) return false

  game.queue.push(next)
  return true
}

/** Advance the game by one tick. */
export function step(game) {
  if (game.status !== 'playing') return game
  const { cols, rows, maxLife, pointsPerFood } = game.config

  if (game.queue.length) game.direction = game.queue.shift()

  const head = game.snake[0]
  const next = {
    // Wrap around the edges of the screen.
    x: (head.x + game.direction.x + cols) % cols,
    y: (head.y + game.direction.y + rows) % rows,
  }

  const eating = game.food && sameCell(next, game.food)
  // The tail tip moves out of the way this tick unless the snake is growing.
  const body = eating ? game.snake : game.snake.slice(0, -1)
  if (body.some((cell) => sameCell(cell, next))) {
    game.status = 'over'
    return game
  }

  game.snake.unshift(next)
  if (eating) {
    game.score += pointsPerFood
    game.life = maxLife
    game.food = placeFood(game)
    if (!game.food) {
      game.status = 'won'
      return game
    }
  } else {
    game.snake.pop()
    game.life -= 1
    if (game.life <= 0) game.status = 'over'
  }
  return game
}

/** Pick a random free cell, or null when the board is full. */
export function placeFood(game) {
  const { cols, rows } = game.config
  const occupied = new Set(game.snake.map((c) => c.y * cols + c.x))
  const free = cols * rows - occupied.size
  if (free <= 0) return null

  // Pick the n-th free cell so food never lands on the snake.
  let n = Math.floor(game.random() * free)
  for (let i = 0; i < cols * rows; i++) {
    if (occupied.has(i)) continue
    if (n-- === 0) return { x: i % cols, y: Math.floor(i / cols) }
  }
  return null
}
