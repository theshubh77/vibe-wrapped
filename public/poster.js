import { portraits } from './pixels.js'
import { ink, cream, heart, mark, icons } from './art.js'
import {
  cast,
  cardInfo,
  code,
  recapYear,
  scopeScore,
  titles,
  compact,
  duration,
  fmt,
  scoreUnit,
} from './profile.js'
export { titles, compact, duration } from './profile.js'
export const themes = [
  ['#bb9bff', 'Lilac'],
  ['#ffab79', 'Peach'],
  ['#90e7ce', 'Mint'],
  ['#ffbcd9', 'Pink'],
  ['#a0c7ff', 'Sky'],
  ['#ffe573', 'Lemon'],
]
export function stats(d) {
  return [
    ['Arguing with AI', d.seconds == null ? 'N/A' : duration(d.seconds)],
    ['Tokens on tiny fixes', d.tokens == null ? 'N/A' : compact(d.tokens)],
    ['“Don’t change anything else”', fmt(d.pleas) + '×'],
    ['AI changed more anyway', scopeScore(d)?.value ?? 'Unknown'],
  ]
}
const esc = (str) =>
  String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const txt = (
  str,
  x,
  y,
  size,
  weight = 800,
  anchor = 'middle',
  max = 360,
  spacing = -0.035,
  face = 'DM',
) => {
  const n = Array.from(String(str)).reduce(
    (n, c) =>
      n +
      (/[MW@%]/.test(c)
        ? 0.95
        : /[il tI’.,]/.test(c)
          ? 0.31
          : /[^\x20-\x7f]/.test(c)
            ? 1
            : /[A-Z0-9]/.test(c)
              ? 0.67
              : 0.56),
    0,
  )
  const w = Math.min(size, max / Math.max(1, n))
  return `<text x="${x}" y="${y}" font-family="${face},sans-serif" font-size="${w}" font-weight="${weight}" text-anchor="${anchor}" letter-spacing="${spacing}em">${esc(str)}</text>`
}
const place = (x, y, k, thing) => `<g transform="translate(${x} ${y}) scale(${k})">${thing}</g>`
const shell = (body, label) =>
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="1500" viewBox="0 0 400 500" role="img" aria-label="${esc(label)}" class="poster" fill="${ink}">${body}</svg>`
const art = (id, x, y, w, h) =>
  `<image x="${x}" y="${y}" width="${w}" height="${h}" xlink:href="${portraits[id]}" preserveAspectRatio="none" style="image-rendering:pixelated"/>`
export function poster(d, theme) {
  const { tiles, headline } = cardInfo(d)
  const four = tiles.length === 4
  const column = 360 / tiles.length
  const separators = tiles
    .slice(1)
    .map((_, i) => 'M' + (20 + column * (i + 1)) + ' 390v57')
    .join('')
  const color = themes[theme]?.[0] ?? cast[d.persona][1]
  const id = d.persona
  const title = titles[id]
  const footer =
    d.mode === 2 ? 'VS ' + code(d) : d.handle ? '@' + d.handle : 'CARD 0' + (id + 1) + ' / 08'
  const split = headline.length > 42 ? headline.lastIndexOf(' ', Math.ceil(headline.length * 0.6)) : -1
  const lines = split > 10 ? [headline.slice(0, split), headline.slice(split + 1)] : [headline]
  return shell(
    `
 <rect width="400" height="500" fill="${color}"/>
 ${place(18, 15, 1.28, mark)}
 ${txt('Vibe Wrapped', 54, 35, 21, 950, 'start', 186, -0.055)}
 ${[0, 1, 2].map((i) => place(306 + 27 * i, 16, 1.28, heart)).join('')}
 <rect x="14" y="51" width="372" height="407" rx="11" fill="${cream}"/>
 <clipPath id="frame${id}"><rect x="14" y="51" width="372" height="407" rx="11"/></clipPath>
 <g clip-path="url(#frame${id})">${art(id, 14, 51, 372, 242)}</g>
 <rect x="14" y="51" width="372" height="407" rx="11" fill="none" stroke="${ink}" stroke-width="2.8"/>
 <path d="M14 293h372M29 380h342${separators}" stroke="${ink}" stroke-width="1.7"/>
 ${txt(title, 200, lines.length === 1 ? 337 : 331, lines.length === 1 ? 40 : 36, 1000, 'middle', 329, -0.055)}
 ${lines.map((l, i) => txt(l, 200, lines.length === 1 ? 363 : 352 + i * 17, lines.length === 1 ? 16.5 : 14.5, 600, 'middle', 340, -0.028)).join('')}
 ${tiles
   .map(({ value, label, icon }, i) => {
     const x = 20 + (i + 0.5) * column
     const w = Math.min(column - 34, value.length * (four ? 11 : 14))
     return (
       place(x - w / 2 - (four ? 12 : 14), four ? 400 : 397, four ? 0.7 : 0.84, icons[icon]) +
       txt(value, x + (four ? 9 : 11), 416, four ? 22 : 26, 950, 'middle', column - 34, -0.045) +
       txt(label, x, 439, four ? 12 : 14, 650, 'middle', column - (four ? 5 : 12), -0.024)
     )
   })
   .join('')}
 ${txt(footer, 17, 484, Math.min(14.5, 248 / footer.length), 400, 'start', 212, 0.005, 'Pixel')}
 ${txt(recapYear(d), 383, 484, 14.5, 400, 'end', 155, 0.005, 'Pixel')}`,
    title + ' · ' + headline + ' · ' + tiles.map((t) => t.value + ' ' + t.label).join(', '),
  )
}
export function matchup(d, result) {
  const { other, left, difference, label } = result
  const ids = [d.persona, other.persona]
  const unit =
    other.metric === 'S' ? (difference === 1 ? 'day' : 'days') : scoreUnit(other.metric, difference)
  const kicker = difference
    ? 'A gap of ' + fmt(difference) + ' ' + unit + '. Rematch?'
    : 'Dead even. Best of three?'
  return shell(
    `<rect width="400" height="500" fill="${cream}"/>
 ${place(17, 15, 1.28, mark)}${txt('Vibe Wrapped', 54, 35, 21, 950, 'start', 180, -0.055)}
 ${txt(recapYear(d), 383, 34, 14, 400, 'end', 145, 0, 'Pixel')}
 ${txt(label, 200, 103, 40, 1000)}
 ${ids
   .map(
     (id, i) => `<g transform="translate(${12 + i * 192} 132)">
 <rect width="184" height="254" fill="${cast[id][1]}" rx="12" stroke="${ink}" stroke-width="2.5"/>
 ${txt(i ? 'Friend' : d.handle ? '@' + d.handle : 'Me', 92, 25, 16, 880, 'middle', 155)}
 ${art(id, 6, 38, 172, 112)}
 ${txt(titles[id], 92, 179, 20, 900, 'middle', 170)}
 ${txt(fmt(i ? other.value : left), 92, 233, 50, 1000, 'middle', 165)}
 </g>`,
   )
   .join('')}
 ${txt(kicker, 200, 433, 25, 850)}
 ${txt('Compare  ' + (left ? code({ ...d, metric: other.metric }) : result.opponentCode), 200, 469, 15, 400, 'middle', 352, 0, 'Pixel')}`,
    label + ' · ' + left + ' vs ' + other.value,
  )
}
export const embed = (svg, urls) =>
  svg.replace(
    'class="poster" fill="' + ink + '">',
    'class="poster" fill="' +
      ink +
      '"><style>' +
      ['DM', 'Pixel']
        .map(
          (name, i) =>
            '@font-face{font-family:' +
            name +
            ';src:url(' +
            urls[i] +
            ');font-weight:' +
            (i ? '400' : '100 1000') +
            '}',
        )
        .join('') +
      '</style>',
  )
export function standalone(data, theme, fontUrl, pixelUrl = fontUrl) {
  return embed(poster(data, theme), [fontUrl, pixelUrl])
}
let fonts
export async function imageFromSVG(svg) {
  fonts ??= Promise.all(
    ['dm-sans', 'silkscreen'].map(async (name) => {
      const res = await fetch('/fonts/' + name + '.woff2')
      if (!res.ok) throw Error('Missing font')
      const blob = await res.blob()
      return new Promise((ok, fail) => {
        const file = new FileReader()
        file.onload = () => ok(file.result)
        file.onerror = fail
        file.readAsDataURL(blob)
      })
    }),
  )
  const body = embed(svg, await fonts)
  const url = URL.createObjectURL(new Blob([body], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    return img
  } finally {
    URL.revokeObjectURL(url)
  }
}
export async function render(data, theme, svg = poster(data, theme)) {
  const img = await imageFromSVG(svg)
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 1500
  canvas.getContext('2d').drawImage(img, 0, 0)
  return await new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject())),
  )
}
