import { phrases, storyValues } from './story-stats.js'
import { prompt as agentPrompt, parseReport } from './import.js'
import { poster, render, matchup, themes, stats } from './poster.js'
import {
  cast,
  order,
  titles,
  sampleData,
  why,
  caption,
  recapYear,
  scopeScore,
  scope,
  modes,
  code,
  readCode,
  compare,
  pick,
  metrics,
  scores,
  fmt,
  clock,
} from './profile.js'
import { glyph, star } from './art.js'
import { portraits } from './pixels.js'
import { prepare } from './scenes.js'
import { durations, storySeconds } from './timeline.js'
import { mountPlayer } from './player.js'
import { mountDeck } from './deck.js'
const $ = (id) => document.getElementById(id)
const year = new Date().getFullYear()
const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches
const icon = (path) => '<svg aria-hidden="true" viewBox="0 0 24 24">' + path + '</svg>'
const arrow = icon('<path d="M3 12h17m-7-7 7 7-7 7"/>')
const play = icon('<path fill="currentColor" d="M6 4v16l14-8z"/>')
const picture = icon(
  '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.5"/><path d="m4 18 5-5 3 3 4-5 5 6"/>',
)
const down = icon('<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>')
const share = icon(
  '<circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><circle cx="5" cy="12" r="3"/><path d="m8 11 7-4m-7 6 7 4"/>',
)
const copy = icon('<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>')
const pencil = icon('<path d="M4 16 17 3l4 4-13 13-5 1 1-5ZM14 6l4 4"/>')
const modal = $('modal')
const names = { claude: 'Claude Code', codex: 'Codex', gemini: 'Gemini CLI' }
if (location.protocol !== 'file:' && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) {
  window.va =
    window.va ||
    function () {
      ;(window.vaq = window.vaq || []).push(arguments)
    }
  const insights = document.createElement('script')
  insights.defer = true
  insights.src = '/_vercel/insights/script.js'
  document.head.append(insights)
}
let controller,
  job,
  rev = 0,
  pendingCode = ''
document.querySelectorAll('.spark').forEach((el) => (el.innerHTML = glyph(star)))
const deck = mountDeck(() => demo())
document.querySelector('.rail').innerHTML = order
  .map(
    (i) =>
      `<button style="--color:${cast[i][1]}"><img src="${portraits[i]}" alt=""><b>${titles[i]} ${arrow}</b></button>`,
  )
  .join('')
document.querySelectorAll('.rail button').forEach(
  (b, i) =>
    (b.onclick = () => {
      deck.select(i)
      demo()
    }),
)
function demo(story = false, mode = 0) {
  report({ ...sampleData[order[deck.current]], demo: true }, true, story, mode)
}
document.querySelectorAll('.mode-demos button').forEach((button, i) => {
  button.insertAdjacentHTML('beforeend', arrow)
  button.setAttribute('aria-label', 'Preview ' + modes[i] + ' with demo data')
  button.onclick = () => demo(false, i)
})
document.querySelectorAll('[data-copy]').forEach((button) => {
  const source = $(button.dataset.copy)
  button.insertAdjacentHTML('afterbegin', copy)
  button.onclick = async () => {
    try {
      const text = source.textContent.trim()
      await navigator.clipboard.writeText(source.id === 'commands' ? text : text.replace(/\s+/g, ' '))
      toast(
        source.id === 'commands'
          ? 'Clone commands copied.'
          : 'Prompt copied. Paste it into your coding agent.',
      )
    } catch {
      const selection = window.getSelection()
      selection.selectAllChildren(source)
      toast('Text selected. Use your device’s Copy command.')
    }
  }
})
$('start').onclick = $('bottom').onclick = $('guide-import').onclick = choose
$('demo').onclick = () => demo(true)
$('privacy').onclick = () =>
  show(
    'Your chats stay yours.',
    `<p>Vibe Wrapped builds your recap here in your browser. It has no accounts or external API calls, and local runs include no analytics. The hosted demo on Vercel uses cookieless Vercel Web Analytics for page views. Your coding agent’s privacy settings still apply.</p><p>Paste only totals. Add a handle or a project highlight if you want it on the post. A challenge code holds one score, your character, the time period and any demo or partial flags.</p><button id="got" class="btn primary full">Got it</button>`,
  )
