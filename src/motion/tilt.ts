// v-tilt: the card leans toward the cursor and a soft light follows it (--mx, --my feed the .spot glow in base.css).
// v-tilt="4" sets the most it leans, in degrees; v-tilt="0" keeps only the light. Touch screens and reduced motion
// get the light only. A directive is Vue's way to add behaviour to any element, a bit like wrapping a Flutter
// widget in a GestureDetector without making a new widget.
import type { Directive } from 'vue'

const lean = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')

type Tilted = HTMLElement & { _move?: (e: PointerEvent) => void; _leave?: () => void }

export const vTilt: Directive<Tilted, number | undefined> = {
  mounted(el, { value }) {
    const max = value ?? 7
    el.classList.add('spot')
    el._move = (e) => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width
      const y = (e.clientY - r.top) / r.height
      el.style.setProperty('--mx', `${e.clientX - r.left}px`)
      el.style.setProperty('--my', `${e.clientY - r.top}px`)
      if (lean.matches && max) {
        el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * max}deg) rotateY(${(x - 0.5) * max}deg)`
      }
    }
    el._leave = () => {
      el.style.transform = ''
    }
    el.addEventListener('pointermove', el._move)
    el.addEventListener('pointerleave', el._leave)
  },
  unmounted(el) {
    if (el._move) el.removeEventListener('pointermove', el._move)
    if (el._leave) el.removeEventListener('pointerleave', el._leave)
  },
}
