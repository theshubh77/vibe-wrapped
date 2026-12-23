import { createReadStream } from 'node:fs'
import { opendir, readFile, stat } from 'node:fs/promises'
import { createInterface } from 'node:readline'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { screenshotCount } from './story-stats.mjs'
import { createMetrics } from './metrics.mjs'

export function sources(home = homedir(), env = process.env) {
  const codex = env.CODEX_HOME || join(home, '.codex')
  const claude = env.CLAUDE_CONFIG_DIR || join(home, '.claude')
  return {
    codex: [join(codex, 'sessions'), join(codex, 'archived_sessions')],
    claude: [join(claude, 'projects')],
    gemini: [join(home, '.gemini', 'tmp')],
  }
}
export async function available(roots = sources()) {
  const flags = {}
  for (const [id, paths] of Object.entries(roots)) {
    flags[id] = false
    for (const path of paths) {
      try {
        if ((await stat(path)).isDirectory()) flags[id] = true
      } catch {}
    }
  }
  return flags
}

// Only walk known transcript locations. Never follow nested symlinks or read project files.
async function* files(path, id, metrics, depth = 0) {
  let dir
  try {
    dir = await opendir(path)
  } catch (err) {
    if (err.code !== 'ENOENT') metrics.skip()
    return
  }
  for await (const entry of dir) {
    const file = join(path, entry.name)
    if (entry.isDirectory()) {
      if (
        (id === 'codex' && depth < 3 && /^\d{2,4}$/.test(entry.name)) ||
        (id === 'claude' && depth === 0) ||
        (id === 'gemini' && (depth === 0 || (depth === 1 && entry.name === 'chats')))
      ) {
        yield* files(file, id, metrics, depth + 1)
      }
    } else if (entry.isFile()) {
      if (
        (id === 'codex' && /^rollout-.*\.jsonl$/.test(entry.name)) ||
        (id === 'claude' && depth === 1 && /^(?!agent-).*\.jsonl$/.test(entry.name)) ||
        (id === 'gemini' && depth === 2 && /^session-.*\.jsonl?$/.test(entry.name))
      ) {
        yield file
      }
    }
  }
}
function messageText(content) {
  if (typeof content === 'string') return content
  if (!Array.isArray(content)) return ''
  return content
    .filter((b) => b && (!b.type || b.type === 'text') && typeof b.text === 'string')
    .map((b) => b.text)
    .join(' ')
}
function count(usage, keys, cache) {
  if (!usage || !keys.some((k) => Number.isFinite(usage[k]))) return
  return Math.max(
    0,
    keys.reduce((n, k) => n + (Number.isFinite(usage[k]) ? usage[k] : 0), 0) - (usage[cache] || 0),
  )
}
function parser(id, event) {
  let lastTotal,
    previous,
    subagent = false,
    project
  function user(time, message, content) {
    const text = messageText(content)
    if (id === 'claude' && /^<(?:local-command|command-name|system-reminder)/.test(text)) return
    event({ time, text, project, images: screenshotCount(message, content, text) })
  }
  const messages = new Set()
  return (row) => {
    if (!row || subagent) return
    const time = row.timestamp
    if (id === 'codex') {
      const p = row.payload
      if (row.type === 'session_meta') {
        if (p?.source?.subagent) subagent = true
        project = p?.cwd
      }
      if (row.type !== 'event_msg' || !p) return
      if (p.type === 'user_message') user(time, p, p.message)
      if (p.type === 'agent_message' || p.type === 'task_complete')
        event({ time, reply: messageText(p.message ?? p.last_agent_message) })
      if (p.type === 'token_count' && p.info) {
        const total = p.info.total_token_usage
        if (total?.total_tokens != null && total.total_tokens === lastTotal) return
        lastTotal = total?.total_tokens
        const calc = (u) => count(u, ['input_tokens', 'output_tokens'], 'cached_input_tokens')
        const current = calc(total)
        const usage =
          calc(p.info.last_token_usage) ?? (current == null ? undefined : current - (previous || 0))
        previous = current
        event({ time, usage })
      }
    } else if (id === 'claude') {
      if (row.isSidechain || row.isMeta) return
      const m = row.message
      if (row.type === 'user') {
        project = row.cwd ?? project
        user(time, m ?? {}, m?.content)
      } else if (row.type === 'assistant') {
        if (m?.id && messages.has(m.id)) return
        if (m?.id) messages.add(m.id)
        event({
          time,
          reply: messageText(m?.content),
          usage: count(m?.usage, ['input_tokens', 'output_tokens', 'cache_creation_input_tokens']),
        })
      }
    } else {
      project = row.projectHash ?? project
      if (row.type === 'user') user(time, row, row.content)
      if (row.type === 'gemini')
        event({
          time,
          reply: messageText(row.content),
          usage: count(row.tokens, ['input', 'output', 'thoughts'], 'cached'),
        })
    }
  }
}
async function readSession(file, id, metrics) {
  const session = metrics.session()
  const parse = parser(id, session.event)
  try {
    if (file.endsWith('.json')) {
      const data = JSON.parse(await readFile(file, 'utf8'))
      if (id === 'gemini' && data.projectHash) parse({ projectHash: data.projectHash })
      for (const row of data.messages) parse(row)
    } else {
      const lines = createInterface({ input: createReadStream(file), crlfDelay: Infinity })
      for await (const line of lines) {
        if (!line.trim()) continue
        if (id === 'codex' && !/"type"\s*:\s*"(event_msg|session_meta)"/.test(line.slice(0, 160)))
          continue
        try {
          parse(JSON.parse(line))
        } catch {
          metrics.skip()
        }
      }
    }
  } finally {
    session.close()
  }
}
export async function scan({ agents, year }, roots = sources()) {
  const metrics = createMetrics(year)
  for (const id of new Set(agents)) {
    for (const path of roots[id]) {
      for await (const file of files(path, id, metrics)) {
        try {
          await readSession(file, id, metrics)
        } catch {
          metrics.skip()
        }
      }
    }
  }
  return metrics.finish()
}
