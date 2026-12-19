import './style.css'
import { createGame, restart } from './game.js'
import { bindInput } from './input.js'
import { mountSketch } from './render.js'
import { play } from './sound.js'

const HIGH_SCORE_KEY = 'snake-game:high-score'
const SOUND_KEY = 'snake-game:sound'

// Storage can be blocked (private mode, sandboxed iframes): fall back to defaults.
const load = (key) => {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
const save = (key, value) => {
  try {
    localStorage.setItem(key, String(value))
  } catch {
    // ignore: the setting just won't persist
  }
}

const game = createGame()
let highScore = Number(load(HIGH_SCORE_KEY)) || 0
let sound = load(SOUND_KEY) !== 'off'

const highScoreEl = document.querySelector('#high-score')
const soundButton = document.querySelector('#sound-toggle')
const newGameButton = document.querySelector('#new-game')

function showHighScore() {
  highScoreEl.textContent = String(highScore).padStart(6, '0')
}

function setSound(on) {
  sound = on
  save(SOUND_KEY, on ? 'on' : 'off')
  soundButton.textContent = `Sound: ${on ? 'On' : 'Off'}`
  soundButton.setAttribute('aria-pressed', String(on))
}

function effect(name) {
  if (sound) play(name)
}

showHighScore()
setSound(sound)

soundButton.addEventListener('click', () => setSound(!sound))
newGameButton.addEventListener('click', () => {
  restart(game)
  newGameButton.blur() // so Space goes back to the game
})

bindInput(game, document.querySelector('#keypad'), {
  onAction(action, source) {
    if (action === 'sound') setSound(!sound)
    if (source === 'keypad') effect('key')
  },
})

// Detect what happened during a tick by comparing with the previous one.
let last = { score: game.score, status: game.status }

mountSketch(document.querySelector('#screen'), game, {
  view: () => ({ highScore, sound }),
  onTick({ score, status }) {
    if (score > last.score) effect('eat')
    if (status !== last.status && status === 'over') {
      effect('over')
      navigator.vibrate?.(200)
    }
    if (status !== last.status && status === 'won') effect('won')
    last = { score, status }

    if (score > highScore) {
      highScore = score
      showHighScore()
      save(HIGH_SCORE_KEY, highScore)
    }
  },
})

// Handy for poking at the game from the browser console during development.
if (import.meta.env.DEV) window.__game = game
