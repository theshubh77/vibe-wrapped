import { repository } from './repository.js'

export const cast = [
  // Title, accent, public line, matching rule, insight
  [
    'The Pixel Pusher',
    '#ffafd0',
    'I can hear a pixel out of place.',
    'At least 16% of your prompts asked for small edits.',
    'You notice the two pixels everyone else has made peace with.',
  ],
  [
    'The Builder',
    '#82e4bd',
    'I turn “someone should” into a localhost link.',
    'You get The Builder when no other card’s rule fits.',
    'Your favorite stage of an idea is already having a URL.',
  ],
  [
    'The Debugger',
    '#a4caff',
    'I’m the reason it works outside the demo.',
    'At least one in five prompts corrected an AI answer.',
    'Your AI says “fixed.” You test the one button it forgot existed.',
  ],
  [
    'The Night Owl',
    '#bb9bff',
    '“One last fix” is my bedtime story.',
    'With at least ten prompts, your busiest hour is between 10 PM and 4 AM.',
    'The group chat goes quiet. Your terminal starts talking.',
  ],
  [
    'The Explorer',
    '#ffa97d',
    'My side projects have side projects.',
    'You worked on at least ten projects.',
    'Other people keep a notes app. You keep a graveyard of great folders.',
  ],
  [
    'The Regular',
    '#87e4d7',
    'My most reliable dependency is me.',
    'You coded with AI at least 14 days in a row.',
    'You showed up on the unglamorous Tuesdays too. Respect.',
  ],
  [
    'The Gatekeeper',
    '#ffbd68',
    'I can spot a refactor in a typo fix.',
    'At least one in ten prompts asked AI to leave other code alone.',
    'You know how fast “fix the comma” turns into “rewrite the backend.”',
  ],
  [
    'The Early Bird',
    '#9fcbff',
    'First coffee. Second commit.',
    'With at least ten prompts, your busiest hour is between 5 AM and 8 AM.',
    'Most people hit snooze. You hit Enter.',
  ],
]
export const titles = cast.map((c) => c[0])
export const order = [3, 0, 1, 4, 2, 7, 6, 5]
export const fmt = (n) => n.toLocaleString('en')
export const compact = (n) =>
  new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n)
export const clock = (h) => (h == null ? '-' : (h % 12 || 12) + (h >= 12 ? ' PM' : ' AM'))
export function duration(seconds) {
  if (seconds == null) return 'N/A'
  const m = Math.round(seconds / 60)
  return m >= 60 ? Math.floor(m / 60) + 'h ' + (m % 60) + 'm' : m === 0 && seconds > 0 ? '<1m' : m + 'm'
}
export const percent = (a, n) =>
  a === 0 ? '0%' : a / n < 0.01 ? '<1%' : Math.round((a / n) * 100) + '%'
