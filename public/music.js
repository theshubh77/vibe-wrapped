// Original 120 BPM loop. Preview and AAC export share the same mono PCM samples.
import { storySeconds } from './timeline.js'
export const rate = 48000
let pcm
export function soundtrack() {
  if (pcm) return pcm
  pcm = new Float32Array(storySeconds * rate)
  const tau = Math.PI * 2,
    sin = Math.sin
  let seed = 5
  function voice(start, len, level, fn) {
    const a = Math.round(start * rate),
      n = Math.round(len * rate)
    for (let i = 0; i < n && i + a < pcm.length; i++) {
      const t = i / rate
      pcm[a + i] += level * fn(t) * Math.min(1, i / 130, (n - i) / 360)
    }
  }
  function noise() {
    seed = (1664525 * seed + 1013904223) >>> 0
    return seed / 2147483648 - 1
  }
  function note(time, key, duration, gain, type) {
    const w = tau * 440 * 2 ** ((key - 69) / 12)
    voice(time, duration, gain, (t) => {
      const p = w * t
      if (type === 'bass') return (sin(p) + 0.3 * sin(2 * p)) * Math.exp(-4 * t)
      if (type === 'chord') return sin(p + 0.36 * sin(2 * p)) * Math.exp(-6 * t)
      return (sin(p) + 0.28 * sin(2 * p) + 0.14 * sin(3 * p)) * Math.exp(-8 * t)
    })
  }
  const chords = [
    [38, 62, 65, 69, 72],
    [43, 59, 62, 65, 69],
    [36, 60, 64, 67, 71],
    [41, 57, 60, 64, 67],
  ]
  for (let bar = 0; bar * 2 < storySeconds; bar++) {
    const start = bar * 2,
      [root, ...chord] = chords[bar % 4]
    for (const beat of [0, 0.75, 1, 1.625])
      voice(
        start + beat,
        0.29,
        0.33,
        (t) => sin(tau * (52 * t - 2 * Math.exp(-45 * t))) * Math.exp(-14 * t),
      )
    for (const beat of [0.5, 1.5])
      voice(start + beat, 0.18, 0.14, (t) => (noise() + 0.44 * sin(188 * t * tau)) * Math.exp(-20 * t))
    for (let i = 0; i < 8; i++)
      voice(start + 0.25 * i, 0.07, i % 2 ? 0.055 : 0.024, (t) => noise() * Math.exp(-48 * t))
    for (const [i, b] of [0, 0.375, 0.75, 1.25, 1.625].entries())
      note(start + b, root + [0, 12, 7, 0, 12][i], 0.29, 0.19, 'bass')
    for (const b of [0.25, 0.875, 1.5])
      for (const key of chord) note(start + b, key, 0.36, 0.048, 'chord')
    for (const [i, b] of [0, 0.375, 0.75, 1.125, 1.25, 1.75].entries()) {
      if (bar % 3 === 1 && i > 2) continue
      const key = chord[(bar % 2 ? [3, 1, 0, 1, 2, 1] : [1, 2, 3, 2, 1, 2])[i]] + 12
      note(start + b, key, 0.29, 0.082)
      note(start + b + 0.1875, key, 0.22, 0.023)
    }
  }
  for (let i = 0; i < pcm.length; i++)
    pcm[i] = Math.tanh(pcm[i] * 1.3) * Math.min(1, (pcm.length - i) / 14000)
  return pcm
}
export function player() {
  let context, source, buffer
  function stop() {
    source?.stop()
    source = null
  }
  return {
    start(offset) {
      stop()
      context ??= new AudioContext()
      if (!buffer) {
        buffer = context.createBuffer(1, soundtrack().length, rate)
        buffer.copyToChannel(soundtrack(), 0)
      }
      context.resume()
      source = context.createBufferSource()
      source.buffer = buffer
      source.connect(context.destination)
      source.start(0, offset)
    },
    stop,
    dispose() {
      stop()
      context?.close()
    },
  }
}
