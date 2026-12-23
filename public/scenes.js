import { slideCounter } from './timeline.js'
import { extraSlides } from './story-stats.js'
import { receipt, snapshot, cemetery } from './story-art.js'
import { strips, frameCount } from './sprites.js'
import { repository, qrRows } from './repository.js'
import {
  cast,
  recapYear,
  scopeScore,
  challenge,
  code,
  clock,
  fmt,
  compact,
  duration,
  percent,
  titles,
  question,
  pick,
  scores,
  scoreUnit,
} from './profile.js'
import { ink, cream } from './art.js'
export { caption } from './profile.js'
const count = (n, word) => fmt(n) + ' ' + word + (n === 1 ? '' : 's')
export function chapters(d) {
  const peak = d.hour
  const dark = peak != null && (peak < 5 || peak >= 22)
  const focused = d.mode !== 1
  const days = [d.days && count(d.days, 'day') + ' active', d.streak && d.streak + '-day streak']
    .filter(Boolean)
    .join(' · ')
  const win = d.mode === 0 && d.win
  const pushback = d.seconds != null
  const contest = d.mode === 2
  const metric = contest && pick(d)
  const score = contest && scores(d)[metric]
  const next =
    peak != null
      ? 'Guess my busiest hour.'
      : d.streak
        ? 'Guess my longest streak.'
        : 'How much back and forth is that?'
  const origin = contest
    ? [
        metric === 'S' ? 'My longest streak' : 'My score to beat',
        fmt(score),
        scoreUnit(metric, score),
        'Think you’ve got me? Slide nine has the code.',
      ]
    : [
        d.mode === 1
          ? '“Just one quick question…”'
          : d.projects
            ? 'I took on ' + count(d.projects, 'project')
            : 'It started with “what if…”',
        fmt(d.prompts),
        (d.prompts === 1 ? 'prompt' : 'prompts') + ' in ' + count(d.sessions, 'session'),
        win ||
          (d.prompts < 10
            ? 'Still in the “just asking a question” phase.'
            : d.mode === 1
              ? 'Narrator: it was never just one question.'
              : next),
      ]
  const rhythm = [
    'My busiest coding hour',
    peak == null ? 'N/A' : clock(peak),
    days || count(d.sessions, 'session'),
    peak == null
      ? 'My timestamps entered witness protection.'
      : dark
        ? peak < 5
          ? 'Counts as tomorrow if I never closed the laptop, right?'
          : 'I said goodnight. Then I spotted one more bug.'
        : peak < 9
          ? 'Some people check the news. I check the stack trace.'
          : peak < 12
            ? 'Fresh coffee, open tab, one suspicious warning.'
            : peak < 15
              ? 'Came in for a quick edit. Left after lunch.'
              : peak < 18
                ? 'Right as the coffee wears off, the ideas clock in.'
                : 'Dinner can wait. I just had a terrible genius idea.',
  ]
  if (peak == null && d.streak) {
    rhythm[0] = 'My longest streak'
    rhythm[1] = fmt(d.streak)
    rhythm[2] = scoreUnit('S', d.streak)
    rhythm[3] =
      d.streak === 1 ? 'All streaks start here.' : 'Kept showing up, one “quick tweak” at a time.'
  }
  const meetings = Math.floor(d.seconds / 1800)
  const battle =
    focused && d.bugsFixed
      ? [
          'I fixed',
          fmt(d.bugsFixed),
          d.bugsFixed === 1 ? 'confirmed bug' : 'confirmed bugs',
          d.bugsFixed === 1
            ? 'One less bug waiting to ambush a Friday.'
            : 'A moment of silence for the bugs that never shipped.',
        ]
      : [
          pushback ? 'I spent an estimated' : 'I pushed back',
          pushback ? duration(d.seconds) : fmt(d.corrections) + '×',
          pushback ? 'arguing with AI' : 'on AI answers',
          !d.corrections
            ? 'Zero corrections on record. Even my undo key is bored.'
            : meetings >= 2
              ? 'Enough for ' + fmt(meetings) + ' half-hour meetings. With a text box.'
              : percent(d.corrections, d.prompts) + ' of my prompts boiled down to “try that again.”',
        ]
  const partialTokens = d.measured > 0 && d.measured < d.tiny
  const average = d.measured ? Math.round(d.tokens / d.measured) : 0
  const edits =
    focused && d.features
      ? [
          'From “what if” to “try it”',
          fmt(d.features),
          scoreUnit('F', d.features),
          'Peak joy: texting someone “refresh the page.”',
        ]
      : [
          d.tokens == null ? 'My token bill' : 'My “quick fixes” cost',
          d.tokens == null ? 'N/A' : compact(d.tokens),
          (d.tokens === 1 ? 'token' : 'tokens') +
            ' on ' +
            fmt(d.tiny) +
            ' ' +
            scoreUnit('T', d.tiny) +
            (partialTokens ? '*' : ''),
          d.tokens == null
            ? 'No usage logs. My button pleads the Fifth.'
            : partialTokens
              ? '*Only ' + fmt(d.measured) + ' of ' + fmt(d.tiny) + ' edits had receipts.'
              : average && d.tiny > 1
                ? 'About ' + count(average, 'token') + ' per tweak. “Tiny” worked overtime.'
                : d.tiny
                  ? 'Somewhere, a button moved two pixels and felt seen.'
                  : 'For once, I left the button alone.',
        ]
  const trend = d.first100Corrections != null && d.last100Corrections != null && focused
  const delta = d.last100Corrections - d.first100Corrections
  const check = scopeScore(d)
  const boundaries = check
    ? [
        '“Please don’t change anything else.”',
        'I asked ' + fmt(d.pleas) + '×',
        'AI changed more ' + check.value,
        check.note,
      ]
    : trend
      ? [
          'Times I corrected my AI',
          d.first100Corrections + ' → ' + d.last100Corrections,
          'First 100 vs. latest 100 prompts',
          delta < 0
            ? Math.abs(delta) + ' fewer. Maybe I am getting better at prompting.'
            : delta === 0
              ? 'Exact tie. Consistency is still a skill.'
              : delta + ' more. My standards clearly went up.',
        ]
      : [
          'I asked AI to stop there',
          fmt(d.pleas) + '×',
          '“Don’t change anything else.”',
          d.exact
            ? d.exact === 1
              ? 'I added “please” once. Manners still matter.'
              : 'I even said “please” ' + count(d.exact, 'time') + '. Manners still matter.'
            : d.pleas
              ? 'A full legal disclaimer for a one-line fix.'
              : 'No scope reminders logged. Living dangerously.',
        ]
  const reveal = [
    contest ? 'My challenge code is below' : 'Built on vibes.',
    titles[d.persona],
    contest ? code(d) : '#VibeWrapped',
    contest ? challenge(d) + ' Reply with the matchup.' : question(d),
  ]
  const outro = [
    'Your turn.',
    'Scan to open GitHub',
    repository.slice('https://'.length),
    'Clone the repo. Open it in your coding agent and ask',
    '“Make my Vibe Wrapped.”',
  ]
  return [origin, rhythm, battle, edits, boundaries, ...extraSlides(d), reveal, outro]
}