export function persona(d) {
  const { prompts: n, tiny, corrections, pleas, hour, streak, projects } = d
  if (tiny >= 0.16 * n) return 0
  if (corrections >= 0.2 * n) return 2
  if (pleas >= 0.1 * n) return 6
  if (hour != null && n >= 10) {
    if (hour >= 22 || hour <= 4) return 3
    if (hour <= 8) return 7
  }
  if (streak >= 14) return 5
  if (projects >= 10) return 4
  return 1
}
export function why(d) {
  return (
    [
      percent(d.tiny, d.prompts) + ' of your prompts were small edits.',
      plural(d.prompts, 'prompt') + ' across ' + plural(d.sessions, 'session') + '.',
      percent(d.corrections, d.prompts) + ' of your prompts challenged the answer.',
      clock(d.hour) + ' was your busiest hour.',
      'You worked in ' + d.projects + ' projects.',
      'Your longest streak ran for ' + d.streak + ' days.',
      percent(d.pleas, d.prompts) + ' of your prompts asked AI to stick to the task.',
      clock(d.hour) + ' was your busiest hour.',
    ][d.persona] +
    ' ' +
    cast[d.persona][4]
  )
}
export const modes = ['Highlights', 'Roast', 'Challenge']
export const metrics = {
  S: ['Best streak', 'days in a row'],
  B: ['Bugs fixed', 'bugs fixed'],
  P: ['Projects', 'projects'],
  A: ['Active days', 'active days'],
  F: ['Features', 'features finished'],
  T: ['Tiny fixes', 'tiny fixes'],
  C: ['Corrections', 'corrections'],
  N: ['Sessions', 'sessions'],
  M: ['Prompts', 'prompts'],
}
export function scores(d) {
  const all = {
    S: d.streak,
    B: d.bugsFixed,
    P: d.projects,
    A: d.days,
    F: d.features,
    T: d.tiny,
    C: d.corrections,
    N: d.sessions,
    M: d.prompts,
  }
  return Object.fromEntries(Object.entries(all).filter(([, n]) => n > 0 && Number.isSafeInteger(n)))
}
export function pick(d) {
  const available = scores(d)
  return Object.hasOwn(available, d.metric) ? d.metric : Object.keys(available)[0]
}
export function code(d) {
  const m = pick(d)
  return (
    'VW-' +
    (d.persona + 1) +
    m +
    '-' +
    scores(d)[m] +
    (d.year === 'All time' ? '' : '-' + d.year) +
    (d.partial ? '-P' : '') +
    (d.demo ? '-D' : '')
  )
}
export function readCode(str) {
  const match = /^VW-([1-8])([SBPAFTCNM])-([1-9]\d{0,15})(?:-(20\d\d))?(-P)?(-D)?$/.exec(
    str.trim().toUpperCase(),
  )
  if (!match || !Number.isSafeInteger(+match[3]))
    throw Error('Enter the code from a challenge card, such as VW-4S-38.')
  return {
    persona: +match[1] - 1,
    metric: match[2],
    value: +match[3],
    year: match[4] ? +match[4] : 'All time',
    partial: !!match[5],
    demo: !!match[6],
  }
}
export function compare(d, str) {
  const other = readCode(str)
  const m = other.metric
  const left = {
    S: d.streak,
    B: d.bugsFixed,
    P: d.projects,
    A: d.days,
    F: d.features,
    T: d.tiny,
    C: d.corrections,
    N: d.sessions,
    M: d.prompts,
  }[m]
  if (Boolean(d.demo) !== other.demo)
    throw Error('Compare demo cards with other demos, or use a personal code with your real recap.')
  if (left == null)
    throw Error(
      'Your history has no data for ' + metrics[m][0].toLowerCase() + '. Try another challenge.',
    )
  if (other.year !== d.year)
    throw Error('This challenge covers ' + other.year + '. Match the time period to compare.')
  return {
    other,
    opponentCode: str.trim().toUpperCase(),
    left,
    label: metrics[m][0],
    difference: Math.abs(left - other.value),
  }
}
const currentYear = new Date().getFullYear()
export const recapYear = (d) => String(d.year === 'All time' ? currentYear : d.year)
// Synthetic examples for the gallery and demo only.
const storyExamples = [
  ['polish', 82, 1318000, 324, 18, 9],
  ['build', 16, 856042, 37, 4, 0],
  ['fix', 139, 1824200, 419, 11, 3],
  ['polish', 73, 1284392, 486, 14, 9],
  ['build', 52, 1752380, 123, 29, 20],
  ['continue', 84, 533170, 64, 6, 1],
  ['undo', 47, 363100, 215, 5, 2],
  ['speed', 37, 231816, 42, 8, 4],
].map(
  ([
    expensivePhrase,
    expensivePhraseCount,
    expensivePhraseTokens,
    screenshots,
    projectsStarted,
    neverRevisited,
  ]) => ({
    expensivePhrase,
    expensivePhraseCount,
    expensivePhraseTokens,
    screenshots,
    projectsStarted,
    neverRevisited,
  }),
)
export const sampleData = [
  [1847, 254, 342, 296, 128, 49, 38, 153, 15, 24, 78, 13, 31],
  [964, 163, 73, 143, 42, 13, 9, 107, 16, 5, 31, 6, 6],
  [2919, 472, 196, 651, 216, 92, 51, 231, 14, 18, 122, 20, 48],
  [2468, 384, 162, 301, 84, 27, 38, 196, 1, 17, 86, 24, 23],
  [1311, 216, 116, 151, 37, 9, 12, 141, 12, 34, 71, 33, 12],
  [1829, 354, 145, 185, 55, 34, 93, 204, 17, 9, 99, 18, 9],
  [1420, 281, 82, 170, 212, 91, 17, 134, 18, 7, 46, 14, 69],
  [1205, 185, 97, 222, 64, 24, 23, 118, 6, 12, 52, 9, 0],
].map(
  (
    [
      prompts,
      sessions,
      tiny,
      corrections,
      pleas,
      exact,
      streak,
      days,
      hour,
      projects,
      bugsFixed,
      features,
      changedAnyway,
    ],
    i,
  ) => ({
    ...storyExamples[i],
    year: currentYear,
    persona: i,
    prompts,
    sessions,
    tiny,
    corrections,
    pleas,
    exact,
    pleasChecked: pleas,
    changedAnyway,
    streak,
    days,
    hour,
    projects,
    bugsFixed,
    features,
    measured: tiny,
    tokens: tiny * 7023,
    seconds: corrections * 261,
    mode: 0,
    first100Corrections: 24 + i,
    last100Corrections: 8 + i,
  }),
)
// Separate the joke on a card from the line someone would actually reply to.
const roasts = [
  'The button is centered. I am not.',
  'My MVP has a director’s cut.',
  'I got a second opinion. From the same AI.',
  'I moved sleep to the backlog.',
  'I buy domains faster than groceries.',
  'Streak safe. Social life pending.',
  'My one-line fix now has terms of service.',
  'I open the terminal before both eyes.',
]
export function roast(d) {
  if (d.prompts < 10 && d.persona === 1) return 'Still in the “just asking” phase.'
  return roasts[d.persona]
}
const units = {
  B: 'bug fixed',
  P: 'project',
  A: 'active day',
  F: 'feature finished',
  T: 'tiny fix',
  C: 'correction',
  N: 'session',
  M: 'prompt',
}
export function scoreUnit(key, n) {
  if (key === 'S' && n === 1) return 'day'
  return n === 1 ? units[key] : metrics[key][1]
}
export function challenge(d) {
  const key = pick(d)
  const value = scores(d)[key]
  const n = fmt(value)
  const score = n + ' ' + scoreUnit(key, value)
  return {
    S: 'Can you beat my ' + n + '-day streak?',
    B: score + '. Who caught more?',
    P: score + '. How big is your pile?',
    A: score + '. Who showed up more?',
    F: score + '. Your move.',
    T: score + '. Who fussed more?',
    C: score + '. Who said “no” more?',
    N: score + '. How often do you go back?',
    M: score + '. Who talks more?',
  }[key]
}
// A reminder can cover multiple files, but only counts once. For incomplete
// evidence, keep the actual denominator attached to the number.
export function scopeScore(d) {
  const { pleas, pleasChecked: checked, changedAnyway: changed } = d
  if (!checked || changed == null) return null
  const complete = checked === pleas
  const ratio = fmt(changed) + '/' + fmt(checked)
  const note = !complete
    ? 'I could check ' +
      fmt(checked) +
      ' of ' +
      fmt(pleas) +
      ' requests. AI changed more on ' +
      fmt(changed) +
      '.'
    : !changed
      ? 'It actually listened. I’m framing this.'
      : changed === pleas
        ? 'Every. Single. Time. Apparently “else” was a feature request.'
        : percent(changed, checked) + ' of the time, “nothing else” came with extras.'
  const line =
    '“Don’t change anything else.” ' +
    fmt(pleas) +
    '×. ' +
    (complete
      ? changed
        ? 'AI changed more ' + fmt(changed) + '× anyway.'
        : 'It actually listened every time.'
      : 'Extra edits on ' + ratio + ' checked requests.')
  return { changed, checked, complete, note, line, value: complete ? fmt(changed) + '×' : ratio }
}

