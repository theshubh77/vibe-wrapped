// Draw the eight original 160 × 104 character portraits. Run with node scripts/art.mjs.
import { deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'
const W = 160,
  H = 104
const themes = [
  // sky, horizon, light, building, fur, shade, highlight, headset, headset shadow, eyes
  ['ff8bae', 'ffcd97', 'fff8d0', '9d4665', 'fff1e4', 'e4a9bc', 'ffffff', 'fc568f', 'a22b67', '302048'],
  ['1383aa', '80eac4', 'e7ffcb', '175578', 'a1eb7d', '52ae72', 'dcff91', 'ffb13b', 'c85a32', '142237'],
  ['3263bc', 'e4c9fa', 'fff5dd', '474093', 'e2deff', '8983d0', 'ffffff', 'f37d79', 'd64752', '56fff6'],
  ['382687', 'be7aff', 'ffe0aa', '463093', '302956', '1c1841', '554580', 'a374ff', '6535ce', 'ffdf60'],
  ['fb714b', 'ffd56b', 'fffcd4', 'b3405a', 'ff963f', 'df5336', 'ffd674', '48dbdc', '1776a5', '371c39'],
  ['286775', 'ffcf94', 'f9ffcd', '244862', 'ffe9b3', 'e7a572', 'fff6ca', '40d79c', '098872', '392136'],
  ['584789', 'ffacb8', 'ffe5da', '4f3874', 'bbb4d8', '6c678f', 'e7dbed', 'ffb158', 'e24e45', 'fff598'],
  ['264abb', '57cdf3', 'caffff', '253e97', 'ffcd54', 'e68536', 'ffe593', '6b7eff', '364bc8', '29203b'],
]
const ink = '15132e',
  cream = 'fff5d4',
  white = 'fffef2',
  blush = 'fd859e'
function mix(a, b, d) {
  return [0, 2, 4]
    .map((i) =>
      Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - d) + parseInt(b.slice(i, i + 2), 16) * d)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')
}
// The still used by PNG/SVG exports stays independent of the running animation.
const frameCount = 24
function sprite(id, frame = null) {
  const live = frame !== null
  const phase = (frame / frameCount) * 2 * Math.PI
  const wave = (offset = 0) => Math.sin(phase + offset)
  let offsetY = 0
  const [sky, horizon, light, city, fur, shade, hi, accent, deep, eyes] = themes[id]
  const pixels = Array(W * H)
  let seed = 23 + 31 * id
  const random = (n) => {
    seed = (seed * 16807) % 2147483647
    return Math.floor((seed * n) / 2147483647)
  }
  const put = (x, y, c) => {
    y += offsetY
    if (x >= 0 && x < W && y >= 0 && y < H) pixels[x + y * W] = c
  }
  function box(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, c)
  }
  function ellipse(x, y, a, b, c) {
    for (let i = -b; i <= b; i++) {
      const s = Math.round(a * Math.sqrt(1 - (i / b) ** 2))
      box(x - s, y + i, 1 + 2 * s, 1, c)
    }
  }
  function rounded(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j, r - (h - 1 - j))
      const dx = r - Math.round(Math.sqrt(r * r - d * d))
      box(x + dx, y + j, w - dx * 2, 1, c)
    }
  }
  function path(p, c, size = 1) {
    for (let i = 2; i < p.length; i += 2) {
      const x = p[i - 2],
        y = p[i - 1],
        dx = p[i] - x,
        dy = p[i + 1] - y,
        n = Math.max(1, Math.abs(dx), Math.abs(dy))
      for (let j = 0; j <= n; j++)
        box(x + Math.round((dx * j) / n), y + Math.round((dy * j) / n), size, size, c)
    }
  }
  function poly(p, c) {
    for (let y = 0; y < H; y++) {
      const xs = []
      for (let i = 0; i < p.length; i += 2) {
        const j = (i + 2) % p.length
        const a = p[i + 1],
          b = p[j + 1]
        if ((a <= y && b > y) || (a > y && b <= y))
          xs.push(Math.round(p[i] + ((p[j] - p[i]) * (y - a)) / (b - a)))
      }
      xs.sort((a, b) => a - b)
      for (let k = 0; k < xs.length; k += 2) box(xs[k], y, xs[k + 1] - xs[k] + 1, 1, c)
    }
  }
  function star(x, y, n, c) {
    box(x, y - n, 1, n * 2 + 1, c)
    box(x - n + 1, y, 2 * n - 1, 1, c)
    if (n >= 4) box(x - 1, y - 1, 3, 3, c)
  }
  const night = [2, 3, 6].includes(id)
  const skyAt = (y) => mix(sky, horizon, Math.min(1, Math.floor(y / 5) * 0.083))
  for (let y = 0; y < H; y++) box(0, y, W, 1, skyAt(y))
  for (let i = 0; i < 82; i++) put(random(W), random(54), light)
  // Moon or sun and banks of stepped clouds.
  const sunX = 22,
    sunY = 20
  for (let y = -12; y <= 12; y++)
    for (let x = -12; x <= 12; x++) {
      let d = Math.hypot(x, y)
      if (d < 11 && (!night || Math.hypot(x - 5, y + 4) > 10))
        put(sunX + x, sunY + y, d < 9 ? cream : light)
    }
  for (let i = 0; i < 10; i++) {
    const x = random(171) - 12,
      y = 24 + random(27)
    const a = mix(skyAt(y), light, 0.25)
    for (let j = 0; j < 6; j++) box(x + random(25), y - random(5), random(17) + 4, 4, a)
    box(x - 1, y, 37, 3, a)
    box(x + 3, y + 3, 23, 1, mix(a, light, 0.5))
  }
  for (const [x, y, r] of [
    [38, 9, 3],
    [8, 35, 3],
    [125, 18, 4],
    [146, 29, 3],
    [111, 7, 2],
    [19, 44, 2],
    [48, 39, 2],
    [142, 9, 2],
  ])
    star(x, y, live ? Math.max(1, Math.round(r + 1.6 * wave(x))) : r, cream)
  if (night && (!live || frame < 9)) {
    const x = live ? 154 - frame * 5 : 132
    const y = live ? 4 + frame * 2 : 12
    path([x + 17, y - 9, x, y], horizon)
    star(x, y, 2, white)
  }
  for (let i = 0; i < 3; i++) {
    let x = -4
    while (x < 160) {
      const wide = 5 + random(10),
        y = 40 + i * 12 + random(17)
      const c = i === 0 ? mix(city, horizon, 0.44) : i === 1 ? city : mix(city, ink, 0.64)
      box(x, y, wide, 91 - y, c)
      if (random(3) === 1) {
        box(x + 2, y - 4, wide - 4, 5, c)
        box(x + 3, y - 11, 1, 11, c)
        put(x + 3, y - 12, 'ff9ea9')
      }
      box(x + wide - 2, y, 2, 91 - y, mix(c, ink, 0.25))
      for (let yy = y + 2; yy < 84; yy += 4)
        for (let xx = x + 2; xx < x + wide - 2; xx += 3)
          if (random(3)) box(xx, yy, 1 + random(2), 2, random(4) === 1 ? light : mix(c, horizon, 0.55))
      x += wide + random(3)
    }
  }
  box(0, 79, 160, 8, ink)
  box(0, 80, 160, 2, deep)
  // Rooftop desk
  box(0, 87, W, 17, '392448')
  for (let y = 87; y < 103; y += 5) {
    box(0, y, W, 4, mix('93516c', accent, 0.25))
    for (let i = 0; i < 12; i++)
      box(random(W), y + random(4), random(15) + 2, 1, random(2) ? '7a496a' : 'c27b84')
  }
  // Hoodie
  ellipse(74, 80, 34, 14, ink)
  ellipse(74, 80, 31, 12, deep)
  ellipse(76, 80, 30, 10, accent)
  ellipse(76, 67, 26, 15, ink)
  ellipse(76, 68, 23, 13, deep)
  box(66, 79, 2, 10, cream)
  box(81, 79, 2, 10, cream)
  // The head nods twice per phrase. Keep the desk and torso rooted.
  if (live) offsetY = Math.round(1 + Math.sin(phase * 2))
  // headphone arch
  rounded(39, 8, 72, 56, 26, ink)
  rounded(41, 10, 68, 52, 24, accent)
  rounded(44, 12, 62, 47, 22, cream)
  rounded(44, 14, 62, 46, 21, deep)
  rounded(45, 17, 60, 41, 21, ink)
  const cat = [3, 4].includes(id)
  for (const side of [0, 1]) {
    const mirror = (p) => p.map((v, i) => (side && i % 2 === 0 ? 151 - v : v))
    if (cat) {
      poly(mirror([46, 43, 45, 9, 48, 5, 52, 5, 72, 24, 71, 43]), ink)
      poly(mirror([49, 42, 48, 10, 51, 8, 69, 25, 69, 42]), hi)
      poly(mirror([50, 40, 49, 12, 67, 26, 67, 40]), fur)
      poly(mirror([52, 35, 51, 14, 63, 26]), shade)
      poly(mirror([53, 33, 52, 17, 61, 26]), blush)
    } else if (id !== 2 && id !== 7) {
      const cx = side ? 95 : 56
      const r = id === 0 ? 18 : 13
      ellipse(cx, 23, 13, r, ink)
      ellipse(cx, 23, 10, r - 3, hi)
      ellipse(cx, 24, 9, r - 4, fur)
      if (id === 1) {
        ellipse(cx, 23, 7, 8, ink)
        box(cx - 3, 18, 4, 4, cream)
      } else ellipse(cx, 23, 6, r - 7, id === 6 ? shade : blush)
    }
  }
  if (id === 7) {
    path([74, 23, 69, 10, 74, 10, 78, 18, 82, 12, 86, 12, 82, 23], ink, 4)
    path([75, 23, 71, 12, 74, 12, 79, 20, 84, 14, 81, 22], fur, 2)
  }
  if (id === 2) {
    box(74, 8, 4, 17, ink)
    ellipse(76, 7, 5, 5, ink)
    ellipse(76, 6, 3, 3, live && frame % 8 < 2 ? light : accent)
  }
  const robot = id === 2
  rounded(43, 19, 66, 54, robot ? 12 : 23, ink)
  rounded(46, 22, 60, 48, robot ? 9 : 20, hi)
  rounded(46, 24, 60, 46, robot ? 8 : 20, shade)
  rounded(49, 24, 57, 42, robot ? 8 : 19, fur)
  if (cat) {
    poly([48, 40, 50, 24, 64, 24, 71, 34], fur)
    poly([103, 40, 101, 24, 88, 24, 81, 34], fur)
  }
  if (id === 1) box(47, 24, 58, 10, fur)
  if (id === 4 || id === 5) {
    for (let i = -1; i <= 1; i++) rounded(76 + i * 7, 23, 4, i ? 7 : 11, 2, shade)
    ellipse(77, 57, 22, 10, cream)
  }
  if (id === 6 || robot) rounded(51, 33, 52, 27, 10, ink)
  if (id === 1) ellipse(77, 58, 23, 9, hi)
  // chunky stereo headphones
  for (const [cx, side] of [
    [45, -1],
    [107, 1],
  ]) {
    rounded(cx - 9, 35, 18, 30, 7, ink)
    rounded(cx - 7, 37, 14, 25, 6, deep)
    rounded(cx - 7, 37, 14, 21, 6, accent)
    rounded(cx - 5, 39, 9, 18, 4, hi)
    rounded(cx - 5, 41, 10, 17, 4, deep)
    box(cx - 2, 45, 4, 9, accent)
    box(cx - 1, 46, 2, live ? 4 + Math.round(2 * Math.sin(phase * 6)) : 5, white)
  }
  // eyes and cheeks
  for (const [cx, s] of [
    [66, -1],
    [90, 1],
  ]) {
    if (id === 5) ellipse(cx, 48, 9, 10, '775048')
    if (frame === 10 || (frame === 21 && id === 2)) {
      path([cx - 4, 48, cx, 49, cx + 4, 48], robot || id === 6 ? eyes : ink, 2)
    } else if ([3, 6, 2].includes(id)) {
      rounded(cx - 5, 40, 11, 16, 3, ink)
      rounded(cx - 4, 41, 9, 13, 2, eyes)
      if (!robot) {
        box(cx - 1, 42, 4, 10, ink)
        box(cx - 2, 41, 6, 4, ink)
      }
      box(cx - 3, 42, 3, 3, white)
      box(cx + 2, 50, 2, 2, white)
    } else if (id === 1 && (!live || frame < 12 || frame >= 19))
      path([cx - 4, 45, cx, 48, cx + 4, 45], ink, 2)
    else {
      rounded(cx - 4, 40, 9, 14, 4, ink)
      box(cx - 2, 42, 3, 4, white)
      box(cx + 1, 50, 2, 2, hi)
    }
    box(cx - 3 + s * 4, 56, 6, 2, blush)
    if (id === 3 || id === 4) {
      path([cx - 4, 36, cx + 1, 35, cx + 4, 36], shade, 2)
    }
  }
  if (id === 7) {
    rounded(66, 50, 24, 12, 5, ink)
    rounded(68, 52, 20, 8, 4, 'fa7841')
    box(68, 55, 20, 1, ink)
  } else if (id === 1 || robot) {
    path([72, 51, 75, 54, 80, 54, 83, 51], robot ? eyes : ink, 2)
  } else {
    box(76, 53, 4, 2, id === 3 ? blush : ink)
    path([77, 55, 77, 57, 74, 60, 71, 58], ink, 2)
    path([77, 57, 80, 60, 83, 58], ink, 2)
  }
  if (id === 6) path([53, 33, 59, 29, 65, 29, 73, 34, 82, 34, 90, 29, 98, 29, 102, 33], shade, 2)
  offsetY = 0
  // Desk plant
  for (const [x, y] of [
    [133, 60],
    [140, 55],
    [153, 57],
    [156, 67],
    [132, 69],
  ]) {
    path([144, 79, x, y], ink, 3)
    ellipse(x, y, 4, 7, ink)
    ellipse(x, y - 1, 3, 5, '32bf98')
    box(x, y - 4, 1, 5, 'acf3ad')
  }
  rounded(134, 75, 22, 18, 3, ink)
  box(137, 77, 16, 14, 'd16b60')
  box(136, 77, 18, 3, 'ffb37c')
  box(139, 81, 4, 9, 'ff996c')
  // Mug, heart and steam
  ellipse(24, 95, 14, 2, '392448')
  rounded(7, 79, 12, 12, 4, ink)
  rounded(9, 81, 8, 8, 3, cream)
  box(11, 83, 6, 4, ink)
  rounded(14, 76, 21, 20, 4, ink)
  rounded(16, 78, 17, 16, 3, 'dbb2be')
  rounded(18, 78, 15, 14, 2, cream)
  box(17, 78, 15, 2, '673737')
  function heart(x, y, c) {
    box(x - 3, y, 2, 1, c)
    box(x + 1, y, 2, 1, c)
    box(x - 3, y + 1, 7, 2, c)
    box(x - 2, y + 3, 5, 1, c)
    box(x - 1, y + 4, 3, 1, c)
    put(x, y + 5, c)
  }
  heart(25, 83, 'f35675')
  if (live) {
    for (let i = 0; i < 2; i++) {
      const height = (frame + 6 * i) % 12
      for (let j = 0; j < 8; j++) {
        const x = Math.round(22 + i * 6 + 1.7 * Math.sin((j + height) * 0.7 + phase * 3))
        const y = 75 - height - j
        if (y < 75)
          box(x, y, i ? 1 : 2, 1, mix(pixels[y * W + x], cream, Math.min(1, (12 - height) * 0.16)))
      }
    }
  } else {
    path([22, 72, 20, 69, 23, 65, 22, 62], cream, 2)
    path([28, 73, 29, 71, 27, 68], cream)
  }
  // keyboard, paws and open laptop
  rounded(49, 88, 79, 11, 3, ink)
  box(52, 90, 73, 6, 'c2adfa')
  box(53, 94, 72, 2, '7668af')
  for (let i = 0; i < 8; i++) box(56 + i * 4, 90, 3, 2, shade)
  if (live) offsetY = [0, -1, 1, -1, 0, 1, -2, 1, 0, 0, -1, 1][frame % 12]
  rounded(42, 77, 21, 15, 6, ink)
  rounded(44, 79, 17, 11, 5, accent)
  box(46, 82, 2, 4, hi)
  if (live) offsetY *= 2
  rounded(52, 81, 20, 13, 6, ink)
  rounded(54, 83, 16, 9, 4, fur)
  box(57, 84, 8, 2, hi)
  for (let x of [60, 65]) box(x, 89, 1, 3, shade)
  offsetY = 0
  poly([76, 97, 85, 64, 88, 62, 136, 62, 139, 65, 130, 97], ink)
  poly([79, 94, 87, 65, 136, 65, 128, 94], 'dedaff')
  poly([80, 94, 88, 67, 135, 67, 127, 94], '8f86cf')
  poly([80, 94, 88, 67, 127, 67, 92, 94], 'aba5e8')
  path([130, 69, 124, 91], '756bb6', 2)
  heart(107, 78, ink)
  heart(107, 77, live && frame % 12 < 3 ? 'ffadcb' : cream)
  star(120, 54, live ? 3 + Math.round(2 * wave()) : 4, cream)
  star(33, 56, live ? 3 - Math.round(2 * wave()) : 3, light)
  return pixels
}
function int(n) {
  const b = Buffer.alloc(4)
  b.writeUInt32BE(n >>> 0)
  return b
}
function chunk(name, buf) {
  const data = Buffer.concat([Buffer.from(name), buf])
  let crc = -1
  for (const v of data) {
    crc ^= v
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
  }
  return Buffer.concat([int(buf.length), data, int(~crc)])
}
function png(pix, width = W) {
  const raw = Buffer.alloc(H * (1 + width * 3))
  pix.forEach((c, i) => raw.writeUIntBE(parseInt(c, 16), i * 3 + Math.floor(i / width) + 1, 3))
  return (
    'data:image/png;base64,' +
    Buffer.concat([
      Buffer.from('89504e470d0a1a0a', 'hex'),
      chunk('IHDR', Buffer.concat([int(width), int(H), Buffer.from([8, 2, 0, 0, 0])])),
      chunk('IDAT', deflateSync(raw, { level: 9 })),
      chunk('IEND', Buffer.alloc(0)),
    ]).toString('base64')
  )
}
const portraits = themes.map((_, id) => png(sprite(id)))
writeFileSync(
  new URL('../public/pixels.js', import.meta.url),
  '// Generated by scripts/art.mjs\nexport const portraits = ' + JSON.stringify(portraits) + '\n',
)
// Arrange frames horizontally so neighboring scanlines share the same background.
const strips = themes.map((_, id) => {
  const poses = Array.from({ length: frameCount }, (_, f) => sprite(id, f))
  const pix = []
  for (let y = 0; y < H; y++) for (const pose of poses) pix.push(...pose.slice(y * W, (y + 1) * W))
  return png(pix, W * frameCount)
})
writeFileSync(
  new URL('../public/sprites.js', import.meta.url),
  '// Generated by scripts/art.mjs\nexport const frameCount = ' +
    frameCount +
    '\nexport const strips = ' +
    JSON.stringify(strips) +
    '\n',
)
