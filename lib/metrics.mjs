import { persona } from '../public/import.js'
// English-language heuristics. Neither prompts nor project names leave this module.
const correction =
  /\b(?:still (?:not|broken|wrong|fails?|doesn'?t|isn'?t)|not what i (?:asked|meant|wanted)|i (?:already )?(?:said|told you|asked (?:you )?(?:for|to))|try again|you (?:broke|changed|ignored|forgot|missed)|that'?s (?:not|wrong)|doesn'?t work|didn'?t work|go back|revert (?:that|this|it)|undo (?:that|this|it)|why did you|stop (?:changing|doing))\b|^(?:no|nope|wrong)\b/
const tiny =
  /\b(?:css|styles?|styling|colou?rs?|background|font(?: size)?|text size|margin|padding|spacing|gap|alignment|align|border(?: radius)?|rounded corners?|white ?space|z-index|px|typos?|labels?|placeholder|button text|copywriting|wording|rename|capitaliz(?:e|ation)|favicon|icon|text on|center (?:the|this))\b|\d+px\b/
const complex =
  /\b(?:rewrite|redesign|refactor|architect(?:ure)?|database|migration|implement|entire|all pages|build|from scratch)\b/
const guard =
  /\b(?:do not|don'?t|never|avoid|without) (?:you )?(?:chang(?:e|ing)|touch(?:ing)?|edit(?:ing)?|modify(?:ing)?|alter(?:ing)?) (?:any(?:thing)? else|other (?:files|things|code))\b|\b(?:nothing else|leave (?:everything|the rest) (?:else )?(?:alone|unchanged|as is|untouched))\b/
const literal = /\bplease[ ,]+don't change anything else\b/g

export function classify(text) {
  const t = text.toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim()
  return {
    correction: correction.test(t),
    tiny: t.length <= 200 && tiny.test(t) && !complex.test(t),
    plea: guard.test(t),
    exact: t.match(literal)?.length || 0,
  }
}

export function createMetrics(year) {
  const result = {
    year,
    seconds: 0,
    pleas: 0,
    exact: 0,
    tokens: 0,
    tiny: 0,
    measured: 0,
    prompts: 0,
    sessions: 0,
    corrections: 0,
    skipped: 0,
  }
  const days = new Set(),
    hours = Array(24).fill(0)
  // Keep bounded chronological windows without retaining any prompt text.
  const first = [],
    last = []
  function remember(list, item, direction) {
    if (list.length === 100 && (item.at - list[99].at || item.id - list[99].id) * direction >= 0) return
    list.push(item)
    list.sort((a, b) => direction * (a.at - b.at || a.id - b.id))
    if (list.length > 100) list.pop()
  }
  function session() {
    let active = null,
      seen = false,
      lastTime = 0
    function close() {
      if (!active) return
      if (active.tiny && active.tokens != null) {
        result.tokens += active.tokens
        result.measured++
      }
      active = null
    }
    function event({ time, text, usage }) {
      const date = new Date(time)
      const at = date.getTime()
      if (text !== undefined) {
        if (!text.trim()) return
        close()
        if (!Number.isFinite(at) || (year !== 'All time' && year !== date.getFullYear())) return
        if (!seen) result.sessions++
        seen = true
        result.prompts++
        days.add(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000)
        hours[date.getHours()]++
        active = classify(text)
        const item = { at, id: result.prompts, correction: active.correction }
        remember(first, item, 1)
        remember(last, item, -1)
        if (active.correction) result.corrections++
        if (active.tiny) result.tiny++
        if (active.plea) result.pleas++
        result.exact += active.exact
        lastTime = at
      } else if (active) {
        if (Number.isFinite(usage) && usage >= 0) active.tokens = (active.tokens ?? 0) + usage
        if (at > lastTime) {
          // Count intervals up to five minutes while the agent works on a correction.
          if (active.correction) result.seconds += Math.min(at - lastTime, 300000) / 1000
          lastTime = at
        }
      }
    }
    return { event, close }
  }
  function finish() {
    let streak = 0,
      run = 0,
      prev
    for (const day of [...days].sort((a, b) => a - b)) {
      run = day === prev + 1 ? run + 1 : 1
      streak = Math.max(streak, run)
      prev = day
    }

    const hour = hours.indexOf(Math.max(...hours))
    const correctionsIn = (window) =>
      result.prompts < 200 ? null : window.filter((item) => item.correction).length
    return {
      ...result,
      partial: result.skipped > 0,
      first100Corrections: correctionsIn(first),
      last100Corrections: correctionsIn(last),
      persona: persona({ ...result, streak, hour }),
      tokens: result.tiny && !result.measured ? null : result.tokens,
      seconds: Math.round(result.seconds),
      days: days.size,
      streak,
      hour,
    }
  }
  return { session, finish, skip: () => result.skipped++ }
}