export function cardInfo(d) {
  const mode = d.mode || 0,
    all = scores(d)
  const check = scopeScore(d)
  const limit = mode === 1 && check && d.seconds > 0 && d.tokens > 0 ? 4 : 3
  const tiles = []
  const add = (value, label, icon) => {
    if (value != null && tiles.length < limit && !tiles.some((t) => t.label === label))
      tiles.push({ value: String(value), label, icon })
  }
  function reminders() {
    add(compact(d.pleas) + '×', '“Nothing else”', 'N')
    if (check) add(check.value, 'AI changed more', 'X')
  }
  const metric = (k) => {
    if (all[k]) add(compact(all[k]) + (k === 'S' ? 'd' : ''), metrics[k][0], k)
  }
  if (mode === 1) {
    if (d.seconds != null && d.seconds > 0) add('~' + duration(d.seconds), 'AI debates', 'C')
    if (d.tokens != null && d.tokens > 0)
      add(compact(d.tokens), d.measured < d.tiny ? 'Known tokens' : 'Tiny fix tokens', 'T')
    if (d.pleas) reminders()
    ;['C', 'T', 'M'].forEach(metric)
  } else {
    if (mode === 2) metric(pick(d))
    if (d.persona === 0) metric('T')
    if (d.persona === 2) metric('C')
    if (d.persona === 6) reminders()
    if (d.persona === 4) metric('P')
    if (d.persona === 5) metric('S')
    if ([3, 7].includes(d.persona) && d.hour != null) add(clock(d.hour), 'Peak hour', 'H')
    ;['S', 'B', 'F', 'P', 'A'].forEach(metric)
  }
  ;['M', 'N', 'A', 'S'].forEach(metric)
  add(compact(d.tiny), 'Tiny fixes', 'T')
  return {
    tiles,
    headline: mode === 2 ? challenge(d) : mode === 1 ? roast(d) : d.win || cast[d.persona][2],
  }
}
export function scope(d) {
  return (d.demo ? 'Demo · ' : '') + (d.partial ? 'Partial · ' : '') + d.year
}
const plural = (n, word) => fmt(n) + ' ' + word + (n === 1 ? '' : 's')
export const invitation = [
  'What’s the smallest detail you’ve spent an hour fixing?',
  'What did you build that you still use every day?',
  'What’s the weirdest thing that fixed a bug for you?',
  'What time does “one last fix” actually end for you?',
  'Which abandoned folder on your laptop deserves a comeback?',
  'What keeps you coming back on day two?',
  'What do you say to stop a one-line fix becoming a rewrite?',
  'What comes first for you, coffee or code?',
]
const roastInvites = [
  'Which takes longer, building the button or lining it up?',
  'What did you sneak into your “minimum” viable product?',
  'What’s your polite version of “try again”?',
  'What’s the latest you’ve stayed up for a “quick fix”?',
  'How many half-finished repos think you’re coming back?',
  'What’s your longest streak?',
  'What got rewritten the last time you asked for a typo fix?',
  'How early is too early to trust a force push?',
]
export function question(d) {
  if (d.mode === 1) return roastInvites[d.persona]
  return d.win ? 'What did you build that made someone’s day?' : invitation[d.persona]
}

