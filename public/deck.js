import { order, sampleData, titles } from './profile.js'
import { poster } from './poster.js'
import { strips, frameCount } from './sprites.js'

const poses = [
  'translate(0, 0) rotate(5deg)',
  'translate(-3%, 0) rotate(-4deg)',
  'translate(-7%, 1%) rotate(-12deg)',
]
const wrap = (i) => (i + order.length) % order.length
const clamp = (value) => Math.max(-1, Math.min(1, value))

// Keep the neighbors in the deck. On a swipe the top card goes behind the new
// face rather than changing its illustration in the middle of a movement.
export function mountDeck(open) {
  const stack = document.getElementById('stack')
  const pile = stack.querySelector('.pile')
  const hit = stack.querySelector('.open-story')
  const page = document.getElementById('page')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let current = 0,
    drag,
    ignoreClick = false,
    visible = false,
    timer,
    tick = 0
  const cards = order.map((id) => {
    const card = document.createElement('div')
    card.className = 'deck-card'
    card.innerHTML = poster(sampleData[id]).replaceAll('frame' + id, 'deck-frame' + id)
    card.hidden = true
    pile.append(card)
    return { card, image: card.querySelector('image'), id }
  })

  function drawPose() {
    const { image, id } = cards[current]
    if (!image.hasAttribute('href')) {
      image.setAttribute('href', strips[id])
      image.setAttribute('width', 372 * frameCount)
    }
    image.setAttribute('x', 14 - 372 * (tick++ % frameCount))
  }

  function syncLoop() {
    clearInterval(timer)
    const playing = visible && !document.hidden && !reduced.matches
    stack.classList.toggle('live', playing)
    if (playing) {
      drawPose()
      timer = setInterval(drawPose, 125)
    } else if (reduced.matches) {
      for (const { image } of cards) {
        image.removeAttribute('href')
        image.setAttribute('x', 14)
        image.setAttribute('width', 372)
      }
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    syncLoop()
  })
  observer.observe(stack)
  document.addEventListener('visibilitychange', syncLoop)
  reduced.addEventListener('change', () => {
    tilt()
    if (reduced.matches) stack.getAnimations({ subtree: true }).forEach((a) => a.cancel())
    select(current)
    syncLoop()
  })

  function select(index, direction = 0, distance = 0) {
    const old = current
    current = wrap(index)
    const animate = !reduced.matches && direction !== 0
    const slots = [current, wrap(current + 1), wrap(current - 1)]
    for (const [i, { card }] of cards.entries()) {
      const slot = slots.indexOf(i)
      const start = card.hidden ? null : getComputedStyle(card).transform
      card.getAnimations().forEach((a) => a.cancel())
      card.id = i === current ? 'sample' : ''
      card.hidden = slot < 0
      if (card.hidden) continue
      card.style.zIndex = String(3 - slot)
      card.style.transform = poses[slot]
      if (!animate) continue
      if (i === old) {
        // The old face arcs to the side, crosses behind the moving card,
        // and settles into its new place in the fan.
        const side = -direction
        const reach = Math.max(Math.abs(distance), 0.54) * 100 * side
        const arc = `translate(${reach}%,-7%) perspective(900px) rotate(${side * 13}deg) rotateY(${side * 46}deg) scale(.93)`
        card.animate(
          [
            { transform: start, zIndex: 5, easing: 'cubic-bezier(.18,.7,.31,1)' },
            { transform: arc, zIndex: 5, offset: 0.36 },
            { transform: arc, zIndex: 3 - slot, offset: 0.361, easing: 'cubic-bezier(.2,.72,.22,1)' },
            { transform: poses[slot], zIndex: 3 - slot },
          ],
          { duration: 560 },
        )
      } else if (slot === 0) {
        card.animate(
          [
            { transform: start || poses[1], easing: 'cubic-bezier(.23,.74,.28,1)' },
            {
              transform: `translate(${direction * 12}%,-4%) rotate(${5 + direction * 3}deg) scale(1.035)`,
              offset: 0.42,
              easing: 'cubic-bezier(.32,0,.25,1.2)',
            },
            { transform: poses[0] },
          ],
          { duration: 550 },
        )
      } else {
        card.animate(
          [{ transform: 'translateY(1%) rotate(-3deg) scale(.97)' }, { transform: poses[slot] }],
          { duration: 570, easing: 'cubic-bezier(.21,.81,.25,1)' },
        )
      }
    }
    const name = titles[order[current]]
    hit.setAttribute('aria-label', 'Open sample card · ' + name)
    page.innerHTML =
      String(current + 1).padStart(2, '0') +
      '<small> / ' +
      String(order.length).padStart(2, '0') +
      '</small>'
    page.setAttribute('aria-label', name + ', card ' + (current + 1) + ' of ' + order.length)
    if (animate) {
      page.animate(
        [
          { opacity: 0.35, transform: 'translateY(5px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 260 },
      )
      for (const star of stack.querySelectorAll('.spark')) {
        star.animate(
          [
            { transform: 'scale(.55)' },
            { transform: 'scale(1.23) rotate(12deg)', offset: 0.57 },
            { transform: 'none' },
          ],
          { duration: 520, easing: 'ease-out' },
        )
      }
    }
    tick = 0
    if (stack.classList.contains('live')) drawPose()
  }
  select(0)
  if (!reduced.matches) {
    cards.forEach(({ card }) => {
      if (!card.hidden)
        card.animate(
          [{ transform: 'translateY(6%) rotate(0deg) scale(.94)' }, { transform: card.style.transform }],
          { duration: 640, easing: 'cubic-bezier(.18,.89,.31,1.24)' },
        )
    })
  }

  const shift = (delta) => select(current + delta, delta)
  document.getElementById('prev').onclick = () => shift(-1)
  document.getElementById('next').onclick = () => shift(1)
  stack.closest('.gallery').addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    shift(e.key === 'ArrowRight' ? 1 : -1)
  })

  const tilt = (x = 0, y = 0) => {
    pile.style.setProperty('--rx', -y * 6 + 'deg')
    pile.style.setProperty('--ry', x * 8 + 'deg')
    pile.style.setProperty('--shine', 50 + x * 55 + '%')
  }
  hit.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    ignoreClick = false
    hit.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, y: e.clientY, width: stack.clientWidth }
    tilt()
  }
  hit.onpointermove = (e) => {
    if (!e.isPrimary) return
    if (drag) {
      const x = e.clientX - drag.x,
        y = e.clientY - drag.y
      if (Math.abs(x) > 7 && Math.abs(x) > Math.abs(y)) ignoreClick = true
      if (!ignoreClick || reduced.matches) return
      const { card } = cards[current]
      card.getAnimations().forEach((a) => a.cancel())
      // Expose the character that will be selected if the gesture completes.
      cards[wrap(current - 1)].card.style.zIndex = x > 0 ? '2' : '1'
      cards[wrap(current + 1)].card.style.zIndex = x > 0 ? '1' : '2'
      const dx = clamp(x / drag.width) * 0.76
      card.style.transform =
        'translate(' +
        dx * 100 +
        '%,' +
        clamp(y / drag.width) * 12 +
        '%) rotate(' +
        (5 + dx * 19) +
        'deg)'
    } else if (e.pointerType === 'mouse' && !reduced.matches) {
      const box = stack.getBoundingClientRect()
      tilt(
        clamp((2 * (e.clientX - box.left)) / box.width - 1),
        clamp((2 * (e.clientY - box.top)) / box.height - 1),
      )
    }
  }
  hit.onpointerleave = () => tilt()
  function release(e) {
    if (!drag || !e.isPrimary) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    const width = drag.width
    drag = null
    if (
      e.type === 'pointerup' &&
      Math.abs(dx) > Math.min(58, width * 0.14) &&
      Math.abs(dx) > Math.abs(dy)
    ) {
      ignoreClick = true
      const direction = -Math.sign(dx)
      select(current + direction, direction, clamp(dx / width) * 0.76)
    } else if (ignoreClick) {
      const { card } = cards[current]
      const start = card.style.transform
      cards[wrap(current - 1)].card.style.zIndex = '1'
      cards[wrap(current + 1)].card.style.zIndex = '2'
      card.style.transform = poses[0]
      if (!reduced.matches)
        card.animate([{ transform: start }, { transform: poses[0] }], {
          duration: 300,
          easing: 'cubic-bezier(.2,.85,.3,1.18)',
        })
    }
  }
  hit.onpointerup = hit.onpointercancel = hit.onlostpointercapture = release
  hit.onclick = (e) => {
    if (!ignoreClick || e.detail === 0) open()
  }
  return {
    select,
    get current() {
      return current
    },
  }
}
