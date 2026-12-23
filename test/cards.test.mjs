import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createMetrics } from '../lib/metrics.mjs'
import { parseReport } from '../public/import.js'
import {
  sampleData,
  cast,
  cardInfo,
  scopeScore,
  caption,
  persona,
  code,
  readCode,
  compare,
  scores,
} from '../public/profile.js'
import { chapters } from '../public/scenes.js'
import { poster, matchup } from '../public/poster.js'

const example = sampleData[3]
test('Each sample earns its own card and all three modes include the expected stats', () => {
  assert.equal(cast.length, 8)
  for (const d of sampleData) {
    assert.equal(persona(d), d.persona)
    const data = parseReport(JSON.stringify(d))
    for (const mode of [0, 1, 2]) {
      const x = { ...data, mode }
      assert.equal(cardInfo(x).tiles.length, mode === 1 ? 4 : 3)
      assert.doesNotMatch(poster(x) + caption(x), /undefined|NaN/)
      assert.equal(chapters(x).length, 10)
    }
  }
})
test('Extra edits appear beside reminders in cards, in the story and in captions', () => {
  const d = { ...example, mode: 1, pleas: 47, pleasChecked: 47, changedAnyway: 39 }
  assert.deepEqual(
    cardInfo(d)
      .tiles.slice(-2)
      .map((t) => t.value),
    ['47×', '39×'],
  )
  assert.match(caption(d), /47×.*39×/)
  assert.match(poster(d), /AI changed more/)
  for (const mode of [0, 1, 2]) {
    const slide = chapters({ ...d, mode })[4]
    assert.match(slide[1], /47×/)
    assert.match(slide[2], /39×/)
    assert.match(slide[3], /83%/)
  }
  const clean = { ...d, changedAnyway: 0 }
  assert.equal(scopeScore(clean).value, '0×')
  assert.match(chapters(clean)[4][3], /listened/)
  const partial = { ...d, pleasChecked: 20, changedAnyway: 5 }
  assert.equal(scopeScore(partial).value, '5/20')
  assert.match(chapters(partial)[4][3], /20 of 47/)
  assert.match(caption(partial), /5\/20 checked/)
  assert.doesNotMatch(chapters(partial)[4][3], /%/)
})
test('Scope checks accept old summaries and require consistent evidence counts', () => {
  const parse = (pleasChecked, changedAnyway) =>
    parseReport(JSON.stringify({ ...example, pleas: 3, pleasChecked, changedAnyway }))
  for (const d of [parse(), parse(null, null), parse(0, null)]) {
    assert.equal(scopeScore(d), null)
    assert.doesNotMatch(poster({ ...d, mode: 1 }), /AI changed more/)
    assert.doesNotMatch(caption({ ...d, mode: 1 }), /listened/)
  }
  assert.equal(parse(2, 0).changedAnyway, 0)
  assert.equal(parse(3, 3).changedAnyway, 3)
  for (const pair of [
    [4, 1],
    [3, 4],
    [2, -1],
    [3, 0.5],
    [1, null],
    [null, 1],
    [0, 0],
    [null, 0],
    [true, 1],
  ]) {
    assert.throws(() => parse(...pair))
  }
})
test('Characters have distinct hooks and invitations, and quick posts preserve scope and credit', () => {
  const hooks = new Set()
  for (const sample of sampleData) {
    const profile = { ...sample, demo: true, partial: true, handle: 'a'.repeat(18) }
    for (const mode of [0, 1, 2]) {
      const d = { ...profile, mode }
      const full = caption(d)
      const quick = caption(d, true, true)
      if (mode !== 2) {
        hooks.add(cardInfo(d).headline)
        assert.ok(full.includes(chapters(d).at(-2)[3]))
        assert.ok(quick.includes('?'))
      } else {
        assert.ok(quick.includes(code(d)))
      }
      for (const variant of [full, quick]) {
        assert.match(variant, /^Demo · Partial recap · /)
        assert.ok(variant.includes('@' + d.handle))
        assert.ok(variant.includes(cardInfo(d).headline))
        assert.ok(variant.includes('https://github.com/theshubh77/vibe-wrapped'))
      }
      assert.ok(quick.length <= 280)
      assert.ok(quick.length < full.length)
    }
    const personalized = { ...profile, win: 'w'.repeat(58) }
    const quick = caption(personalized, true, true)
    assert.ok(quick.includes(personalized.win))
    assert.ok(quick.length <= 280)
  }
  assert.equal(hooks.size, 16)
})
test('Challenge stories open with the exact chosen score and keep the same code on slide nine', () => {
  const profile = { ...example, mode: 2 }
  for (const [metric, value] of Object.entries(scores(profile))) {
    const d = { ...profile, metric }
    const scenes = chapters(d)
    assert.equal(scenes[0][1], value.toLocaleString('en'))
    assert.equal(scenes.at(-2)[2], code(d))
    assert.ok(caption(d, false, true).includes(code(d)))
  }
})
test('Roast comparisons use recorded time and measured fixes, including partial and singular counts', () => {
  const d = { ...example, mode: 1, seconds: 3600, tiny: 2, measured: 2, tokens: 1500 }
  assert.match(chapters(d)[2][3], /2 half-hour meetings/)
  assert.match(chapters(d)[3][3], /750 tokens per tweak/)
  const partial = { ...d, measured: 1, tokens: 1 }
  assert.match(chapters(partial)[3][3], /1 of 2/)
  assert.match(caption(partial), /1 token on 1 measured fix out of 2/)
  const missing = { ...d, measured: 0, seconds: null, tokens: null }
  assert.doesNotMatch(caption(missing), /meetings|arguing|tokens|N\/A|NaN/)
})
test('CLI and agent import derive the same persona, including the time of day', () => {
  const result = createMetrics('All time')
  const s = result.session()
  for (let i = 0; i < 22; i++)
    s.event({ text: 'explain the code', time: new Date(2025, 0, i + 1, 23, 0) })
  s.close()
  assert.equal(result.finish().persona, 3)
  assert.equal(result.finish().persona, parseReport(JSON.stringify(result.finish())).persona)
})
test('First and last windows follow timestamps across projects even with unordered sessions', () => {
  const metrics = createMetrics('All time')
  for (const block of [2, 0, 1]) {
    const s = metrics.session()
    for (let i = 0; i < 100; i++)
      s.event({
        text: i < [24, 58, 11][block] ? 'try again' : 'thanks',
        time: new Date(2025, block, 1, 10, 0, i),
      })
    s.close()
  }
  const d = metrics.finish()
  assert.equal(d.first100Corrections, 24)
  assert.equal(d.last100Corrections, 11)
  assert.match(chapters(d)[4][1], /24 → 11/)
  assert.match(caption(d), /24 → 11/)
  assert.equal(chapters({ ...d, mode: 1 })[4][1], '0×')
})
test('Optional trends and outcomes require reasonable counts', () => {
  const parse = (overrides) => parseReport(JSON.stringify({ ...example, ...overrides }))
  assert.throws(() => parse({ first100Corrections: 101 }))
  assert.throws(() => parse({ last100Corrections: null }))
  assert.throws(() => parse({ corrections: 1 }))
  assert.throws(() => parse({ bugsFixed: 'positive' }))
  const legacy = parse({
    bugsFixed: undefined,
    features: undefined,
    first100Corrections: undefined,
    last100Corrections: undefined,
  })
  assert.equal(legacy.bugsFixed, null)
  assert.equal(legacy.last100Corrections, null)
  assert.doesNotMatch(caption(legacy), /bugs|features/)
})
test('Challenge codes contain one stat and metadata, and handle equal, zero, and missing scores', () => {
  for (const [metric, value] of Object.entries(scores(example))) {
    const d = { ...example, metric, mode: 2, handle: 'SECRETUSER', win: 'SECRETPROJECT' }
    const id = code(d)
    assert.doesNotMatch(id, /SECRET/)
    const other = readCode(id.toLowerCase())
    assert.equal(other.metric, metric)
    assert.equal(other.value, value)
    assert.equal(compare(d, id).difference, 0)
    assert.ok(caption(d).includes(id))
    assert.ok(chapters(d).at(-2).includes(id))
    assert.ok(poster(d).includes(id))
  }
  const friend = code({ ...example, metric: 'B' })
  const self = { ...example, bugsFixed: 0 }
  assert.equal(compare(self, friend).difference, example.bugsFixed)
  assert.ok(matchup(self, compare(self, friend)).includes(friend))
  assert.throws(() => compare({ ...self, bugsFixed: null }, friend))
})
test('Reject malformed, out-of-period and mixed demo comparisons and retain coverage in the data', () => {
  for (const s of ['VW-9K-8', 'VW-1M-0', '<script>', 'VW-2T--5', 'VW-2B-9999999999999999'])
    assert.throws(() => readCode(s))
  const rival = code({ ...example, partial: true })
  assert.throws(() => compare({ ...example, demo: true }, rival))
  assert.throws(() => compare({ ...example, year: 'All time' }, rival))
  const result = compare(example, rival)
  assert.equal(result.other.partial, true)
  assert.doesNotMatch(matchup(example, result), /Partial/)
})
test('Card and comparison date labels show only the year, including all-time and partial demos', () => {
  for (const year of [2024, 'All time']) {
    const d = { ...example, year, demo: true, partial: true }
    const expected = year === 'All time' ? new Date().getFullYear() : year
    for (const svg of [poster(d), matchup(d, compare(d, code(d)))]) {
      assert.ok(svg.includes('>' + expected + '</text>'))
      assert.doesNotMatch(svg, /Partial|Full story|Demo|All time/i)
    }
  }
})
test('Personal highlights are opt-in. Text is escaped and stays out of other modes', () => {
  const raw = { ...example, handle: 'hidden', win: 'private detail' }
  assert.doesNotMatch(poster(parseReport(JSON.stringify(raw))), /hidden|private detail/)
  const publicData = { ...example, win: 'I made <a> & "b"' }
  assert.match(poster(publicData), /&lt;a&gt; &amp;/)
  assert.match(chapters(publicData)[0][3], /I made/)
  for (const mode of [1, 2]) {
    const d = { ...publicData, mode }
    assert.doesNotMatch(poster(d) + caption(d) + JSON.stringify(chapters(d)), /I made/)
  }
})
