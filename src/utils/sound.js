let audioCtx = null

function getAudioContext() {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext
    if (!Ctx) return null
    audioCtx = new Ctx()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

function playTone(freq, startTime, duration, type = 'sine', gainVal = 0.06, endFreq = null) {
  const ctx = getAudioContext()
  if (!ctx) return

  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, startTime)
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration)
  }

  gain.gain.setValueAtTime(0.0001, startTime)
  gain.gain.exponentialRampToValueAtTime(gainVal, startTime + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(startTime)
  osc.stop(startTime + duration + 0.02)
}

export function playScanBeep(enabled) {
  if (!enabled) return
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime
  playTone(1820, now, 0.055, 'sine', 0.045)
  playTone(2140, now + 0.07, 0.075, 'sine', 0.045)
}

export function playFaultAlarm(enabled) {
  if (!enabled) return
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime
  playTone(420, now, 0.14, 'sawtooth', 0.04, 380)
  playTone(300, now + 0.16, 0.22, 'sawtooth', 0.045, 260)
}

export function playHydraulicWhoosh(enabled) {
  if (!enabled) return
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime
  playTone(110, now, 0.28, 'triangle', 0.05, 65)
}

export function playPalletDispatch(enabled) {
  if (!enabled) return
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime
  playTone(523.25, now, 0.1, 'triangle', 0.05)
  playTone(659.25, now + 0.1, 0.1, 'triangle', 0.05)
  playTone(783.99, now + 0.2, 0.16, 'triangle', 0.06)
}
