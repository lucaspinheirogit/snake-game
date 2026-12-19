import { restart, start, togglePause, turn } from './game.js'

/** Keyboard keys (KeyboardEvent.code) → action. */
export const KEY_ACTIONS = {
  KeyW: 'up',
  ArrowUp: 'up',
  KeyS: 'down',
  ArrowDown: 'down',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
  Space: 'select',
  Enter: 'select',
  KeyR: 'restart',
  KeyM: 'sound',
}

/** Action → on-screen key to light up when it fires from the keyboard. */
const KEY_FOR_ACTION = {
  up: '2',
  left: '4',
  right: '6',
  down: '8',
  select: '5',
  restart: 'c',
  sound: '#',
}

/** Apply a game action. Returns false for actions the game doesn't handle. */
export function handleAction(game, action) {
  switch (action) {
    case 'select':
      // One key does it all, like the Navi key: start, pause, resume, play again.
      if (game.status === 'ready') start(game)
      else if (game.status === 'over' || game.status === 'won') restart(game)
      else togglePause(game)
      return true
    case 'restart':
      restart(game)
      return true
    case 'up':
    case 'down':
    case 'left':
    case 'right':
      turn(game, action)
      return true
    default:
      return false
  }
}

/**
 * Wire keyboard and the on-screen keypad to the game.
 * @param {ReturnType<import('./game.js').createGame>} game
 * @param {HTMLElement} keypad element containing `button[data-key]`
 * @param {{ onAction?: (action: string, source: 'keyboard' | 'keypad') => void }} [hooks]
 *   called for every action, including ones the game ignores (e.g. `sound`)
 */
export function bindInput(game, keypad, hooks = {}) {
  const flash = (key) => {
    const button = keypad.querySelector(`[data-key="${CSS.escape(key)}"]`)
    if (!button) return
    button.classList.add('pressed')
    setTimeout(() => button.classList.remove('pressed'), 120)
  }

  window.addEventListener('keydown', (event) => {
    const action = KEY_ACTIONS[event.code]
    if (!action || event.repeat || event.metaKey || event.ctrlKey || event.altKey) return
    if (event.target.closest?.('button, a, input, textarea')) {
      // Let Space/Enter activate a focused page button instead of the game.
      if (action === 'select') return
    }
    event.preventDefault() // keep arrows and space from scrolling the page
    handleAction(game, action)
    hooks.onAction?.(action, 'keyboard')
    flash(KEY_FOR_ACTION[action])
  })

  keypad.addEventListener('pointerdown', (event) => {
    const button = event.target.closest('button[data-key]')
    if (!button) return
    event.preventDefault() // no focus ring / double-tap zoom on touch
    const { action = 'none' } = button.dataset
    handleAction(game, action)
    hooks.onAction?.(action, 'keypad')
    flash(button.dataset.key)
  })
}