let noticeTimer
function toast(text) {
  $('notice').textContent = text
  $('notice').hidden = false
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => ($('notice').hidden = true), 3200)
}
function show(title, body, mode = '') {
  controller?.stop()
  modal.className = mode
  $('content').innerHTML = '<h2 id="heading" tabindex="-1">' + title + '</h2>' + body
  if (!modal.open) modal.showModal()
  $('heading').focus({ preventScroll: true })
  modal.scrollTop = 0
}
$('close').onclick = () => modal.close()
modal.onclick = (e) => {
  if (e.target === modal && !modal.classList.contains('busy')) modal.close()
}
modal.oncancel = (e) => {
  if (modal.classList.contains('busy')) e.preventDefault()
}
$('how').onclick = () => {
  if (!$('home').hidden) {
    $('guide-title').focus({ preventScroll: true })
    $('guide').scrollIntoView()
    return
  }
  show(
    'How it works',
    `
 <ol>
  <li><strong>Copy the prompt</strong><p>Your coding agent checks every project, archive and date it can access. Its privacy settings apply.</p></li>
  <li><strong>Paste the JSON</strong><p>Bring back just the numbers. Vibe Wrapped checks them in your browser.</p></li>
  <li><strong>Reveal your card</strong><p>Pick a win, own the roast or put a streak on the line. Save your card, a ${storySeconds}-second story or ${durations.length} slides.</p></li>
 </ol>
 <details><summary>How accurate are the numbers?</summary>
 <p>Your agent interprets the conversations it can access. The optional built-in scanner uses English phrases. Argument time counts agent activity following corrections like “try again,” with gaps capped at five minutes. Tiny fixes are short requests about things like CSS, labels, or typos. We add reported tokens for those turns, excluding cached reads when available. Missing usage can undercount the total.</p>
 <p>“Don’t change anything else” includes similar requests. We count each request once if AI made an unrelated edit anyway. If only some outcomes can be verified, the second number shows how many of those checked had extra edits.</p></details>
 <button class="btn primary full" id="got">Got it</button>`,
  )
}
modal.addEventListener('click', (e) => {
  if (e.target.id === 'got') modal.close()
})
async function api(route, params = {}) {
  const response = await fetch('/api/' + route, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  })
  if (!response.ok)
    throw new Error(
      response.status === 409
        ? 'A scan is already running. Please wait a moment and try again.'
        : 'Start the local app with node start.mjs and open the link printed in your terminal.',
    )
  return response.json()
}
function failed(error) {
  show(
    'Couldn’t scan this device',
    '<p id="reason"></p><button id="retry" class="btn primary full">Try again</button>',
  )
  $('reason').textContent = error.message
  $('retry').onclick = choose
}
async function scanLocal() {
  show('Looking for saved chats…', '<p>Checking local session folders.</p>', 'busy')
  let flags
  try {
    flags = await api('sources')
  } catch (err) {
    return failed(err)
  }
  const ids = Object.keys(names)
  const found = ids.some((id) => flags[id])
  show(
    found ? 'Who was on your team?' : 'No histories found',
    `
  <p>${found ? 'Choose which local histories to scan. Your conversations stay on this device.' : 'Run this app on the computer where you use one of these coding agents.'}</p>
  <form id="picker">
   ${ids
     .map(
       (id) => `<label class="source">${$(id)
         .outerHTML.replace('id="' + id + '"', '')
         .replaceAll('id="', 'id="picker-')
         .replaceAll('#knot', '#picker-knot')
         .replace('url(#g)', 'url(#picker-g)')}
    ${names[id]}${flags[id] ? '<input type="checkbox" checked name="agent" value="' + id + '">' : '<small>Not found</small>'}</label>`,
     )
     .join('')}
   ${
     found
       ? `<label class="period">Time period<select name="year">${Array.from({ length: year - 2022 }, (_, i) => '<option>' + (year - i) + '</option>').join('')}<option selected>All time</option></select></label>
   <button class="btn primary full" type="submit" id="generate">Generate my Wrapped ${arrow}</button>`
       : '<button type="button" class="btn primary full" id="noDemo">Watch demo ' + arrow + '</button>'
   }
  </form>
  <details><summary>Where do you look?</summary><p>Codex sessions and archives in <code>~/.codex</code>, Claude Code projects in <code>~/.claude/projects</code>, and Gemini CLI chat logs in <code>~/.gemini/tmp</code>. Only saved conversations count.</p></details>`,
  )
  if (!found) {
    $('noDemo').onclick = () => demo(true)
    return
  }
  if (pendingCode) $('picker').elements.year.value = String(readCode(pendingCode).year)
  $('picker').onchange = () => ($('generate').disabled = !document.querySelector('input:checked'))
  $('picker').onsubmit = async (e) => {
    e.preventDefault()
    const form = new FormData(e.target)
    const period = form.get('year')
    show(
      'Counting second opinions…',
      '<div class="meter"></div><p>Reading your local sessions. Large histories can take a minute.</p>',
      'busy',
    )
    try {
      const data = await api('wrap', { year: Number(period) || period, agents: form.getAll('agent') })
      if (data.prompts) return report(data, false)
      show(
        'No prompts found',
        `<p>We couldn’t find any supported messages in that selection. Try another agent or a different time period.</p>
     <button class="btn primary full" id="again">Change selection</button><button class="text-btn" id="emptyDemo">Watch demo</button>`,
      )
      $('again').onclick = scanLocal
      $('emptyDemo').onclick = () => demo(true)
    } catch (err) {
      failed(err)
    }
  }
}
modal.addEventListener('close', () => {
  if (!modal.open) {
    job?.abort()
    pendingCode = ''
  }
})
function saveFile(file) {
  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url
  a.download = file.name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}