function highlights(d) {
  const wins = []
  if (d.features) wins.push('finished ' + plural(d.features, 'feature'))
  if (d.bugsFixed) wins.push('fixed ' + plural(d.bugsFixed, 'bug'))
  const outcome = wins.length ? 'I ' + wins.join(' and ') + '.' : ''
  const signature = [
    fmt(d.tiny) + ' ' + scoreUnit('T', d.tiny) + '. Every pixel counts.',
    outcome,
    percent(d.corrections, d.prompts) + ' of my prompts were corrections.',
    'My busiest coding hour was ' + clock(d.hour) + '.',
    plural(d.projects ?? 0, 'project') + ' and counting.',
    fmt(d.streak ?? 0) + ' days in a row.',
    scopeScore(d)?.line ?? 'I asked AI to leave the rest alone ' + fmt(d.pleas) + '×.',
    'My busiest coding hour was ' + clock(d.hour) + '.',
  ][d.persona]
  const lines = [signature, outcome]
  if (d.streak > 1) lines.push(fmt(d.streak) + ' days in a row.')
  if (d.projects && d.persona !== 4) lines.push('I worked on ' + plural(d.projects, 'project') + '.')
  lines.push(plural(d.prompts, 'prompt') + ' across ' + plural(d.sessions, 'session') + '.')
  return [...new Set(lines.filter(Boolean))].slice(0, 2)
}
function roastStats(d) {
  const lines = []
  if (d.seconds)
    lines.push(
      d.seconds < 60
        ? 'Under a minute arguing with AI.'
        : 'About ' + duration(d.seconds) + ' arguing with AI.',
    )
  if (d.tokens) {
    const measured = d.measured ?? d.tiny
    const fixes =
      measured < d.tiny
        ? fmt(measured) +
          (measured === 1 ? ' measured fix out of ' : ' measured fixes out of ') +
          fmt(d.tiny)
        : fmt(d.tiny) + (d.tiny === 1 ? ' tiny fix' : ' tiny fixes')
    lines.push(compact(d.tokens) + (d.tokens === 1 ? ' token' : ' tokens') + ' on ' + fixes + '.')
  }
  const check = scopeScore(d)
  if (check) lines.unshift(check.line)
  else if (d.pleas) lines.push('I asked AI to leave the rest alone ' + fmt(d.pleas) + '×.')
  if (!lines.length) lines.push(plural(d.prompts, 'prompt') + ' later, here we are.')
  return lines
}
export function caption(d, demo = false, short = false) {
  if (demo && !d.demo) d = { ...d, demo: true }
  const note = (d.demo ? 'Demo · ' : '') + (d.partial ? 'Partial recap · ' : '')
  const byline = (d.handle ? '@' + d.handle + ' · ' : '') + titles[d.persona] + ' · ' + d.year
  const body = [note + cardInfo(d).headline]
  if (d.mode === 2) {
    body.push('', 'Compare cards → ' + code(d))
    if (!short) body.push('Paste my code into Vibe Wrapped and reply with our matchup.')
  } else {
    const lines = d.mode === 1 ? roastStats(d) : highlights(d)
    if (!short && d.mode !== 1 && d.first100Corrections != null)
      lines.push(
        'First 100 prompts vs. latest 100: ' +
          d.first100Corrections +
          ' → ' +
          d.last100Corrections +
          ' corrections.',
      )
    body.push('', ...(short ? lines.slice(0, 1) : lines), '', question(d))
  }
  const footer = ['', byline + ' · #VibeWrapped', 'Make yours → ' + repository]
  // Keep the invitation, code and coverage flags intact even with a long custom win.
  if (short && [...body, ...footer].join('\n').length > 280 && d.mode !== 2) body.splice(1, 2)
  return [...body, ...footer].join('\n')
}
