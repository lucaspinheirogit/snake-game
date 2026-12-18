import { restart, togglePause, turn } from './game.js'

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
  Space: 'pause',
  KeyR: 'restart',
}

/** Action → keypad digit to highlight when it fires. */
const KEYPAD_FOR_ACTION = { up: '2', left: '4', right: '6', down: '8', pause: '5', restart: '5' }

/** Apply an action to the game. */
export function handleAction(game, action) {
  switch (action) {
    case 'pause':
      // The middle key doubles as "play again" once the game has ended.
      if (game.status === 'over' || game.status === 'won') restart(game)
      else togglePause(game)
      break
    case 'restart':
      restart(game)
      break
    default:
      turn(game, action)
  }
}

/**
 * Wire keyboard and the on-screen keypad to the game.
 * @param {ReturnType<import('./game.js').createGame>} game
 * @param {HTMLElement} keypad element containing `button[data-action]`
 */
export function bindInput(game, keypad) {
  const flash = (action) => {
    const button = keypad.querySelector(`[data-key="${KEYPAD_FOR_ACTION[action]}"]`)
    if (!button) return
    button.classList.add('pressed')
    setTimeout(() => button.classList.remove('pressed'), 120)
  }

  window.addEventListener('keydown', (event) => {
    const action = KEY_ACTIONS[event.code]
    if (!action || event.repeat || event.metaKey || event.ctrlKey) return
    event.preventDefault() // keep arrows and space from scrolling the page
    handleAction(game, action)
    flash(action)
  })

  keypad.addEventListener('pointerdown', (event) => {
    const button = event.target.closest('button[data-action]')
    if (!button) return
    event.preventDefault() // no focus ring / double-tap zoom on touch
    handleAction(game, button.dataset.action)
    flash(button.dataset.action)
  })
}
