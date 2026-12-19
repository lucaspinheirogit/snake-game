/**
 * Monophonic square-wave beeps, the way old phones sounded.
 * The AudioContext is created lazily, on the first beep after a key press,
 * because browsers only allow audio after a user gesture.
 */

let audio

function tone(freq, start, duration, volume = 0.04) {
  audio ??= new AudioContext()
  const t = audio.currentTime + start
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.type = 'square'
  osc.frequency.value = freq
  gain.gain.setValueAtTime(volume, t)
  gain.gain.setValueAtTime(0, t + duration)
  osc.connect(gain).connect(audio.destination)
  osc.start(t)
  osc.stop(t + duration + 0.01)
}

/** Play one of the game's sound effects. */
export function play(effect) {
  try {
    switch (effect) {
      case 'key':
        return tone(1400, 0, 0.025, 0.02)
      case 'eat':
        return tone(1760, 0, 0.05)
      case 'over':
        ;[660, 520, 390, 260].forEach((f, i) => tone(f, i * 0.12, 0.1))
        return
      case 'won':
        ;[523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.09))
        return
    }
  } catch {
    // No Web Audio (or it is blocked): play silently.
  }
}
