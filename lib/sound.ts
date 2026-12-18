let ctx: AudioContext | null = null

function audio() {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function tone(freq: number, start: number, duration: number, type: OscillatorType = 'sine', peak = 0.18, endFreq?: number) {
  const ac = audio()
  if (!ac) return
  const t0 = ac.currentTime + start
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + duration)
  gain.gain.setValueAtTime(0.0001, t0)
  gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration)
  osc.connect(gain).connect(ac.destination)
  osc.start(t0)
  osc.stop(t0 + duration + 0.02)
}

export const sounds = {
  correct() {
    tone(784, 0, 0.14, 'triangle', 0.2)
    tone(1175, 0.08, 0.22, 'triangle', 0.18)
  },
  wrong() {
    tone(220, 0, 0.26, 'sawtooth', 0.07, 150)
    tone(165, 0.05, 0.24, 'square', 0.04, 120)
  },
  milestone() {
    ;[523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.07, 0.24, 'triangle', 0.16))
  },
}
