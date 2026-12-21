import { repository } from './repository.js'

export const cast = [
  // Title, accent, public line, matching rule, insight
  [
    'The Pixel Pusher',
    '#ffafd0',
    'The button is centered. I am not.',
    'Small edits make up at least 16% of prompts.',
    'You spot details most people scroll past.',
  ],
  [
    'The Builder',
    '#82e4bd',
    'My favorite prototype is the one that works.',
    'No single habit outweighs the others in this recap.',
    'You move between experiments, fixes and finishing touches.',
  ],
  [
    'The Debugger',
    '#a4caff',
    'I put the “why” in “why is this still broken?”',
    'At least one in five prompts pushed back.',
    'You keep the AI honest. The first answer is just the opening bid.',
  ],
  [
    'The Night Owl',
    '#bb9bff',
    'I turn midnight coffee into code.',
    'Your busiest hour falls between 10 PM and 4 AM.',
    'You pick up the keyboard when the group chat goes quiet.',
  ],
  [
    'The Explorer',
    '#ffa97d',
    'My side projects have side projects.',
    'You worked across at least ten projects.',
    'You try ideas across different projects. Picking one is the hard part.',
  ],
  [
    'The Regular',
    '#87e4d7',
    'Every day is a good day to ship a small fix.',
    'You came back at least 14 days in a row.',
    'Even on the quiet days, you showed up.',
  ],
  [
    'The Gatekeeper',
    '#ffbd68',
    'One-line change. I said ONE line.',
    'At least one in ten prompts set a boundary.',
    'You know the difference between a tiny fix and a surprise rewrite.',
  ],
  [
    'The Early Bird',
    '#9fcbff',
    'First coffee. Second commit.',
    'Your busiest hour falls between 5 AM and 8 AM.',
    'You get to the editor before most alarms go off.',
  ],
]
export const titles = cast.map((c) => c[0])
export const order = [3, 0, 1, 4, 2, 7, 6, 5]
export const fmt = (n) => n.toLocaleString('en')
export const compact = (n) =>
  new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n)
