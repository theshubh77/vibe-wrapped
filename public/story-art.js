import { ink, cream } from './art.js'

// The receipt advances in little steps like a thermal printer.
export function receipt({ ctx, box, label, sprite, shine, t }, slide, hasPhrase) {
  const [, , , , phrase, requests] = slide
  const feed = Math.floor(28 * Math.min(1, Math.max(0, t - 0.12) / 0.91)) * 5
  box(61, 264, 244, 69)
  box(55, 258, 244, 69)
  box(59, 262, 236, 61, '#6450b0')
  box(59, 262, 236, 12, '#a496fa')
  box(76, 284, 206, 19)
  box(268, 265, 12, 6, Math.floor(t * 6) % 2 && feed < 140 ? cream : '#65fdba')
  ctx.save()
  ctx.beginPath()
  ctx.rect(66, 293, 230, 168)
  ctx.clip()
  ctx.translate(0, feed - 140)
  box(94, 294, 182, 148)
  box(88, 290, 184, 151)
  box(92, 291, 176, 146, cream)
  for (let i = 0; i < 11; i++) {
    box(92 + i * 16, 437, 10, 8)
    box(94 + i * 16, 435, 6, 6, cream)
  }
  label(hasPhrase ? 'PROMPT BILL' : 'CHAT LOG', 180, 311, 14, 152, 'Pixel', 400, '#5831bd')
  for (let x = 101; x < 259; x += 9) box(x, 325, 5, 2)
  label(phrase, 180, 349, 18, 161, 'Tight', 900)
  label(requests, 180, 376, 15, 151, 'DM', 750)
  for (let i = 0; i < 29; i++) box(109 + i * 5, 398, 1 + ((i * 7) % 4), i % 4 ? 21 : 24)
  ctx.restore()
  sprite('coin', 61, 380 + Math.sin(t * 4) * 7, 4)
  sprite('coin', 298, 352 + Math.sin(t * 4 + 1) * 6, 3)
  shine(300, 419, 3)
  shine(52, 325, 2)
}

export function snapshot({ box, panel, sprite, shine, t, pop }) {
  const bob = Math.round(Math.sin(t * 3) * 4)
  for (let i = 2; i >= 0; i--) {
    const x = 54 + i * 24,
      y = 287 - i * 17 + bob
    panel(x, y, 200, 146, ['#90cbff', '#ffd76a', '#a889fd'][i])
    box(x + 3, y + 3, 194, 20, cream)
    box(x, y + 22, 200, 3)
    for (let k = 0; k < 3; k++) box(x + 10 + k * 12, y + 9, 6, 6, ['#fc5f81', '#ffc249', '#29b76b'][k])
    box(x + 167, y + 10, 22, 4)
    if (i) continue
    for (const [cx, cy] of [
      [16, 54],
      [123, 43],
    ]) {
      const drift = Math.round(6 * Math.sin(t * 2 + cx))
      box(x + cx + drift, y + cy, 44, 8, cream)
      box(x + cx + 10 + drift, y + cy - 6, 20, 7, cream)
    }
    for (let k = 0; k < 24; k++) {
      const height = 35 + Math.floor(14 * Math.sin(k * 0.34) + 7 * Math.sin(k * 0.63))
      box(x + 3 + 8 * k, y + 143 - height, 10, height, '#499485')
      const hill = 24 + Math.floor(14 * Math.cos(k * 0.32 + 0.3))
      box(x + 3 + 8 * k, y + 143 - hill, 10, hill, '#97e575')
    }
    sprite('bug', x + 96, y + 83, 4.5 * pop(t))
    for (const dx of [56, 136])
      for (const dy of [45, 121]) {
        box(x + dx - 6, y + dy - 6, 12, 12)
        box(x + dx - 3, y + dy - 3, 6, 6, cream)
      }
    for (let k = 0; k < 9; k++) {
      for (const dx of [56, 136]) box(x + dx - 1, y + 45 + k * 9, 2, 5)
      for (const dy of [45, 121]) box(x + 56 + k * 9, y + dy - 1, 5, 2)
    }
    const tap = t % 2
    const x0 = Math.round(206 + 34 * Math.cos(tap * Math.PI) + 26)
    const y0 = y + 92 + Math.round(17 * Math.cos(tap * Math.PI))
    const arrow = [
      '#..........',
      '##.........',
      '#w#........',
      '#ww#.......',
      '#www#......',
      '#wwww#.....',
      '#wwwww#....',
      '#wwwwww#...',
      '#wwwwwww#..',
      '#wwwwwwww#.',
      '#wwwwwwww#.',
      '#www#######',
      '#ww#ww#....',
      '#w##ww#....',
      '##..#ww#...',
      '....#ww#...',
      '.....##....',
    ]
    arrow.forEach((row, r) =>
      [...row].forEach((v, c) => {
        if (v !== '.') box(x0 + c * 4, y0 + r * 4, 4, 4, v === '#' ? ink : cream)
      }),
    )
    if (tap > 0.9 && tap < 1.3) shine(x0 - 5, y0 - 7, 3)
  }
  shine(42, 270, 3)
  shine(300, 385, 4)
}

