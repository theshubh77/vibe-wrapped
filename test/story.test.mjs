import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chapters, caption } from '../public/scenes.js'
import { durations, starts, slideAt, slideCounter, storySeconds } from '../public/timeline.js'
import { soundtrack, rate } from '../public/music.js'
import { frameCount, strips } from '../public/sprites.js'
import { sampleData } from '../public/profile.js'
import { titles } from '../public/poster.js'
const data = {
  year: 2025,
  prompts: 1,
  sessions: 1,
  days: 1,
  streak: 1,
  hour: 0,
  seconds: 2,
  corrections: 1,
  tiny: 1,
  tokens: null,
  pleas: 1,
  exact: 1,
  persona: 2,
}

test('Landing page and README give the same two commands and all-history request', async () => {
  const read = async (path) =>
    (await readFile(new URL(path, import.meta.url), 'utf8')).replaceAll('\r\n', '\n')
  const page = await read('../public/index.html')
  const guide = await read('../README.md')
  const commands = page.match(/<pre id="commands">([\s\S]*?)<\/pre>/)[1].trim()
  const request = page
    .match(/<p id="request">([\s\S]*?)<\/p>/)[1]
    .trim()
    .replace(/\s+/g, ' ')
  assert.equal(commands, 'git clone https://github.com/theshubh77/vibe-wrapped.git\ncd vibe-wrapped')
  assert.match(request, /AGENTS\.md.*all agents, projects, workspaces, archives and dates/)
  assert.ok(guide.includes(commands))
  assert.ok(guide.includes(request))
})