export const clock = (h) => (h == null ? '—' : (h % 12 || 12) + (h >= 12 ? ' PM' : ' AM'))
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
      percent(d.pleas, d.prompts) + ' of your prompts asked for restraint.',
      clock(d.hour) + ' was your busiest hour.',
    ][d.persona] +
    ' ' +
    cast[d.persona][4]
  )
}
export const modes = ['Highlights', 'Roast', 'Challenge']
export const metrics = {
  S: ['Best streak', 'day streak'],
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
export const sampleData = [
  [1847, 254, 342, 296, 128, 49, 38, 153, 15, 24, 78, 13],
  [964, 163, 73, 143, 42, 13, 9, 107, 16, 5, 31, 6],
  [2919, 472, 196, 651, 216, 92, 51, 231, 14, 18, 122, 20],
  [2468, 384, 162, 301, 84, 27, 38, 196, 1, 17, 86, 24],
  [1311, 216, 116, 151, 37, 9, 12, 141, 12, 34, 71, 33],
  [1829, 354, 145, 185, 55, 34, 93, 204, 17, 9, 99, 18],
  [1420, 281, 82, 170, 212, 91, 17, 134, 18, 7, 46, 14],
  [1205, 185, 97, 222, 64, 24, 23, 118, 6, 12, 52, 9],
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
    ],
    i,
  ) => ({
    year: new Date().getFullYear(),
    persona: i,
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
    measured: tiny,
    tokens: tiny * 7023,
    seconds: corrections * 261,
    mode: 0,
    first100Corrections: 24 + i,
    last100Corrections: 8 + i,
  }),
)
export function roast(d) {
  if (d.tiny && d.tiny >= d.prompts * 0.16) return 'The button is centered. I am not.'
  if (d.pleas >= d.prompts * 0.1) return 'My love language is “nothing else.”'
  if (d.corrections >= d.prompts * 0.2) return 'I got a second opinion. From the same AI.'
  if (d.hour != null && (d.hour < 5 || d.hour >= 22))
    return 'Sleep is a feature. I moved it to the backlog.'
  if (d.streak >= 14) return 'My most stable dependency is this habit.'
  if (d.projects >= 10) return 'I collect side projects like browser tabs.'
  return d.prompts >= 100
    ? 'If this were a group chat, I’d be on mute.'
    : 'We’re still in the talking stage.'
}
export function challenge(d) {
  const key = pick(d),
    v = scores(d)[key],
    n = fmt(v)
  const suffix =
    v === 1
      ? {
          B: 'bug fixed',
          P: 'project',
          A: 'active day',
          F: 'feature finished',
          T: 'tiny fix',
          C: 'correction',
          N: 'session',
          M: 'prompt',
        }[key]
      : metrics[key][1]
  return key === 'S'
    ? 'Can you beat my ' + n + '-day streak?'
    : n + ' ' + suffix + '. What’s your count?'
}
export function cardInfo(d) {
  const mode = d.mode || 0,
    all = scores(d)
  let tiles = []
  const add = (value, label, icon) => {
    if (value != null && tiles.length < 3 && !tiles.some((t) => t.label === label))
      tiles.push({ value: String(value), label, icon })
  }
  const metric = (k) => {
    if (all[k]) add(compact(all[k]) + (k === 'S' ? 'd' : ''), metrics[k][0], k)
  }
  if (mode === 1) {
    if (d.seconds != null && d.seconds > 0) add('~' + duration(d.seconds), 'AI debates', 'C')
    if (d.tokens != null && d.tokens > 0)
      add(compact(d.tokens), d.measured < d.tiny ? 'Min. tokens' : 'Fix tokens', 'T')
    if (d.pleas) add(compact(d.pleas) + '×', '“Nothing else”', 'N')
    ;['C', 'T', 'M'].forEach(metric)
  } else {
    if (mode === 2) metric(pick(d))
    if (d.persona === 0) metric('T')
    if (d.persona === 2) metric('C')
    if (d.persona === 6) add(compact(d.pleas) + '×', '“Nothing else”', 'N')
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
  'What’s the tiniest UI detail you refuse to let slide?',
  'Show me something you built with AI that you actually use.',
  'What’s the weirdest bug you’ve fixed lately?',
  'Night shift or morning shift? Drop your peak coding hour.',
  'Which side project are you still thinking about?',
  'How many days in a row did you build something?',
  'What’s your go-to line to keep AI from rewriting the app?',
  'Do you write code before or after your first coffee?',
]
export function caption(d, demo = false) {
  const title =
    (demo || d.demo ? 'Demo · ' : '') +
    (d.partial ? 'Partial recap · ' : '') +
    (d.handle ? '@' + d.handle + ' · ' : '') +
    titles[d.persona] +
    ' · ' +
    d.year
  const { headline } = cardInfo(d)
  const body = [title, headline, '']
  if (d.mode === 2) {
    body.push(
      'My Vibe Wrapped challenge code is ' + code(d) + '.',
      'Open Compare cards in Vibe Wrapped and reply with the matchup.',
    )
  } else if (d.mode === 1) {
    if (d.seconds) body.push('I spent about ' + duration(d.seconds) + ' arguing with AI.')
    if (d.tokens)
      body.push(
        compact(d.tokens) +
          ' tokens went to ' +
          fmt(d.measured ?? d.tiny) +
          (d.measured < d.tiny ? ' measured' : '') +
          (d.tiny === 1 ? ' tiny fix.' : ' tiny fixes.'),
      )
    if (d.pleas) body.push('I asked it to leave everything else alone ' + fmt(d.pleas) + '×.')
    if (!d.seconds && !d.pleas && !d.tokens)
      body.push(plural(d.prompts, 'prompt') + ' later, here we are.')
    body.push('', 'What’s the smallest fix that swallowed your afternoon?')
  } else {
    if (d.hour != null) body.push('My busiest coding hour was ' + clock(d.hour) + '.')
    if (d.streak > 1) body.push('My longest streak was ' + fmt(d.streak) + ' days.')
    if (d.features || d.bugsFixed) {
      const wins = []
      if (d.features) wins.push('finished ' + plural(d.features, 'feature'))
      if (d.bugsFixed) wins.push('fixed ' + plural(d.bugsFixed, 'bug'))
      body.push('I ' + wins.join(' and ') + '.')
    } else if (d.projects) body.push('I worked on ' + plural(d.projects, 'project') + '.')
    else
      body.push(
        'I sent ' + plural(d.prompts, 'prompt') + ' across ' + plural(d.sessions, 'session') + '.',
      )
    if (d.first100Corrections != null)
      body.push(
        'Corrections per 100 prompts, first vs. latest — ' +
          d.first100Corrections +
          ' → ' +
          d.last100Corrections +
          '.',
      )
    body.push('', d.win ? 'What did you build that you’re proud of?' : invitation[d.persona])
  }
  return [...body, '', 'Make yours → ' + repository, '#VibeWrapped'].join('\n')
}
