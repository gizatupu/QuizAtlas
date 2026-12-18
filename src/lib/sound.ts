let ctx: AudioContext | null = null

function context(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
  }
  return ctx
}

function tone(freq: number, start: number, duration: number, gain = 0.08, type: OscillatorType = 'sine') {
  const ac = context()
  if (!ac) return
  const osc = ac.createOscillator()
  const vol = ac.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, ac.currentTime + start)
  vol.gain.setValueAtTime(0.0001, ac.currentTime + start)
  vol.gain.exponentialRampToValueAtTime(gain, ac.currentTime + start + 0.012)
  vol.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + duration)
  osc.connect(vol)
  vol.connect(ac.destination)
  osc.start(ac.currentTime + start)
  osc.stop(ac.currentTime + start + duration + 0.02)
}

export const sfx = {
  tap() {
    tone(520, 0, 0.07, 0.04, 'triangle')
  },
  correct() {
    tone(660, 0, 0.12, 0.07, 'triangle')
    tone(880, 0.09, 0.16, 0.06, 'triangle')
    tone(1320, 0.18, 0.2, 0.045, 'sine')
  },
  wrong() {
    tone(200, 0, 0.16, 0.07, 'sawtooth')
    tone(150, 0.12, 0.22, 0.06, 'sawtooth')
  },
  win() {
    ;[523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.28, 0.06, 'triangle'))
  },
  lose() {
    ;[392, 330, 262].forEach((f, i) => tone(f, i * 0.13, 0.3, 0.06, 'sine'))
  },
  coin() {
    tone(1180, 0, 0.07, 0.04, 'square')
    tone(1560, 0.06, 0.1, 0.035, 'square')
  },
}

export function haptic(pattern: number | number[] = 12) {
  try {
    if (navigator.vibrate) navigator.vibrate(pattern)
  } catch {
    /* unsupported */
  }
}
