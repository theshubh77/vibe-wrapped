// Only the safe category ID leaves the scanner. Ignore compound requests
// rather than attributing a whole turn's usage to multiple sentences.
const intents = {
  polish:
    /\b(?:make (?:it|this|the \w+) (?:look )?(?:better|prettier|nicer|modern)|improve (?:the )?(?:design|ui))\b/,
  fix: /\b(?:fix (?:it|this|the (?:bug|error))|debug (?:this|it))\b/,
  retry: /\b(?:try again|give it another go)\b/,
  continue: /^(?:please )?(?:go ahead|continue|keep going|proceed)[.!, ]*$/,
  mobile: /\b(?:make (?:it|this|the \w+) (?:responsive|mobile[- ]friendly)|optimi[sz]e for mobile)\b/,
  speed: /\b(?:make (?:it|this|the \w+) faster|improve performance)\b/,
  refactor: /\b(?:clean (?:this|it) up|refactor (?:this|it))\b/,
  build:
    /\b(?:build|create|make|start) (?:me )?(?:a |an )?(?:new )?(?:\w+ ){0,3}(?:app|website|project|game|tool)\b/,
  tests: /\bfix (?:the )?(?:failing )?tests?\b/,
  undo: /\b(?:put it back|undo (?:this|that)|revert (?:it|that|this))\b/,
}

function classifyPhrase(text) {
  if (text.length > 200) return
  const matches = Object.keys(intents).filter((id) => intents[id].test(text))
  return matches.length === 1 ? matches[0] : undefined
}

// Inspect attachment descriptors only. Inline image data never needs decoding.
export function screenshotCount(message, content, text) {
  const blocks = Array.isArray(content)
    ? content.filter(
        (b) =>
          b?.type === 'image' ||
          b?.type === 'input_image' ||
          b?.inlineData?.mimeType?.startsWith('image/'),
      )
    : []
  const refs = [message.local_images, message.images].filter(Array.isArray)
  const files = refs.some((list) => list.length) ? refs.flat() : blocks
  if (!files.length) return refs.length ? 0 : undefined
  const isScreen = /(?:screen[ _-]?(?:shot|capture)|snip(?:ping tool)?[ _-])/i
  const names = files.map((file) =>
    typeof file === 'string'
      ? file
      : (file?.filename ??
        file?.name ??
        file?.path ??
        file?.source?.filename ??
        file?.displayName ??
        ''),
  )
  // Screen captures with generic clipboard names require an explicit cue.
  const matched = new Set()
  for (const name of names) {
    if (typeof name === 'string' && name.length < 1000 && isScreen.test(name.split(/[\\/]/).at(-1)))
      matched.add(name)
  }
  if (files.length === 1 && isScreen.test(text)) return 1
  return matched.size || null
}

export function createStoryStats(year) {
  const phrases = new Map()
  const projects = new Map()
  const cutoff = Math.min(
    Date.now(),
    year === 'All time' ? Infinity : new Date(year + 1, 0, 1).getTime(),
  )
  let screenshots = 0,
    known = true,
    projectCoverage = true

  function observe({ text, at, session, project, images }) {
    if (images == null) known = false
    else screenshots += images
    const phrase = classifyPhrase(text.toLowerCase().replace(/\s+/g, ' ').trim())
    if (typeof project !== 'string' || !project.trim()) {
      projectCoverage = false
      return phrase
    }
    const key = project
      .replace(/\\/g, '/')
      .replace(/\/+$/, '')
      .replace(/^[a-z]:.*/i, (s) => s.toLowerCase())
    const date = new Date(at).toDateString()
    const info = projects.get(key)
    if (!info) projects.set(key, { at, date, session, start: phrase === 'build', returned: false })
    else {
      if (info.session !== session || info.date !== date) info.returned = true
      if (at < info.at) {
        info.at = at
        info.start = phrase === 'build'
      }
    }
    return phrase
  }

  function credit(phrase, tokens) {
    if (!phrase || tokens == null) return
    const item = phrases.get(phrase) ?? { count: 0, tokens: 0 }
    item.count++
    item.tokens += tokens
    phrases.set(phrase, item)
  }
  function finish(skipped) {
    const [expensivePhrase, best] =
      [...phrases].sort((a, b) => b[1].tokens - a[1].tokens || a[0].localeCompare(b[0]))[0] ?? []
    const starts = [...projects.values()].filter((p) => p.start && cutoff - p.at >= 30 * 86400000)
    const eligible = projectCoverage && !skipped && starts.length > 0
    return {
      expensivePhrase: best?.tokens ? expensivePhrase : null,
      expensivePhraseCount: best?.tokens ? best.count : null,
      expensivePhraseTokens: best?.tokens || null,
      screenshots: screenshots || (known && !skipped ? 0 : null),
      projectsStarted: eligible ? starts.length : null,
      neverRevisited: eligible ? starts.filter((p) => !p.returned).length : null,
    }
  }
  return { observe, credit, finish }
}
