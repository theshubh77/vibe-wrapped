import { draw } from './scenes.js'
import { durations, starts, slideAt, storySeconds as total } from './timeline.js'
import { repository } from './repository.js'
import { player } from './music.js'

const icon = (path) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + path + '</svg>'
const play = icon('<path d="M6 4L20 12 6 20Z" fill="currentColor"/>')
const pause = icon('<path d="M8 5v14m8-14v14" stroke-width="4"/>')
const replay = icon('<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>')
const volume = icon('<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>')
const muted = icon('<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>')
const left = icon('<path d="M14 5l-7 7 7 7"/>')
const right = icon('<path d="M10 5l7 7-7 7"/>')
const limited = (v, max) => Math.min(max, Math.max(v, 0))

export function mountPlayer(root, scene, autoplay, initial = 0, musicOn = true) {
  const music = player()
  let position = starts[initial],
    playing = false,
    sound = musicOn,
    last = -1,
    origin = 0,
    id,
    drag,
    disposed = false
  const abort = new AbortController()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  root.innerHTML = `<canvas width="720" height="1280" tabindex="0" aria-label="Swipe or use arrow keys to move between slides. Space plays or pauses."></canvas>
  <a class="repo-link" href="${repository}" target="_blank" rel="noopener noreferrer" aria-label="Open Vibe Wrapped on GitHub in a new tab" hidden></a>
  <div class="progression">${scene.slides.map(([name], i) => `<button aria-label="Slide ${i + 1} · ${name}"><i></i></button>`).join('')}</div>
  <div class="transport">
    <button class="toggle"></button><button class="audio"></button>
    <span class="counter"></span>
    <button class="before" aria-label="Previous slide">${left}</button>
    <button class="after" aria-label="Next slide">${right}</button>
  </div><span class="sr" role="status"></span>`
  const get = (q) => root.querySelector(q)
  const bars = [...root.querySelectorAll('.progression button')]
  // A fast tap immediately after a swipe can lose its compatibility click.
  for (const button of root.querySelectorAll('button')) {
    let started
    button.addEventListener(
      'touchstart',
      (e) => {
        started = e.touches.length === 1 ? e.touches[0] : null
      },
      { passive: true },
    )
    button.addEventListener(
      'touchend',
      (e) => {
        const end = e.changedTouches[0]
        if (
          started &&
          end &&
          e.cancelable &&
          Math.hypot(started.clientX - end.clientX, started.clientY - end.clientY) < 10
        ) {
          e.preventDefault()
          button.click()
        }
        started = null
      },
      { passive: false },
    )
  }
  const canvas = get('canvas'),
    ctx = canvas.getContext('2d', { alpha: false })
  const index = () => slideAt(position)
  function button(selector, svg, label) {
    const b = get(selector)
    b.innerHTML = svg
    b.setAttribute('aria-label', label)
    b.title = label
  }
  function controls() {
    button(
      '.toggle',
      playing ? pause : position >= total ? replay : play,
      playing ? 'Pause story' : position >= total ? 'Replay story' : 'Play story',
    )
    button('.audio', sound ? volume : muted, sound ? 'Mute soundtrack' : 'Enable soundtrack')
  }
  function paint(offset = 0) {
    const i = index()
    if (last !== i) {
      last = i
      root.style.color = scene.colors[i][1]
      get('.counter').textContent = '0' + (i + 1) + ' / 0' + bars.length
      get('.sr').textContent = scene.slides[i].join('. ')
      get('.repo-link').hidden = i !== bars.length - 1
      get('.before').disabled = i === 0
      get('.after').disabled = i === bars.length - 1
    }
    bars.forEach((b, j) =>
      b.style.setProperty('--fill', limited((position - starts[j]) / durations[j], 1)),
    )
    ctx.save()
    ctx.translate(offset, 0)
    draw(ctx, scene, i, reduced ? 2.2 : position - starts[i])
    if (offset) {
      const adjacent = i - Math.sign(offset)
      ctx.translate(-Math.sign(offset) * canvas.width, 0)
      draw(ctx, scene, adjacent, 2.2)
    }
    ctx.restore()
  }
  function sync() {
    if (sound && playing) {
      try {
        music.start(position)
      } catch {
        sound = false
      }
    } else music.stop()
    origin = performance.now() - position * 1000
    controls()
  }
  function stop() {
    cancelAnimationFrame(id)
    playing = false
    sync()
  }
  function tick(now) {
    if (!playing) return
    position = limited((now - origin) / 1000, total)
    paint()
    if (position >= total) stop()
    else id = requestAnimationFrame(tick)
  }
  function resume() {
    if (disposed || playing || root.hidden) return
    if (position >= total) position = 0
    playing = true
    sync()
    id = requestAnimationFrame(tick)
  }
  function seek(i) {
    if (i < 0 || i >= bars.length) return
    position = starts[i] + (playing ? 0 : 2.2)
    sync()
    paint()
  }
  function toggle() {
    playing ? stop() : resume()
  }
  get('.toggle').onclick = toggle
  get('.audio').onclick = () => {
    sound = !sound
    sync()
  }
  get('.before').onclick = () => seek(index() - 1)
  get('.after').onclick = () => seek(index() + 1)
  bars.forEach((b, i) => (b.onclick = () => seek(i)))
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, y: e.clientY, playing }
    stop()
  }
  canvas.onpointermove = (e) => {
    if (!drag || !e.isPrimary) return
    const dx = e.clientX - drag.x
    if (index() - Math.sign(dx) < 0 || index() - Math.sign(dx) >= bars.length) return
    paint(Math.sign(dx) * limited(Math.abs(dx) / canvas.clientWidth, 1) * canvas.width)
  }
  function end(e) {
    if (!drag || !e.isPrimary) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    const wasPlaying = drag.playing
    drag = null
    paint()
    if (e.type !== 'pointercancel' && Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
      seek(index() - Math.sign(dx))
    } else if (e.type === 'pointerup' && Math.hypot(dx, dy) < 10) {
      const frac = (e.clientX - canvas.getBoundingClientRect().left) / canvas.clientWidth
      if (frac < 0.27) seek(index() - 1)
      else if (frac > 0.73) seek(index() + 1)
      else {
        if (!wasPlaying) resume()
        return
      }
    }
    if (wasPlaying) resume()
  }
  canvas.onpointerup = end
  canvas.onpointercancel = end
  document.addEventListener(
    'keydown',
    (e) => {
      if (root.hidden || document.querySelector('dialog[open]') || e.altKey || e.metaKey || e.ctrlKey)
        return
      if (e.key === 'ArrowRight') seek(index() + 1)
      else if (e.key === 'ArrowLeft') seek(index() - 1)
      else if (e.key === ' ' && e.target.tagName !== 'BUTTON') {
        e.preventDefault()
        toggle()
      }
    },
    { signal: abort.signal },
  )
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden && playing) stop()
    },
    { signal: abort.signal },
  )
  controls()
  if (autoplay && !reduced) resume()
  else position += 2.2
  paint()
  return {
    stop,
    resume,
    get sound() {
      return sound
    },
    dispose() {
      disposed = true
      stop()
      music.dispose()
      abort.abort()
    },
  }
}