function home() {
  controller?.dispose()
  controller = null
  rev++
  $('home').hidden = false
  $('preview').hidden = false
  $('report').hidden = true
  $('report').replaceChildren()
  $('join').hidden = false
  $('collection').hidden = false
  $('demo').focus({ preventScroll: true })
}
window.addEventListener('popstate', () => {
  if (!$('report').hidden) home()
})
$('join').onclick = () => {
  show(
    'Someone called you out?',
    `<p>Paste their code, then add your stats. You’ll get a side-by-side card to send back.</p>
 <form id="join-form"><label>Friend’s code<input id="their-code" spellcheck="false" placeholder="VW-4S-38" maxlength="40" required></label><p id="badcode" role="alert"></p>
 <button class="btn primary full">Continue ${arrow}</button></form>`,
  )
  $('join-form').onsubmit = (e) => {
    e.preventDefault()
    try {
      const str = $('their-code').value.trim().toUpperCase()
      const friend = readCode(str)
      pendingCode = str
      if (friend.demo) report(sampleData[friend.persona === 4 ? 3 : 4], true)
      else choose()
    } catch (err) {
      $('badcode').textContent = err.message
    }
  }
}
function choose() {
  show(
    'Find your card',
    `<p>Eight cards. One’s yours. Let your coding chats decide.</p>
 <div class="importer">
 <strong>1. Send this to your coding agent</strong>
 <p id="request-period">It checks every project, date and archive your agent can access.</p>
 <button id="prompt" class="btn primary full">${copy} Copy prompt</button>
 <details id="instructions"><summary>Read the prompt</summary><textarea id="task" aria-label="Agent prompt" readonly rows="7"></textarea></details>
 <strong>2. Bring back just the numbers</strong>
 <textarea id="json" spellcheck="false" rows="4" aria-label="JSON from your agent" placeholder="Paste the JSON summary here"></textarea>
 <div class="file-row"><button id="openfile">Choose JSON file</button><span>Processed in your browser</span></div>
 <input type="file" id="file" accept=".json,application/json" hidden>
 <p role="alert" id="issue"></p>
 <button id="import" class="btn primary full">Generate my Wrapped ${arrow}</button>
 <button id="localScan" class="text-btn">Use the built-in scanner instead</button>
 </div>`,
  )
  $('task').value = agentPrompt
  if (pendingCode) {
    const friend = readCode(pendingCode)
    $('heading').textContent = 'Match their ' + metrics[friend.metric][0].toLowerCase()
    if (friend.year !== 'All time') {
      $('task').value = agentPrompt
        .replace('and dates', 'during ' + friend.year + ' only')
        .replace('recent activity or year', 'recent activity')
        .replace('"year": "All time"', '"year": ' + friend.year)
      $('request-period').textContent = 'Ask your agent to analyze all projects for ' + friend.year + '.'
    }
  }
  $('prompt').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('task').value)
      $('prompt').textContent = 'Prompt copied ✓'
    } catch {
      $('instructions').open = true
      $('task').select()
    }
  }
  $('openfile').onclick = () => $('file').click()
  $('file').onchange = async () => {
    const file = $('file').files[0]
    if (!file) return
    $('json').value = ''
    try {
      if (file.size > 16384) throw Error()
      $('json').value = await file.text()
      $('issue').textContent = ''
    } catch {
      $('issue').textContent = 'Choose a readable summary JSON under 16 KB.'
    }
  }
  $('import').onclick = () => {
    try {
      report(parseReport($('json').value), false)
    } catch (err) {
      $('issue').textContent = err.message
      $('json').focus()
    }
  }
  $('localScan').onclick = scanLocal
}
if (location.hash === '#import') {
  api('import')
    .then((data) => report(parseReport(JSON.stringify(data)), false))
    .catch(choose)
}
function breakdown(d) {
  const check = scopeScore(d)
  const explanation = !d.pleas
    ? 'No requests to leave the rest alone.'
    : !check
      ? 'Outcome unknown. Run the latest agent prompt to check for extra edits.'
      : (check.complete
          ? 'All ' + fmt(d.pleas) + ' checked.'
          : fmt(check.checked) + ' of ' + fmt(d.pleas) + ' checked.') +
        ' Each request counts once, even if AI changed several unrelated files.'
  const rows = [
    ['Human prompts', fmt(d.prompts)],
    ['Coding sessions', fmt(d.sessions)],
    ['Projects', d.projects],
    ['Active days', d.days],
    ['Best streak', d.streak == null ? null : d.streak + ' days'],
    ['Peak local hour', clock(d.hour)],
    ['Bugs fixed', d.bugsFixed],
    ['Features finished', d.features],
    ['Corrections', d.corrections],
    ...(d.first100Corrections != null
      ? [['Corrections in first vs. last 100', d.first100Corrections + ' → ' + d.last100Corrections]]
      : []),
    ['Estimated debate time', stats(d)[0][1]],
    ['Tiny fixes', d.tiny],
    ['Most expensive sentence (paraphrased)', phrases[d.expensivePhrase]?.[0]],
    ['Measured requests for that phrase', d.expensivePhraseCount],
    ['Tokens for those requests', d.expensivePhraseTokens == null ? null : fmt(d.expensivePhraseTokens)],
    ['Screenshots sent', d.screenshots],
    ['Projects started at least 30 days ago', d.projectsStarted],
    ['No recorded return', d.neverRevisited],
    ['Tokens on tiny fixes', d.tokens == null ? null : fmt(d.tokens)],
    ['Exact “please don’t change anything else”', d.exact],
  ]
  show(
    'Why this card?',
    `<p>${why(d)}</p><p>${cast[d.persona][3]}</p>
 <div class="plea-pair">
   <div><b>${fmt(d.pleas)}×</b><span>“Don’t change anything else”</span></div>
   <div><b>${check?.value ?? '—'}</b><span>AI changed more anyway</span></div>
 </div>
 <p class="note">${explanation}</p>
 <div class="breakdown">${rows.map(([key, value]) => `<div><span>${key}</span><b>${value ?? '-'}</b></div>`).join('')}</div>
 <p>${scope(d)} · Dashes mean unavailable. ${d.measured != null ? 'Usage totals cover ' + d.measured + ' of ' + d.tiny + ' tiny fixes.' : ''} Time and intent are estimates. Wins depend on evidence in the history.</p>
 <button id="got" class="btn primary full">Done</button>`,
  )
}
function personalize(d, update) {
  show(
    'Make it yours',
    `<p>What did you build, and who uses it? One line is plenty. Only add details you want to share.</p>
 <form id="custom"><label>Handle <small>Card and story</small><input id="handle" type="text" maxlength="19" pattern="@?[a-zA-Z0-9_.]{1,18}" title="Up to 18 letters, digits, dots or underscores" placeholder="@yourname"></label>
 <label>Your proudest build <small>Highlights only</small><input id="win" maxlength="58" placeholder="I built a bus tracker my dad checks every day."></label>
 <div class="field">Card border <small>Card only</small></div>
 <div class="colors">${themes.map(([color, name], i) => `<button type="button" aria-label="${name}" aria-pressed="${i === d.theme}" style="--color:${color}"></button>`).join('')}
 <button type="button" id="reset">Default</button></div>
 <button type="submit" class="btn primary full">Update preview</button>
 </form>`,
  )
  $('handle').value = d.handle ? '@' + d.handle : ''
  $('win').value = d.win || ''
  let selected = d.theme
  const swatches = document.querySelectorAll('.colors button:not(#reset)')
  function pickColor(i) {
    selected = i
    swatches.forEach((b, j) => b.setAttribute('aria-pressed', i === j))
  }
  swatches.forEach((b, i) => (b.onclick = () => pickColor(i)))
  $('reset').onclick = () => pickColor(undefined)
  $('custom').onsubmit = (e) => {
    e.preventDefault()
    const win = $('win')
      .value.replace(/[\p{Cc}\p{Cf}]/gu, '')
      .trim()
      .replace(/\s+/g, ' ')
    if (win && win !== d.win) d.mode = 0
    d.handle = $('handle').value.trim().replace(/^@/, '')
    d.win = win
    d.theme = selected
    modal.close()
    update()
  }
}
function contest(d, provided = '') {
  show(
    'Compare cards',
    `<p>One stat. Same time period. Paste a friend’s code to see how close it is.</p>
 <form id="contest"><label>Friend’s code<input id="rival" spellcheck="false" autocapitalize="characters" autocomplete="off" placeholder="VW-4S-38" required maxlength="40"></label>
 <p id="badcode" role="alert"></p><button class="btn primary full">Compare ${arrow}</button></form>
 ${d.demo ? '<button id="example" class="text-btn">Try a demo matchup</button>' : ''}`,
  )
  if (d.demo)
    $('example').onclick = () => {
      $('rival').value = code({ ...sampleData[d.persona === 4 ? 3 : 4], demo: true, metric: pick(d) })
      $('contest').requestSubmit()
    }
  $('contest').onsubmit = (e) => {
    e.preventDefault()
    let result
    try {
      result = compare(d, $('rival').value)
    } catch (err) {
      $('badcode').textContent = err.message
      return
    }
    const svg = matchup(d, result)
    show(
      result.difference === 0
        ? 'A photo finish.'
        : result.difference === 1
          ? 'One apart!'
          : 'Head to head',
      `<div id="duel">${svg}</div>
   <p class="note">Based on self-reported totals.${result.other.partial || d.partial ? ' At least one history is partial.' : ''}</p>
   <button class="btn primary full" id="opponent">${down} Save matchup</button><button id="again" class="text-btn">Compare another card</button>`,
    )
    $('again').onclick = () => contest(d)
    $('opponent').onclick = async () => {
      const b = $('opponent')
      b.disabled = true
      try {
        saveFile(
          new File([await render(d, null, svg)], 'vibe-wrapped-matchup.png', { type: 'image/png' }),
        )
        modal.close()
      } catch {
        b.textContent = 'Try saving again'
      } finally {
        b.disabled = false
      }
    }
  }
  if (provided) {
    $('rival').value = provided
    $('contest').requestSubmit()
  }
}
async function report(input, isDemo, initialStory = false, initialMode = 0) {
  const provided = pendingCode
  pendingCode = ''
  const run = ++rev
  modal.close()
  controller?.dispose()
  controller = null
  if (!$('home').hidden) history.pushState({}, '', '#wrapped')
  $('home').hidden = true
  $('preview').hidden = true
  $('join').hidden = true
  $('collection').hidden = true
  const el = $('report')
  el.hidden = false
  const data = {
    ...input,
    demo: isDemo,
    mode: initialMode,
    partial: Boolean(input.partial || input.skipped),
  }
  const values = storyValues(data)
  let story = initialStory,
    scene,
    theme,
    load = 0,
    captionIndex = 0,
    captionDrafts,
    muted = false
  const cache = new Map()
  el.innerHTML = `<section class="recap">
 <div class="kicker"><button id="return">${arrow} Back</button><span>${recapYear(data)}</span></div>
 <h2 tabindex="-1">${titles[data.persona]}</h2>
 <p class="intro">${why(data)}</p>
 <button id="why">Why this card?</button>
 <div class="modes" role="group" aria-label="What to share">${modes.map((m) => '<button>' + m + '</button>').join('')}</div>
 <div id="details"></div>
 <div class="actions">
 <button class="btn primary" id="save" disabled></button>
 <button class="btn secondary" id="share" disabled>${share} Share</button>
 </div>
 <div class="under"><button id="restart">${isDemo ? 'Get my Wrapped' : 'New Wrapped'} ${arrow}</button><button id="compare">Compare cards</button></div>
 ${data.partial ? '<p class="warning">Partial history · Your agent could only verify some history.</p>' : ''}
 ${data.skipped ? '<p class="warning">' + data.skipped + ' unreadable entries. This recap may be incomplete.</p>' : ''}
 ${data.measured < data.tiny ? '<p class="warning">Usage totals cover ' + data.measured + ' of ' + data.tiny + ' tiny fixes.</p>' : ''}
 </section>
 <div class="stage"><div class="switcher" role="group" aria-label="Preview format">
 <button id="photo">${picture} Card</button>
 <button id="story">${play} Story <small>0:${storySeconds}</small></button>
 </div><div id="reel" hidden></div><div class="finished"></div>
 <span class="hint" hidden>Swipe or use the arrow keys</span></div>`
  $('return').onclick = () => history.back()
  $('restart').onclick = choose
  $('why').onclick = () => breakdown(data)
  $('compare').onclick = () => contest(data)
  window.scrollTo({ top: 0, behavior: 'instant' })
  el.querySelector('h2').focus({ preventScroll: true })
  function format(next, playStory = true) {
    story = next
    $('story').setAttribute('aria-pressed', next)
    $('photo').setAttribute('aria-pressed', !next)
    $('reel').hidden = !next
    el.querySelector('.finished').hidden = next
    el.querySelector('.hint').hidden = !next
    $('save').innerHTML = down + (next ? ' Save video' : ' Save card')
    if (next && playStory) controller?.resume()
    else controller?.stop()
  }
  $('story').onclick = () => format(true)
  $('photo').onclick = () => format(false)
  const tabs = el.querySelectorAll('.modes button')
  tabs.forEach(
    (b, i) =>
      (b.onclick = () => {
        if (data.mode !== i) {
          data.mode = i
          update()
        }
      }),
  )
  async function update() {
    const version = ++load
    $('save').disabled = $('share').disabled = true
    cache.clear()
    if (controller) muted = !controller.sound
    controller?.dispose()
    controller = null
    scene = null
    theme = data.theme
    captionDrafts = [caption(data, isDemo), caption(data, isDemo, true)]
    const card = el.querySelector('.finished')
    card.innerHTML = poster(data, theme)
    if (motion)
      card.animate([{ transform: 'translateY(6px) rotate(-1deg)' }, { transform: 'none' }], {
        duration: 260,
      })
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', data.mode === i))
    $('details').innerHTML =
      (data.mode === 2
        ? `
    <div class="choose-score"><select id="metric" aria-label="Challenge stat">${Object.keys(scores(data))
      .map((m) => `<option value="${m}">${metrics[m][0]}</option>`)
      .join('')}</select>
     <button id="challenge-code" title="Copy challenge code">${code(data)} ${copy}</button></div>
    <p>Pick a stat. Send the code. Ask a friend to open Compare cards and send the result back.</p>`
        : `<p>${data.mode === 0 ? (data.win ? 'Your build gets the first slide. Give it a quick read before you share.' : 'Add a line about what you built and who uses it.') : 'For everyone who’s ever asked AI to undo its own fix.'}</p>`) +
      `<button id="personalize">${pencil} ${data.mode ? 'Personalize' : 'Add your proudest build'}</button>`
    $('personalize').onclick = () => personalize(data, update)
    if (data.mode === 2) {
      $('metric').value = pick(data)
      $('metric').onchange = (e) => {
        data.metric = e.target.value
        update()
      }
      $('challenge-code').onclick = async () => {
        try {
          await navigator.clipboard.writeText(code(data))
          toast('Challenge code copied.')
        } catch {
          show('Your challenge code', '<input id="plain" readonly>')
          $('plain').value = code(data)
          $('plain').select()
        }
      }
    }
    format(story, false)
    try {
      const next = await prepare({ ...data }, values)
      if (version !== load || run !== rev) return
      scene = next
      controller = mountPlayer($('reel'), scene, story && !modal.open, 0, !muted)
      $('story').disabled = false
    } catch (err) {
      if (version !== load || run !== rev) return
      console.error(err)
      scene = null
      format(false)
      $('story').disabled = true
      toast('Story unavailable. Your card is ready.')
    }
    $('save').disabled = $('share').disabled = false
  }
  await update()
  if (run !== rev) return
  if (provided) contest(data, provided)
  const canShare = (file) => navigator.canShare?.({ files: [file] })
  const mode = () => (story ? 'video' : 'poster')

  async function generate(type, sharing = false) {
    const music = controller?.sound
    const key = type + (type === 'poster' ? theme : music)
    const abort = new AbortController()
    job = abort
    let file = cache.get(key)
    const label = type === 'video' ? 'video' : type === 'poster' ? 'card' : 'carousel'
    try {
      if (!file) {
        show(
          type === 'video' ? 'Putting your story together…' : 'Making your ' + label + '…',
          `<p>${type === 'video' ? storySeconds + ' seconds · 9:16 · ' + (music ? '8-bit music' : 'Muted') : type === 'poster' ? 'Full-resolution PNG' : durations.length + ' numbered PNG slides'}</p>
       <progress id="progress" max="100" value="0"></progress><p id="percent" role="status">Starting…</p>
       <button id="cancel" class="btn secondary full">Cancel</button>`,
        )
        $('cancel').onclick = () => modal.close()
        const progress = (v) => {
          if (!$('progress')) return
          $('progress').value = Math.round(v * 100)
          $('percent').textContent = Math.round(v * 100) + '% · Keep this tab open'
        }
        let blob
        if (type === 'poster') blob = await render(data, theme)
        else {
          const { carousel, videoFile } = await import('./export.js')
          blob =
            type === 'video'
              ? await videoFile(scene, music, progress, abort.signal)
              : await carousel(scene, progress, abort.signal)
        }
        if (abort.signal.aborted || run !== rev || !modal.open) return
        const ext = blob.type.split('/')[1]
        file = new File(
          [blob],
          'vibe-wrapped-' +
            String(data.year).toLowerCase().replace(' ', '-') +
            (isDemo ? '-demo' : '') +
            '.' +
            ext,
          { type: blob.type },
        )
        cache.set(key, file)
      }
      if (sharing && canShare(file)) {
        show(
          'Ready to share',
          `<p>${file.name} · ${(file.size / 1e6).toFixed(1)} MB</p>
        <button class="btn primary full" id="send">${share} Share ${label}</button><button class="text-btn" id="keep">Download instead</button>`,
        )
        $('send').onclick = async () => {
          try {
            await navigator.share({
              files: [file],
              title: 'Vibe Wrapped',
              text: captionDrafts[captionIndex],
            })
            modal.close()
          } catch (e) {
            if (e.name !== 'AbortError') $('keep').click()
          }
        }
        $('keep').onclick = () => {
          saveFile(file)
          modal.close()
        }
      } else {
        saveFile(file)
        modal.close()
        toast(
          type === 'carousel'
            ? durations.length + ' slides saved in posting order.'
            : file.type.split('/')[1].toUpperCase() + ' ready to post.',
        )
      }
    } catch (e) {
      if (abort.signal.aborted || run !== rev) return
      console.error(e)
      show(
        'Couldn’t save the ' + label,
        `<p>Try a browser with video encoding support, or download the story as individual slides.</p><button class="btn primary full" id="fallback">${down} Save ${type === 'carousel' || !scene ? 'poster' : 'carousel'}</button>`,
      )
      $('fallback').onclick = () => generate(type === 'carousel' || !scene ? 'poster' : 'carousel')
    } finally {
      if (job === abort) job = null
    }
  }
  $('save').onclick = () => generate(mode())
  $('share').onclick = () => {
    const native = navigator.share && navigator.canShare
    show(
      'Share your Wrapped',
      `<p>${data.mode === 2 ? 'Send your code to the friend most likely to demand a rematch.' : data.mode === 1 ? 'How much does the group chat need to know? Edit either caption.' : 'Which part are you proudest of? Put it in the first line.'}</p>
   <div class="caption-options">
    <div class="switcher" role="group" aria-label="Caption length">
      <button>Full story</button><button>Quick post</button>
    </div>
    <span id="length" aria-label="Character count"></span>
   </div>
   <textarea id="caption" aria-label="Social caption" rows="7"></textarea>
   <button id="copy" class="btn primary full">${copy} Copy caption</button>
   <div class="formats">
    ${
      scene
        ? `<button id="videoChoice">${play} ${native ? 'Share' : 'Save'} video <small>9:16 · ${storySeconds}s · ${controller.sound ? '8-bit music' : 'Muted'}</small></button>
    <button id="slidesChoice">${picture} Save carousel <small>${durations.length} PNGs · ZIP</small></button>`
        : ''
    }
    <button id="posterChoice">${down} ${native ? 'Share' : 'Save'} card <small>PNG</small></button></div>`,
    )
    const choices = document.querySelectorAll('.caption-options button')
    const countCharacters = () => {
      $('length').textContent = [...$('caption').value].length + ' chars'
      $('copy').textContent = 'Copy caption'
    }
    function pickCaption(index) {
      captionIndex = index
      choices.forEach((button, i) => button.setAttribute('aria-pressed', index === i))
      $('caption').value = captionDrafts[index]
      countCharacters()
    }
    choices.forEach((button, i) => (button.onclick = () => pickCaption(i)))
    pickCaption(captionIndex)
    $('caption').oninput = (e) => {
      captionDrafts[captionIndex] = e.target.value
      countCharacters()
    }
    $('copy').onclick = async () => {
      try {
        await navigator.clipboard.writeText(captionDrafts[captionIndex])
        $('copy').textContent = 'Caption copied ✓'
      } catch {
        $('caption').select()
        $('copy').textContent = 'Press Ctrl/Cmd + C'
      }
    }
    if (scene) {
      $('videoChoice').onclick = () => generate('video', native)
      $('slidesChoice').onclick = () => generate('carousel')
    }
    $('posterChoice').onclick = () => generate('poster', native)
  }
}
