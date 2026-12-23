import { createStoryStats } from './story-stats.mjs'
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

// Local scans only use explicit acknowledgements in the same turn or its
// immediate follow-up. Silence and ordinary corrections are inconclusive.
function outcome(text, fromAgent) {
  const t = text.toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim()
  if (fromAgent) {
    const admission =
      /\bi (?:also |accidentally )?(?:changed|edited|modified|touched) ([^.!?]{1,90})\b(?:outside (?:the |your )?(?:requested )?scope|without (?:your )?(?:permission|approval)|you didn't ask me to)\b/
    const edit = admission.exec(t)
    // "I changed nothing outside the requested scope" is not an admission.
    return edit && !/\b(?:nothing|no|only|not|never|none)\b/.test(edit[1]) ? true : null
  }
  const complaint =
    /(?:^|[.!?,]\s*|^but )(?:(?:why did you (?:change|edit|modify|touch|rewrite)|you (?:still |also )?(?:changed|edited|modified|touched|rewrote)) (?:other (?:files|things|code)|something else|more than i asked|unrelated \w+|[^.!?]{1,80}\b(?:too|as well|anyway|without asking|i didn't ask you to)))\b/
  if (complaint.test(t)) return true
  const confirmation =
    /(?:^|[.!?,]\s*)(?:(?:thanks|thank you) for leaving everything else (?:alone|untouched|unchanged)|you (?:only changed what i asked|left everything else (?:alone|untouched|unchanged)))(?:[.!]|$)/
  return confirmation.test(t) ? false : null
}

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
  const story = createStoryStats(year)
  const result = {
    year,
    seconds: 0,
    pleas: 0,
    pleasChecked: 0,
    changedAnyway: 0,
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
    const id = Symbol()
    let active = null,
      seen = false,
      lastTime = 0
    function close() {
      if (!active) return
      story.credit(active.phrase, active.tokens)
      if (active.tiny && active.tokens != null) {
        result.tokens += active.tokens
        result.measured++
      }
      if (active.plea && active.outcome != null) {
        result.pleasChecked++
        if (active.outcome) result.changedAnyway++
      }
      active = null
    }
    function event({ time, text, usage, reply, images, project }) {
      const date = new Date(time)
      const at = date.getTime()
      if (text !== undefined) {
        if (!text.trim() && !images) return
        const inPeriod = Number.isFinite(at) && (year === 'All time' || year === date.getFullYear())
        if (inPeriod && active?.plea && at >= lastTime && active.outcome == null)
          active.outcome = outcome(text, false)
        close()
        if (!inPeriod) return
        if (!seen) result.sessions++
        seen = true
        result.prompts++
        days.add(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000)
        hours[date.getHours()]++
        active = classify(text)
        active.phrase = story.observe({ text, at, session: id, images, project })
        const item = { at, id: result.prompts, correction: active.correction }
        remember(first, item, 1)
        remember(last, item, -1)
        if (active.correction) result.corrections++
        if (active.tiny) result.tiny++
        if (active.plea) result.pleas++
        result.exact += active.exact
        lastTime = at
      } else if (active) {
        if (reply && active.plea && at >= lastTime && outcome(reply, true)) active.outcome = true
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
      ...story.finish(result.skipped),
      pleasChecked: result.pleasChecked || null,
      changedAnyway: result.pleasChecked ? result.changedAnyway : null,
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
