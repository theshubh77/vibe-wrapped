import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, rm, readdir, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { createApp } from '../start.mjs'
import { sources, scan, available } from '../lib/history.mjs'
import { classify } from '../lib/metrics.mjs'

async function setup(t) {
  const home = await mkdtemp(join(tmpdir(), 'vibe-wrapped-test-'))
  t.after(() => rm(home, { recursive: true, force: true }))
  const roots = sources(home, {})
  const save = async (file, content) => {
    await mkdir(dirname(file), { recursive: true })
    await writeFile(
      file,
      Array.isArray(content) ? content.map((x) => JSON.stringify(x)).join('\n') : content,
    )
  }
  return { roots, home, save }
}
const time = (minute = 0, day = 1) => new Date(2025, 1, day, 11, minute).toISOString()
const event = (minute, type, rest = {}) => ({
  timestamp: time(minute),
  type: 'event_msg',
  payload: { type, ...rest },
})
const user = (message) => event(0, 'user_message', { message })
const usage = {
  info: {
    total_token_usage: { total_tokens: 140 },
    last_token_usage: { input_tokens: 100, cached_input_tokens: 50, output_tokens: 40 },
  },
}

test('Phrase detection separates literal occurrences from variants', () => {
  assert.deepEqual(classify('Change the label. PLEASE don’t change anything else!'), {
    tiny: true,
    plea: true,
    exact: 1,
    correction: false,
  })
  assert.equal(classify('Please do not edit anything else').exact, 0)
  assert.equal(classify('Please do not edit anything else').plea, true)
  assert.equal(classify('Redesign the entire page in CSS').tiny, false)
  assert.equal(classify('No, still broken!').correction, true)
  assert.equal(classify('Please update tests').plea, false)
})
test('A reminder counts once per turn, even with an admission and several complaints', async (t) => {
  const { roots, save } = await setup(t)
  const ask = user('Fix the label. Please don’t change anything else.')
  await save(join(roots.codex[0], 'rollout-guard.jsonl'), [
    ask,
    event(0, 'agent_message', { message: 'I changed styles outside the requested scope.' }),
    event(0, 'task_complete', { last_agent_message: 'I changed styles outside the requested scope.' }),
    user('Why did you change the header too?'),
    user('You modified the footer too!'),
    ask,
    user('Why did you edit the sidebar as well?'),
    ask,
    user('Thanks for leaving everything else alone.'),
    ask,
    user('Can you change the sidebar too?'),
    ask,
    user('Still broken. Try again.'),
    ask,
    event(0, 'agent_message', { message: 'I could change the footer too.' }),
    event(0, 'agent_message', { message: 'I changed nothing outside the requested scope.' }),
    user('Can you check if you changed the sidebar too?'),
  ])
  await save(join(roots.codex[1], 'rollout-unrelated.jsonl'), [
    user('Why did you change the header too?'),
  ])
  const d = await scan({ agents: ['codex'], year: 2025 }, roots)
  assert.equal(d.pleas, 6)
  assert.equal(d.pleasChecked, 3)
  assert.equal(d.changedAnyway, 2)
  assert.doesNotMatch(JSON.stringify(d), /sidebar|styles|label/)
})
test('Local scanner distinguishes unverified requests from a confirmed zero', async (t) => {
  const { roots, save } = await setup(t)
  const request = 'Fix the title and leave everything else alone.'
  await save(join(roots.claude[0], 'project', 'sample.jsonl'), [
    { type: 'user', timestamp: time(), message: { content: request } },
    {
      type: 'assistant',
      timestamp: time(1),
      message: { content: [{ type: 'tool_use', text: 'I edited code without approval.' }] },
    },
    { type: 'user', timestamp: time(2), message: { content: 'Thanks.' } },
  ])
  const unknown = await scan({ agents: ['claude'], year: 2025 }, roots)
  assert.equal(unknown.pleas, 1)
  assert.equal(unknown.pleasChecked, null)
  assert.equal(unknown.changedAnyway, null)
  await save(join(roots.gemini[0], 'project', 'chats', 'session-scope.jsonl'), [
    { type: 'user', timestamp: time(), content: request },
    { type: 'gemini', timestamp: time(1), content: 'Done.' },
    { type: 'user', timestamp: time(2), content: 'You only changed what I asked.' },
  ])
  const clean = await scan({ agents: ['gemini'], year: 2025 }, roots)
  assert.equal(clean.pleasChecked, 1)
  assert.equal(clean.changedAnyway, 0)
})
test('Codex deduplicates token events, excludes cached reads, ignores nested agents and caps idle time', async (t) => {
  const { roots, save } = await setup(t)
  const path = join(roots.codex[0], '2025', '02', '01')
  await save(join(path, 'rollout-first.jsonl'), [
    user('No, change the label. Please don’t change anything else.'),
    event(1, 'token_count', usage),
    event(2, 'token_count', usage),
    event(10, 'task_complete'),
    { ...user('Different year'), timestamp: '2024-02-01T12:00:00Z' },
  ])
  await save(join(roots.codex[1], 'rollout-sub.jsonl'), [
    { type: 'session_meta', payload: { source: { subagent: {} } } },
    user('try again'),
  ])
  await save(join(path, 'other.jsonl'), [user('ignore this')])
  const result = await scan({ agents: ['codex', 'codex'], year: 2025 }, roots)
  assert.equal(result.prompts, 1)
  assert.equal(result.sessions, 1)
  assert.equal(result.tokens, 90)
  assert.equal(result.seconds, 360)
  assert.equal(result.exact, 1)
  assert.equal(result.pleas, 1)
  assert.equal(result.persona, 0)
  assert.ok(!JSON.stringify(result).includes('label'))
})
test('Claude tool results do not start new turns, repeated message IDs are billed once', async (t) => {
  const { roots, save } = await setup(t)
  const message = {
    id: 'abc',
    usage: {
      input_tokens: 1,
      cache_creation_input_tokens: 10,
      output_tokens: 20,
      cache_read_input_tokens: 200,
    },
  }
  const file = join(roots.claude[0], 'project', 'test.jsonl')
  await save(file, [
    { type: 'user', timestamp: time(), message: { content: 'Fix CSS' } },
    {
      type: 'user',
      timestamp: time(),
      message: { content: [{ type: 'tool_result', content: 'try again' }] },
    },
    { type: 'assistant', timestamp: time(1), message },
    { type: 'assistant', timestamp: time(2), message },
    { type: 'user', timestamp: time(), isMeta: true, message: { content: 'Change label' } },
  ])
  const data = await scan({ agents: ['claude'], year: 2025 }, roots)
  assert.equal(data.prompts, 1)
  assert.equal(data.tokens, 31)
  assert.equal(data.measured, 1)
})
test('Gemini JSON and JSONL support, missing usage, streak and malformed records', async (t) => {
  const { roots, save } = await setup(t)
  const path = join(roots.gemini[0], 'project', 'chats')
  const message = { type: 'user', timestamp: time(), content: [{ text: 'change label' }] }
  await save(join(path, 'session-1.json'), JSON.stringify({ messages: [message] }))
  const all = { agents: Object.keys(roots), year: 'All time' }
  assert.equal((await scan(all, roots)).tokens, null)
  await save(join(path, 'session-2.jsonl'), [
    { ...message, timestamp: time(0, 2) },
    { type: 'gemini', timestamp: time(1, 2), tokens: { input: 10, output: 10, thoughts: 3, cached: 7 } },
  ])
  await save(join(path, 'session-bad.json'), '{')
  const data = await scan(all, roots)
  assert.equal(data.streak, 2)
  assert.equal(data.sessions, 2)
  assert.equal(data.skipped, 1)
  assert.equal(data.tiny, 2)
  assert.equal(data.tokens, 16)
  assert.equal(data.measured, 1)
})
test('Measured phrase totals, screenshot evidence and return visits stay anonymous across agents', async (t) => {
  const { roots, save } = await setup(t)
  const project = '/PRIVATE/new-app'
  const metadata = (cwd) => ({ type: 'session_meta', payload: { cwd } })
  await save(join(roots.codex[0], 'rollout-project.jsonl'), [
    metadata(project),
    user('Build me a new app'),
    event(1, 'user_message', {
      message: 'Make it look better',
      local_images: ['PRIVATE/Screenshot 1.png', 'PRIVATE/Screenshot 2.png'],
    }),
    event(2, 'token_count', usage),
    event(2, 'token_count', usage),
    event(3, 'user_message', { message: 'fix this', images: ['PRIVATE/photo.jpg'] }),
    event(4, 'token_count', { info: { last_token_usage: { input_tokens: 20, output_tokens: 50 } } }),
    event(5, 'user_message', { message: 'Make it look better' }),
  ])
  await save(join(roots.claude[0], 'p', 'thread.jsonl'), [
    {
      type: 'user',
      timestamp: time(0, 2),
      cwd: project,
      message: {
        content: [
          { type: 'text', text: 'Improve the design' },
          { type: 'image', filename: 'Screenshot3.png' },
        ],
      },
    },
    {
      type: 'assistant',
      timestamp: time(1, 2),
      message: { usage: { input_tokens: 5, output_tokens: 15 } },
    },
  ])
  await save(
    join(roots.gemini[0], 'project', 'chats', 'session-app.json'),
    JSON.stringify({
      projectHash: 'PRIVATE-other',
      messages: [{ type: 'user', timestamp: time(1), content: 'Create a new website' }],
    }),
  )
  await save(join(roots.codex[1], 'rollout-recent.jsonl'), [
    metadata('PRIVATE-recent'),
    { ...user('Build a new app'), timestamp: '2025-12-24T08:30:00Z' },
  ])
  const d = await scan({ agents: Object.keys(roots), year: 2025 }, roots)
  assert.equal(d.expensivePhrase, 'polish')
  assert.equal(d.expensivePhraseTokens, 110)
  assert.equal(d.expensivePhraseCount, 2)
  assert.equal(d.screenshots, 3)
  assert.equal(d.projectsStarted, 2)
  assert.equal(d.neverRevisited, 1)
  assert.doesNotMatch(JSON.stringify(d), /PRIVATE|Make it look better|Screenshot3/)
})
test('Text-only mentions and sessions without linked usage do not create new facts', async (t) => {
  const { roots, save } = await setup(t)
  await save(join(roots.codex[0], 'rollout-unknown.jsonl'), [
    user('Build me an app'),
    user('Where is my screenshot?'),
    user('Try again.'),
  ])
  const d = await scan({ agents: ['codex'], year: 2025 }, roots)
  for (const key of [
    'expensivePhrase',
    'expensivePhraseTokens',
    'expensivePhraseCount',
    'screenshots',
    'projectsStarted',
    'neverRevisited',
  ])
    assert.equal(d[key], null)
})
test('Local API rejects cross-site requests and arbitrary paths and returns only aggregates', async (t) => {
  const { roots, save } = await setup(t)
  assert.deepEqual(await available(roots), { codex: false, claude: false, gemini: false })
  await save(join(roots.codex[0], 'rollout-a.jsonl'), [user('private prompt')])
  const app = createApp(roots)
  await new Promise((r) => app.listen(0, '127.0.0.1', r))
  t.after(() => app.close())
  const url = 'http://127.0.0.1:' + app.address().port
  const post = (agents, origin = url) =>
    fetch(url + '/api/wrap', {
      method: 'POST',
      headers: { origin, 'content-type': 'application/json' },
      body: JSON.stringify({ agents, year: 2025 }),
    })
  assert.equal((await post(['codex'], 'https://example.com')).status, 403)
  assert.equal((await post(['..'])).status, 400)
  assert.equal((await fetch(url + '/start.mjs')).status, 404)
  const response = await post(['codex'])
  const data = await response.json()
  assert.equal(data.prompts, 1)
  assert.ok(!JSON.stringify(data).includes('private'))
})
test('Agent command writes a self-contained SVG with no prompt text', async (t) => {
  const { roots, home, save } = await setup(t)
  await save(join(roots.codex[0], 'rollout-a.jsonl'), [
    user('please don’t change anything else PRIVATE'),
  ])
  const result = await promisify(execFile)(
    process.execPath,
    [join(process.cwd(), 'wrap.mjs'), '--year', '2025', '--agents', 'codex'],
    { cwd: home, env: { ...process.env, CODEX_HOME: join(home, '.codex') } },
  )
  const file = (await readdir(home)).find((f) => f.endsWith('.svg'))
  const svg = await readFile(join(home, file), 'utf8')
  assert.match(svg, /data:font\/woff2;base64,/)
  assert.match(svg, /1×/)
  assert.ok(!(svg + result.stdout).includes('PRIVATE'))
})
