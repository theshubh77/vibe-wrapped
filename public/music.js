// Original 8-bit score. At 120 BPM each four-second scene is two bars.
// Pattern entries are [sixteenth note, MIDI pitch, length in sixteenths].
import { storySeconds } from './timeline.js'
export const rate = 48000
const step = rate / 8
const hook = [
  [0, 74, 2],
  [2, 78, 1],
  [3, 81, 2],
  [6, 78, 1],
  [7, 76, 2],
  [10, 74, 2],
  [13, 69, 1],
  [14, 71, 1],
]
const answer = [
  [0, 73, 2],
  [3, 76, 2],
  [6, 69, 2],
  [9, 73, 1],
  [10, 76, 1],
  [11, 78, 1],
  [12, 76, 3],
]
const lift = [
  [0, 71, 2],
  [3, 74, 2],
  [6, 78, 1],
  [7, 81, 2],
  [10, 78, 1],
  [11, 74, 1],
  [12, 71, 3],
]
const climb = [
  [0, 69, 2],
  [2, 73, 2],
  [4, 76, 2],
  [7, 81, 2],
  [10, 79, 1],
  [11, 78, 1],
  [12, 76, 1],
  [14, 73, 1],
]
// Bass, arpeggio and pulse melody. A more spacious bridge leads into the card reveal.
const song = [
  [38, [62, 66, 69, 76], hook],
  [37, [61, 64, 69, 71], answer],
  [35, [59, 62, 66, 69], lift],
  [
    31,
    [55, 59, 62, 66],
    [
      [0, 67, 2],
      [2, 71, 1],
      [3, 74, 3],
      [7, 71, 1],
      [8, 69, 2],
      [10, 67, 2],
      [12, 66, 2],
    ],
  ],
  [
    40,
    [64, 67, 71, 74],
    [
      [0, 67, 2],
      [2, 71, 1],
      [3, 76, 2],
      [6, 74, 1],
      [7, 71, 2],
      [10, 69, 2],
      [12, 67, 1],
      [14, 64, 1],
    ],
  ],
  [33, [57, 61, 64, 67], climb],
  [
    31,
    [55, 59, 62, 69],
    [
      [0, 79, 3],
      [4, 78, 1],
      [5, 76, 2],
      [8, 74, 3],
      [12, 71, 2],
      [14, 69, 1],
    ],
  ],
  [
    42,
    [62, 66, 69, 74],
    [
      [0, 66, 2],
      [3, 69, 2],
      [6, 74, 2],
      [9, 76, 1],
      [10, 78, 3],
      [14, 74, 1],
    ],
  ],
  [
    40,
    [59, 64, 67, 71],
    [
      [0, 71, 4],
      [5, 67, 2],
      [8, 64, 2],
      [11, 67, 2],
      [14, 71, 1],
    ],
  ],
  [
    33,
    [57, 61, 64, 69],
    [
      [0, 73, 3],
      [4, 76, 3],
      [8, 69, 1],
      [9, 71, 1],
      [10, 73, 1],
      [11, 76, 1],
      [12, 81, 2],
    ],
  ],
  // Six bars for the receipt, screenshot and cemetery. The short notes
  // give way to a minor-key break just before the main hook comes back.
  [
    38,
    [62, 66, 69, 76],
    [
      [0, 78, 1],
      [2, 78, 1],
      [4, 81, 2],
      [7, 78, 1],
      [8, 74, 2],
      [11, 76, 1],
      [12, 78, 3],
    ],
  ],
  [
    37,
    [61, 64, 69, 71],
    [
      [0, 76, 2],
      [2, 73, 1],
      [4, 76, 2],
      [7, 81, 1],
      [8, 76, 2],
      [11, 73, 1],
      [12, 69, 2],
    ],
  ],
  [
    31,
    [55, 59, 62, 66],
    [
      [0, 71, 2],
      [3, 74, 1],
      [4, 79, 2],
      [7, 83, 1],
      [9, 81, 2],
      [12, 79, 2],
      [15, 78, 1],
    ],
  ],
  [
    42,
    [62, 66, 69, 74],
    [
      [0, 78, 3],
      [4, 74, 1],
      [6, 78, 1],
      [8, 81, 2],
      [11, 78, 1],
      [12, 74, 3],
    ],
  ],
  [
    35,
    [59, 62, 66, 69],
    [
      [0, 71, 4],
      [6, 74, 2],
      [8, 73, 2],
      [12, 66, 3],
    ],
  ],
  [
    33,
    [57, 61, 64, 67],
    [
      [0, 69, 2],
      [4, 73, 2],
      [7, 76, 2],
      [10, 79, 1],
      [11, 78, 1],
      [12, 76, 1],
      [14, 73, 1],
    ],
  ],
  [38, [62, 66, 69, 76], hook],
  [
    35,
    [59, 62, 66, 69],
    [
      [0, 78, 2],
      [3, 81, 2],
      [6, 83, 2],
      [9, 81, 1],
      [10, 78, 1],
      [11, 74, 1],
      [12, 71, 3],
    ],
  ],
  [
    31,
    [55, 59, 62, 66],
    [
      [0, 79, 2],
      [2, 78, 1],
      [3, 74, 2],
      [6, 71, 1],
      [7, 74, 2],
      [10, 71, 2],
      [13, 67, 2],
    ],
  ],
  [33, [57, 61, 64, 67], climb],
  [
    38,
    [62, 66, 69, 74],
    [
      [0, 74, 2],
      [2, 78, 2],
      [4, 81, 2],
      [6, 86, 8],
    ],
  ],
]
let pcm
export function soundtrack() {
  if (pcm) return pcm
  pcm = new Float32Array(storySeconds * rate)
  // Short ramps at both ends keep the square waves crisp without edge clicks.
  function voice(start, length, volume, oscillator) {
    const first = Math.round(start * step)
    const size = Math.min(Math.round(length * step), pcm.length - first)
    const attack = Math.min(size / 4, 96)
    const release = Math.min(size / 3, 460)
    for (let i = 0; i < size; i++) {
      const amp = Math.min(1, i / attack, (size - 1 - i) / release)
      pcm[first + i] += volume * amp * oscillator(i / rate, i)
    }
  }
  const frequency = (key) => (440 * 2 ** ((key - 69) / 12)) / rate
  function pulse(start, key, len, level, duty) {
    const pitch = frequency(key)
    let phase = 0
    voice(start, len, level, (t) => {
      const vibrato = t > 0.16 ? Math.sin((t - 0.16) * 36) * 0.004 : 0
      phase += pitch * (1 + vibrato)
      if (phase >= 1) phase--
      const envelope = 0.68 + 0.32 / (1 + 32 * t)
      return ((phase < duty ? 1 : 0) - duty) * envelope
    })
  }
  function bass(start, key, len) {
    const pitch = frequency(key)
    voice(start, len, 0.31, (t, i) => {
      const position = Math.floor(((i * pitch) % 1) * 32)
      const wave = Math.min(position, 31 - position) / 7.5 - 1
      return wave / (1 + t * 1.35)
    })
  }
  function kick(start) {
    let phase = 0
    voice(start, 1.55, 0.41, (t) => {
      phase += (53 + 142 * Math.exp(-51 * t)) / rate
      return (1 - 4 * Math.abs((phase % 1) - 0.5)) * Math.exp(-17 * t)
    })
  }
  let noise = 0x71ad
  function hiss(start, snare, loud) {
    const clock = snare ? 9 : 3
    voice(start, snare ? 1.2 : 0.46, loud, (t, i) => {
      if (i % clock === 0) noise = (noise >> 1) | (((noise ^ (noise >> 1)) & 1) << 14)
      return ((noise & 1) * 2 - 1) * Math.exp(-t * (snare ? 23 : 60))
    })
  }
  for (const [bar, [root, chord, melody]] of song.entries()) {
    const offset = bar * 16
    const bridge = bar === 8 || bar === 9 || bar === 14 || bar === 15
    const last = bar === song.length - 1
    for (const [at, key, len] of melody) {
      const start = offset + at
      pulse(start, key, len * 0.91, 0.305, bar % 4 === 2 ? 0.25 : 0.5)
      pulse(start + 1.5, key, len * 0.68, 0.061, 0.25)
      if (bar === 16 || bar === 17 || last) pulse(start, key - 12, len * 0.86, 0.11, 0.5)
    }
    // The second pulse plays a fast broken chord between phrases.
    for (const at of last ? [0, 6] : bridge ? [0, 4, 8, 12] : [2, 6, 10, 14]) {
      const arp = last ? [0, 1, 2, 3, 2, 1, 0] : [0, 1, 2, 3]
      for (const [i, k] of arp.entries())
        pulse(offset + at + i * 0.5, chord[k], 0.47, bridge ? 0.17 : 0.125, 0.25)
    }
    for (const [beat, transpose, len] of last
      ? [
          [0, 0, 4],
          [4, 12, 1.5],
          [6, 0, 8],
        ]
      : bridge
        ? [
            [0, 0, 6],
            [8, 7, 3],
            [12, 12, 3],
          ]
        : [
            [0, 0, 2.8],
            [3, 12, 1.6],
            [6, 7, 1.6],
            [8, 0, 2.8],
            [11, 12, 1.5],
            [14, 7, 1.6],
          ])
      bass(offset + beat, root + transpose, len)
    for (const beat of last ? [0, 6] : bridge ? [0, 8] : [0, 6, 8]) kick(offset + beat)
    if (last) {
      hiss(offset + 6, true, 0.12)
      continue
    }
    for (const beat of bridge ? [8] : [4, 12]) {
      hiss(offset + beat, true, 0.215)
      pulse(offset + beat, 54, 0.42, 0.21, 0.5)
    }
    for (let i = 0; i < 16; i += bridge ? 4 : 2) hiss(offset + i, false, i % 4 === 0 ? 0.043 : 0.078)
    if ([3, 7, 9, 13, 15, 19].includes(bar)) {
      for (const beat of [13, 14, 15]) hiss(offset + beat, true, (beat - 12) * 0.05)
    }
  }
  // Round the final mix to signed 8-bit levels. Retain the 48 kHz sample
  // rate for Web Audio and the AAC encoder. Smooth very high pulse harmonics.
  let low = 0
  for (let i = 0; i < pcm.length; i++) {
    low += 0.58 * (pcm[i] - low)
    pcm[i] = Math.round(127 * Math.tanh(low * 1.58)) / 128
  }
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
