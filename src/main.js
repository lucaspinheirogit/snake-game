import './style.css'
import { createGame } from './game.js'
import { bindInput } from './input.js'
import { mountSketch } from './render.js'

const HIGH_SCORE_KEY = 'snake-game:high-score'

const readHighScore = () => {
  try {
    return Number(localStorage.getItem(HIGH_SCORE_KEY)) || 0
  } catch {
    return 0 // storage can be blocked (private mode, sandboxed iframes)
  }
}

const game = createGame()
const highScoreEl = document.querySelector('#high-score')
let highScore = readHighScore()
highScoreEl.textContent = highScore

bindInput(game, document.querySelector('#keypad'))
mountSketch(document.querySelector('#screen'), game, {
  onTick({ score }) {
    if (score <= highScore) return
    highScore = score
    highScoreEl.textContent = highScore
    try {
      localStorage.setItem(HIGH_SCORE_KEY, String(highScore))
    } catch {
      // ignore: the high score just won't persist
    }
  },
})

// Handy for poking at the game from the browser console during development.
if (import.meta.env.DEV) window.__game = game
