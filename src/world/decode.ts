/*
 * v-decode: a heading arrives as scrambled ASCII and settles into its words, left to right, the first time it
 * scrolls into view. Screen readers get the real words from aria-label the whole time. Reduced motion: no scramble.
 */
import type { Directive } from 'vue'

const glyphs = '#%&*+=-:./\\|<>{}[]01'
const still = matchMedia('(prefers-reduced-motion: reduce)').matches

function play(el: HTMLElement, text: string) {
  const start = performance.now()
  const span = 620 + text.length * 18
  const tick = (now: number) => {
    const t = (now - start) / span
    const settled = Math.floor(t * text.length * 1.25 - text.length * 0.25)
    let out = ''
    for (let i = 0; i < text.length; i++) {
      const c = text[i]!
      out += i < settled || c === ' ' ? c : glyphs[(Math.random() * glyphs.length) | 0]
    }
    el.textContent = out
    if (t < 1) requestAnimationFrame(tick)
    else el.textContent = text
  }
  requestAnimationFrame(tick)
}

export const vDecode: Directive<HTMLElement> = {
  mounted(el) {
    const text = el.textContent ?? ''
    el.setAttribute('aria-label', text)
    if (still) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return
        io.disconnect()
        play(el, text)
      },
      { rootMargin: '0px 0px -15% 0px' },
    )
    io.observe(el)
  },
}