const sprites = {
  trophy: [
    '..#########..',
    '###yyyyyyy###',
    '#y#ywwyyyo#y#',
    '#y#ywyyyyo#y#',
    '.##yyyyyyo##.',
    '..##yoyoo##..',
    '....##o##....',
    '.....#y#.....',
    '....##o##....',
    '...#yyyyy#...',
    '..#########..',
    '..#pwwwwwp#..',
    '..#########..',
  ],
  coin: [
    '....#####....',
    '..##yyyyy##..',
    '.#yywwyyyyo#.',
    '.#ywyooooyo#.',
    '#ywyoyyyoyoo#',
    '#yyyoyyyoyoo#',
    '#yyyoyyyoyoo#',
    '#yyyoyyyoyoo#',
    '#yyyoooooyoo#',
    '.#yyyyyyyoo#.',
    '.#oyyyyyooo#.',
    '..##ooooo##..',
    '....#####....',
  ],
  clock: [
    '....#####....',
    '..##bbbbb##..',
    '.#bbwwwwwbb#.',
    '.#bwww#wwwb#.',
    '#bwwww#wwwwb#',
    '#bwwww#wwwwb#',
    '#bwwww#wwwwb#',
    '#bwwwww##wwb#',
    '#bwwwwwwwwwb#',
    '.#bwwwwwwwb#.',
    '.#bbwwwwwbb#.',
    '..##bbbbb##..',
    '....#####....',
  ],
  heart: [
    '..###...###..',
    '.#rrr#.#rrr#.',
    '#rwwrr#rrrrr#',
    '#rwrrrrrrrrr#',
    '#rrrrrrrrrrp#',
    '#rrrrrrrrrrp#',
    '.#rrrrrrrrp#.',
    '..#rrrrrrp#..',
    '...#rrrrp#...',
    '....#rrp#....',
    '.....#p#.....',
    '......#......',
  ],
  bug: [
    '..#.......#..',
    '...#.....#...',
    '....#####....',
    '...#rrrrr#...',
    '.###########.',
    '#.#ww###ww#.#',
    '###ww###ww###',
    '..#########..',
    '###rrr#rrr###',
    '..#rrr#rrr#..',
    '###rrr#rrr###',
    '#..#######..#',
  ],
  lock: [
    '....#####....',
    '...#wwwww#...',
    '..#ww###ww#..',
    '..#w#...#w#..',
    '..#w#...#w#..',
    '.###########.',
    '#yyyyyyyyyyo#',
    '#ywwyy#yyyyo#',
    '#ywyy###yyyo#',
    '#yyyyy#yyyyo#',
    '#yyyyy#yyyyo#',
    '#ooooooooooo#',
    '.###########.',
  ],
  sword: [
    '..........###',
    '.........#ww#',
    '........#wwb#',
    '.......#wwb#.',
    '......#wwb#..',
    '.....#wwb#...',
    '.#..#wwb#....',
    '.#y#wwb#.....',
    '..#yyb#......',
    '...#yy#......',
    '..#p##y#.....',
    '.#p#..##.....',
    '#y#..........',
  ],
}
const palette = {
  '#': ink,
  w: cream,
  b: '#82b4ff',
  p: '#7444b8',
  o: '#ff953c',
  y: '#ffdc51',
  r: '#ff627b',
}
export async function prepare(d) {
  const slides = chapters(d)
  // Replace unknown metrics with recorded activity on public media.
  if (slides[1][1] === 'N/A')
    slides[1] = [
      'My average session',
      String(+(d.prompts / d.sessions).toFixed(1)),
      d.prompts === d.sessions ? 'prompt per session' : 'prompts per session',
      d.prompts === d.sessions
        ? 'One prompt per chat. I like a clean slate.'
        : 'Some of us like to talk it through.',
    ]
  if (slides[3][1] === 'N/A')
    slides[3] = [
      'I asked for',
      fmt(d.tiny),
      d.tiny === 1 ? 'tiny change' : 'tiny changes',
      d.tiny
        ? 'No usage data. The button has declined to comment.'
        : 'No tiny edits in sight. Even the pixels got a day off.',
    ]
  const accent = cast[d.persona][1]
  const colors = [
    accent,
    '#aaceff',
    '#ffa895',
    '#ffdc6f',
    '#ffbcdc',
    '#ffb373',
    '#8de6d1',
    '#baaaff',
    accent,
    '#c7acff',
  ].map((c) => [c, ink])
  const character = new Image()
  character.src = strips[d.persona]
  await Promise.all([
    character.decode(),
    document.fonts.load('900 64px Tight'),
    document.fonts.load('750 22px DM'),
    document.fonts.load('16px Pixel'),
  ])
  return { slides, colors, d, character }
}
const clamp = (n) => Math.max(0, Math.min(1, n))
const pop = (t) => {
  const u = 1 - clamp(t / 0.48)
  return 1 + 1.4 * u * u - 2.4 * u * u * u
}
export function draw(ctx, scene, index, t) {
  const { slides, colors, d, character } = scene
  const [lead, num, unit, comment] = slides[index]
  const [bg] = colors[index]
  const reveal = index === slides.length - 2
  const edge = index === 0 || reveal
  const wave = Math.sin(t * Math.PI * 2)
  const entry = index === 0 ? 1 : pop(t + 0.1)
  ctx.save()
  ctx.scale(ctx.canvas.width / 360, ctx.canvas.height / 640)
  ctx.beginPath()
  ctx.rect(0, 0, 360, 640)
  ctx.clip()
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 360, 640)
  ctx.imageSmoothingEnabled = false
  function box(x, y, w, h, c = ink) {
    ctx.fillStyle = c
    ctx.fillRect(x, y, w, h)
  }
  function panel(x, y, w, h, bg = cream) {
    box(x + 4, y + 5, w, h)
    box(x, y, w, h)
    box(x + 3, y + 3, w - 6, h - 6, bg)
  }
  function label(str, x, y, size, max = 317, font = 'DM', weight = 800, c = ink, align = 'center') {
    ctx.font = weight + ' ' + size + 'px ' + font + ', sans-serif'
    if ('letterSpacing' in ctx) ctx.letterSpacing = font === 'Pixel' ? '0px' : -size * 0.022 + 'px'
    ctx.textAlign = align
    ctx.textBaseline = 'middle'
    ctx.fillStyle = c
    ctx.fillText(str, x, y, max)
  }
  function paragraph(str, y) {
    let lines = ['']
    ctx.font = '750 18px DM'
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'
    for (const word of str.split(/\s+/)) {
      const prev = lines.at(-1)
      if (prev && ctx.measureText(prev + ' ' + word).width > 279 && lines.length < 3) lines.push(word)
      else lines[lines.length - 1] = (prev + ' ' + word).trim()
    }
    lines.forEach((s, i) => label(s, 180, y + (i - (lines.length - 1) / 2) * 21, 18, 281, 'DM', 750))
  }
  function sprite(key, x, y, s) {
    const rows = sprites[key]
    if (s <= 0) return
    rows.forEach((row, j) =>
      [...row].forEach((p, i) => {
        if (p !== '.')
          box(
            Math.floor(x + (i - 6.5) * s),
            Math.floor(y + (j - rows.length / 2) * s),
            Math.ceil(s),
            Math.ceil(s),
            palette[p],
          )
      }),
    )
  }
  function shine(x, y, k) {
    const a = Math.max(1, Math.round(k + Math.sin(t * 5 + x) * 1.25))
    box(x - a * 3, y - a, 7 * a, 3 * a)
    box(x - a, y - a * 3, a * 3, a * 7)
    box(x - 2 * a, y - a * 2, a * 5, a * 5)
    box(x - a * 2, y, 5 * a, a, cream)
    box(x, y - a * 2, a, 5 * a, cream)
  }
  ctx.globalAlpha = 0.11
  for (let i = 0; i < 640; i += 20) {
    box(0, i + (Math.floor(t * 10) % 20), 360, 1)
    box(i, 0, 1, 640)
  }
  ctx.globalAlpha = 1
  label('Vibe Wrapped', 22, 60, 16, 157, 'Pixel', 400, ink, 'left')
  if (index === slides.length - 1) {
    for (let i = 0; i < 3; i++) sprite('heart', 276 + 25 * i, 60 + Math.sin(t * 4 - i) * 2, 1.5)
    label(lead, 180, 113, 54, 313, 'Tight', 900)
    label(num, 180, 160, 16, 300, 'Pixel', 400)
    for (const [x, y, k] of [
      [53, 214, 4],
      [79, 303, 2],
      [288, 227, 2],
      [306, 288, 4],
    ])
      shine(x, y + wave * 2, k)

    // Keep the code stationary and leave four clear modules on every side.
    const cell = 4
    const side = qrRows.length * cell
    panel(180 - side / 2 - 19, 257 - side / 2 - 19, side + 38, side + 38, '#fff')
    qrRows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++)
        if (row[x] === '#') box(180 - side / 2 + x * cell, 257 - side / 2 + y * cell, cell, cell)
    })
    label(unit, 180, 363, 18, 314, 'DM', 850)
    box(24, 377, 312, 1.5)
    panel(20, 401, 316, 144)
    paragraph(comment, 443)
    label(slides[index][4], 178, 504, 22, 289, 'Tight', 870, '#6332d6')
  } else {
    label(recapYear(d), 338, 60, 14, 147, 'Pixel', 400, ink, 'right')
    const check = index === 4 && scopeScore(d)
    if (check) {
      ctx.save()
      ctx.translate(180, 139)
      ctx.scale(entry, entry)
      label('“Please don’t change', 0, -19, 33, 322, 'Tight', 900)
      label('anything else.”', 0, 18, 37, 313, 'Tight', 900, '#5923bf')
      ctx.restore()
      // Let the request land one beat before revealing the outcome.
      function counter(x, delay, icon, value, title, color) {
        const scale = pop(t - delay)
        if (scale <= 0) return
        ctx.save()
        ctx.translate(x, 322)
        ctx.scale(scale, scale)
        panel(-74, -112, 148, 224, color)
        sprite(icon, 0, -57 + wave * 3, 5)
        label(value, 0, 23, 55, 126, 'Tight', 900)
        label(title, 0, 79, 18, 130, 'DM', 850)
        ctx.restore()
      }
      counter(96, 0.12, 'lock', fmt(d.pleas) + '×', 'I asked', cream)
      counter(
        264,
        0.62,
        check.changed ? 'bug' : 'trophy',
        check.value,
        'AI changed more',
        check.changed ? '#ffdd6d' : '#8aebc8',
      )
      shine(179, 215, 3)
      shine(181, 425, 2)
    } else if (index >= 5 && !reveal) {
      const tools = { ctx, box, panel, label, sprite, shine, t, pop }
      if (index === 5) receipt(tools, slides[index], d.expensivePhrase)
      if (index === 6) snapshot(tools)
      if (index === 7) cemetery(tools, d.neverRevisited)
    } else if (!edge) {
      for (const [x, y, k] of [
        [42, 320, 3],
        [308, 385, 4],
        [273, 310, 2],
        [84, 419, 2],
      ])
        shine(x, y + wave * 2, k)
      const kind =
        index === 1
          ? 'clock'
          : index === 2
            ? d.bugsFixed && d.mode !== 1
              ? 'bug'
              : 'sword'
            : index === 3
              ? d.features && d.mode !== 1
                ? 'trophy'
                : 'coin'
              : 'lock'
      const size = pop(t - 0.07) * 10
      const trend = index === 4 && d.first100Corrections != null && d.mode !== 1
      if (trend) {
        const vmax = Math.max(1, d.first100Corrections, d.last100Corrections)
        for (const [i, n] of [d.first100Corrections, d.last100Corrections].entries()) {
          const x = 91 + i * 104,
            height = Math.round(((110 * n) / vmax) * pop(t - 0.1 * i))
          panel(x, 402 - height, 70, height + 6, i ? '#8457ed' : '#fff9e8')
          label(n + '%', x + 35, 386 - height, 19)
          label(i ? 'Latest' : 'First', x + 35, 435, 14, 85, 'Pixel', 400)
        }
      } else {
        sprite(kind, 180, 354 + wave * 6, size)
        if (index === 1 && d.hour != null && t > 0.35) {
          box(174, 327 + wave * 6, 41, 55, cream)
          const ang = ((d.hour % 12) * Math.PI) / 6 + Math.PI * 2 * (1 - clamp(t / 1.25)) ** 3
          for (let i = 0; i < 30; i += 3)
            box(
              177 + Math.round(Math.sin(ang) * i),
              351 + Math.round(wave * 6 - Math.cos(ang) * i),
              7,
              7,
            )
          box(177, 317 + wave * 6, 6, 40)
        }
      }
      if (index === 3)
        for (const [x, y] of [
          [64, 282],
          [299, 429],
        ])
          sprite('coin', x, y + Math.sin(t * 5 + x) * 6, 3)
      if (index === 2 || (index === 4 && !trend)) {
        ctx.save()
        ctx.translate(265, 307 + wave * 6)
        ctx.rotate(0.12)
        panel(-48, -15, 97, 30)
        label(index === 4 ? 'Git diff' : kind === 'bug' ? 'Fixed!' : 'Retry', 0, 0, 14, 85, 'Pixel', 400)
        ctx.restore()
      }
    } else {
      panel(21, 251, 314, 206, ink)
      const pose = Math.floor(t * 8) % frameCount
      ctx.drawImage(character, pose * 160, 0, 160, 104, 24, 254, 308, 200)
      for (let i = 0; i < 4; i++) shine([96, 279, 233, 45][i], 268 + [0, 31, 7, 54][i], 1)
      if (reveal) {
        for (let i = 0; i < 23; i++) {
          const y = (i * 91 + t * 70) % 660
          const x = (i % 2 ? 1 : 337) + ((i * 53) % 17)
          box(x, y, 6, 10, [cream, '#ff6c46', '#6948db', '#ffdb44'][i % 4])
        }
      }
    }
    if (!check) {
      ctx.save()
      ctx.translate(180, 167)
      ctx.scale(entry, entry)
      label(lead, 0, -64, 20, 315, 'DM', 800)
      const digits =
        /^[0-9,]+$/.test(num) && !edge && t < 0.7
          ? fmt(Math.round(Number(num.replaceAll(',', '')) * (1 - (1 - t / 0.7) ** 3)))
          : num
      label(digits, 0, -3, reveal ? 46 : num.length > 7 && index === 5 ? 60 : 76, 315, 'Tight', 900)
      label(unit, 0, 54, reveal ? 20 : 21, 320, reveal ? 'Pixel' : 'DM', reveal ? 400 : 820)
      ctx.restore()
    }
    const offset = index === 0 ? 0 : (1 - pop(t - (check ? 0.92 : 0.15))) * 32
    ctx.save()
    ctx.translate(0, offset)
    if (check) ctx.globalAlpha = clamp((t - 0.92) * 4)
    panel(20, 473, 316, 82)
    paragraph(comment, 515)
    ctx.restore()
  }
  label(
    d.handle ? '@' + d.handle : reveal ? 'YOUR TURN' : '#VibeWrapped',
    23,
    578,
    13,
    212,
    'Pixel',
    400,
    ink,
    'left',
  )
  label(slideCounter(index), 337, 578, 13, 80, 'Pixel', 400, ink, 'right')
  ctx.restore()
}
