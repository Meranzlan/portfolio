// v-reveal: rises into place the first time it scrolls into view. v-reveal="2" waits two beats, for a stagger.
// It moves with `translate`, so it never fights v-tilt's `transform`.
import type { Directive } from 'vue'

const io = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add('in')
        io.unobserve(e.target)
      }
    }
  },
  { rootMargin: '0px 0px -8% 0px' },
)

export const vReveal: Directive<HTMLElement, number | undefined> = {
  mounted(el, { value }) {
    el.classList.add('rv')
    if (value) el.style.setProperty('--d', `${value * 0.09}s`)
    io.observe(el)
  },
  unmounted(el) {
    io.unobserve(el)
  },
}
