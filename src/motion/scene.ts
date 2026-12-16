// v-scene: writes the element's scroll progress, 0 to 1, into the CSS variable --p, so CSS can play a scene as
// the visitor scrolls (the phone fan opening, the timeline line drawing).
//   v-scene         0 when its top reaches 85% down the screen, 1 when its bottom reaches the screen's bottom.
//   v-scene="'leave'"  0 while it sits at the top, 1 once it has scrolled fully off (the intro fading away).
// Reduced motion holds every scene at its resting state: 1 (played) for 'through', 0 (still in place) for 'leave'.
import type { Directive } from 'vue'

type Mode = 'through' | 'leave'
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const live = new Map<HTMLElement, Mode>()
const seen = new Set<HTMLElement>()
let queued = false

const clamp = (v: number) => Math.min(1, Math.max(0, v))

function measure() {
  queued = false
  const vh = innerHeight
  for (const el of seen) {
    const r = el.getBoundingClientRect()
    const p =
      live.get(el) === 'leave'
        ? clamp(-r.top / r.height)
        : clamp((vh * 0.85 - r.top) / Math.max(1, vh * 0.85 + r.height - vh))
    el.style.setProperty('--p', p.toFixed(4))
  }
}

const queue = () => {
  if (!queued) {
    queued = true
    requestAnimationFrame(measure)
  }
}

// Only scenes on screen are measured on scroll.
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const el = e.target as HTMLElement
    if (e.isIntersecting) seen.add(el)
    else seen.delete(el)
  }
  queue()
})

if (!calm) {
  addEventListener('scroll', queue, { passive: true })
  addEventListener('resize', queue)
}

export const vScene: Directive<HTMLElement, Mode | undefined> = {
  mounted(el, { value }) {
    el.style.setProperty('--p', calm && value !== 'leave' ? '1' : '0')
    if (calm) return
    live.set(el, value ?? 'through')
    io.observe(el)
  },
  unmounted(el) {
    live.delete(el)
    seen.delete(el)
    io.unobserve(el)
  },
}