export function cemetery({ box, panel, label, sprite, shine, t, pop }, dormant) {
  const night = dormant > 0
  const sky = night
    ? ['#24214c', '#383575', '#514099', '#8054b2', '#b16cc3']
    : ['#477ada', '#5392e9', '#75b0ff', '#8dd4ff', '#b6edff']
  panel(27, 250, 302, 200, sky[0])
  for (let i = 1; i < 5; i++) box(30, 253 + i * 33, 296, 34, sky[i])
  for (let i = 0; i < 24; i++)
    box(38 + ((i * 79) % 277), 261 + ((i * 53) % 91), 2 + Math.round(Math.sin(t * 5 + i)), 2, cream)
  box(51, 271, 36, 26, '#ffeb9b')
  box(56, 266, 26, 36, '#ffeb9b')
  if (night) {
    box(64, 262, 24, 24, sky[0])
    box(60, 268, 21, 14, sky[0])
    box(64, 286, 24, 4, sky[1])
  }
  for (let i = 0; i < 37; i++) {
    const h = 18 + Math.round(7 * Math.sin(i * 0.6))
    box(30 + i * 8, 411 - h, 8, h, night ? '#383062' : '#348572')
    if (i % 4 === 0 || i % 5 === 0) {
      const x = 34 + i * 8
      box(x, 362, 5, 44, ink)
      for (let k = 0; k < 4; k++)
        box(x - k * 2, 355 + k * 8, 5 + k * 4, 9, night ? '#322757' : '#287565')
    }
  }
  box(30, 406, 296, 41, night ? '#292245' : '#48916f')
  for (let i = 0; i < 3; i++) {
    const x = 84 + i * 92
    const height = Math.round((i === 1 ? 88 : 68) * pop(t - i * 0.12))
    const y = 417 - height
    if (height < 20) continue
    if (night) {
      box(x - 33, y + 14, 66, height - 10)
      box(x - 26, y + 6, 52, 16)
      box(x - 17, y, 34, 14)
      box(x - 29, y + 18, 58, height - 18, '#9a94c8')
      box(x - 22, y + 10, 44, 12, '#c2c0eb')
      box(x - 13, y + 4, 26, 10, '#c2c0eb')
      box(x - 29, y + 18, 50, height - 18, '#c2c0eb')
      box(x - 36, 410, 72, 13)
      box(x - 32, 413, 64, 6, '#8a80b5')
      if (height > 50) label(['WIP', 'v0.1', 'TODO'][i], x - 2, y + 38, 14, 47, 'Pixel', 400)
    } else {
      box(x - 34, y + 6, 37, 19)
      panel(x - 34, y + 18, 68, height - 18, '#ffd866')
      sprite('heart', x, (y + 435) / 2, 2)
    }
  }
  if (night) {
    const x = 218 + Math.round(Math.cos(t * 2) * 12),
      y = 274 + Math.round(Math.sin(t * 4) * 5)
    const ghost = [
      '..######..',
      '.########.',
      '##########',
      '##..###..#',
      '##..###..#',
      '##########',
      '####..####',
      '##########',
      '###.##.###',
      '##......##',
    ]
    ghost.forEach((row, r) =>
      [...row].forEach((p, c) => {
        if (p === '#') box(x + c * 4, y + r * 4, 4, 4, cream)
      }),
    )
    box(x + 4, y + 21, 6, 4, '#ff95b6')
    box(x + 31, y + 21, 6, 4, '#ff95b6')
  }
  for (let i = 0; i < 30; i++)
    box(40 + ((i * 29) % 274), 427 + ((i * 17) % 14), 6, 3, night ? '#63599d' : '#92e88d')
  shine(130, 292, 2)
  shine(289, 312, 2)
}