test('Scenes use local times, handle singular values, and distinguish missing tokens from zero', () => {
  const scenes = chapters(data)
  assert.equal(scenes[0][2], 'prompt in 1 session')
  assert.equal(scenes[1][1], '12 AM')
  assert.equal(scenes[2][1], '<1m')
  assert.equal(scenes[3][1], 'N/A')
  assert.equal(scenes[3][2], 'tokens on 1 tiny fix')
  assert.match(scenes[4][3], /“please” once\./)
  assert.equal(scenes.at(-2)[1], titles[data.persona])
  const other = chapters({ ...data, tiny: 0, tokens: 0, hour: 12, prompts: 42, sessions: 5 })
  assert.equal(other[0][2], 'prompts in 5 sessions')
  assert.equal(other[1][1], '12 PM')
  assert.equal(other[3][1], '0')
})
test('All modes add a safe receipt, screenshot count and project returns before the reveal', () => {
  for (const mode of [0, 1, 2]) {
    const d = { ...parseReport(JSON.stringify(sampleData[3])), mode }
    const slides = chapters(d)
    assert.equal(slides.length, 10)
    assert.deepEqual(
      slides.slice(5, 8).map((s) => s[0]),
      ['My Most Expensive Sentence', 'The Screenshot Developer', 'The Side Project Cemetery'],
    )
    assert.equal(slides[5][1], '1,284,392')
    assert.equal(slides[5][4], '“Make it look better.”')
    assert.equal(slides[5][5], '73 requests')
    assert.equal(slides[6][1], '486')
    assert.equal(slides[7][1], '9 / 14')
    assert.equal(slides[8][1], titles[d.persona])
  }
})
test('New story fields reject raw prompts, unpaired totals and impossible project counts', () => {
  const parse = (overrides) => parseReport(JSON.stringify({ ...sampleData[3], ...overrides }))
  for (const invalid of [
    { expensivePhrase: 'PRIVATE SENTENCE' },
    { expensivePhrase: '__proto__' },
    { expensivePhraseCount: null },
    { expensivePhraseTokens: 0 },
    { expensivePhraseCount: 99999 },
    { screenshots: -1 },
    { screenshots: 0.25 },
    { projectsStarted: 18 },
    { neverRevisited: 15 },
    { projectsStarted: null },
    { neverRevisited: null },
  ])
    assert.throws(() => parse(invalid))
  const legacy = parseReport(JSON.stringify({ ...data, measured: 0 }))
  assert.equal(legacy.expensivePhrase, null)
  assert.equal(legacy.screenshots, null)
  assert.equal(legacy.neverRevisited, null)
  assert.doesNotMatch(
    JSON.stringify(chapters(legacy).slice(5, 8)),
    /undefined|Screenshot Developer|Expensive Sentence|Cemetery|N\/A/,
  )
  const zeroes = chapters(parse({ screenshots: 0, neverRevisited: 0 }))
  assert.equal(zeroes[6][1], '0')
  assert.equal(zeroes[7][1], '0 / 14')
  assert.match(zeroes[7][3], /went back/)
})
test('Social captions label demos and contain only expected recap values', () => {
  const text = caption({ ...data, raw: 'SENSITIVE', mode: 1, tokens: 2400000, pleas: 13 }, true)
  assert.match(text, /^Demo/)
  assert.match(text, /2.4M tokens/)
  assert.match(text, /13×/)
  assert.match(text, /#VibeWrapped/)
  assert.doesNotMatch(text, /SENSITIVE/)
  assert.doesNotMatch(caption(data), /Demo|N\/A|undefined/)
})
test('Each story ends with a scannable invitation and a link in the caption', () => {
  const url = 'github.com/theshubh77/vibe-wrapped'
  for (const mode of [0, 1, 2]) {
    const example = { ...data, mode }
    const last = chapters(example).at(-1)
    assert.equal(last[2], url)
    assert.match(last[3], /Clone the repo.*coding agent/)
    assert.match(last[4], /Make my Vibe Wrapped/)
    assert.ok(caption(example).includes('https://' + url))
  }
})
test('Nine four-second scenes lead into six seconds to scan the code', () => {
  assert.equal(chapters(data).length, durations.length)
  assert.equal(storySeconds, 42)
  assert.deepEqual(starts, [0, 4, 8, 12, 16, 20, 24, 28, 32, 36])
  assert.equal(slideAt(23.99), 5)
  assert.equal(slideAt(24), 6)
  assert.equal(slideAt(28), 7)
  assert.equal(slideAt(32), 8)
  assert.equal(slideAt(36), 9)
  assert.equal(slideAt(storySeconds), 9)
  assert.equal(slideCounter(0), '01 / 10')
  assert.equal(slideCounter(9), '10 / 10')
})
test('Every character has a full strip of 160 × 104 animation frames', () => {
  assert.equal(strips.length, titles.length)
  assert.ok(frameCount > 1)
  for (const strip of strips) {
    const png = Buffer.from(strip.split(',')[1], 'base64')
    assert.equal(png.readUInt32BE(16), 160 * frameCount)
    assert.equal(png.readUInt32BE(20), 104)
  }
})

test('The 8-bit soundtrack covers all ten scenes and ends on silence', () => {
  const track = soundtrack()
  assert.equal(track.length, storySeconds * rate)
  assert.ok(track.every((sample) => Math.abs(sample) < 1 && Number.isInteger(sample * 128)))
  assert.ok(track.subarray(-rate / 10).every((sample) => sample === 0))
  for (let i = 0; i < durations.length; i++) {
    const part = track.subarray(rate * starts[i], rate * (starts[i] + durations[i]))
    assert.ok(part.some((sample) => Math.abs(sample) > 0.15))
  }
})
import { parseReport, prompt } from '../public/import.js'
test('Agent JSON is allowlisted, checks scope, and derives the persona', () => {
  const input = {
    ...data,
    partial: false,
    year: 'All time',
    measured: 0,
    projects: 1,
    persona: 1,
    private: 'secret',
  }
  const result = parseReport('```json\n' + JSON.stringify(input) + '\n```')
  assert.equal(result.persona, 0)
  assert.equal(result.partial, false)
  assert.equal(result.private, undefined)
  assert.match(prompt, /ALL projects/)
  for (const changes of [
    { hour: 24 },
    { sessions: 2 },
    { year: '<script>' },
    { tokens: 1 },
    { prompts: 0 },
    { tiny: -1 },
  ]) {
    assert.throws(() => parseReport(JSON.stringify({ ...input, ...changes })))
  }
})
test('Unverified scope defaults to partial and missing timestamps do not imply midnight', () => {
  const d = parseReport(
    JSON.stringify({ ...data, measured: 0, hour: null, days: null, streak: null, seconds: null }),
  )
  assert.ok(d.partial)
  assert.equal(chapters(d)[1][1], 'N/A')
  assert.equal(chapters(d)[2][1], '1×')
  assert.match(caption(d), /Partial recap/)
})
