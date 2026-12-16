/*
 * The dither world: one gradient behind the whole page that changes as you scroll (experiment, 2026-12-17).
 * Each section names a scene with v-world; the scene in the middle of the screen becomes the target, and the
 * gradient eases its colours and shape toward it.
 */
import type { Directive } from 'vue'

export type Scene = { colors: [string, string, string, string]; shape: [number, number, number] } // aura, ribbon, eclipse weights

export const scenes: Record<string, Scene> = {
  hero: { colors: ['#121219', '#2f4a7a', '#d8c4a2', '#e0b03c'], shape: [1, 0, 0] },
  build: { colors: ['#0b0b10', '#352c18', '#c99a22', '#d8c4a2'], shape: [0, 0, 1] },
  jakim: { colors: ['#050a26', '#0b1a5c', '#7d8fd6', '#f5c400'], shape: [0, 0, 1] },
  seri: { colors: ['#0c1122', '#2b5c8f', '#a9c6e0', '#88d0d6'], shape: [0, 1, 0] },
  ikredikom: { colors: ['#170408', '#8e0e1f', '#ffd4d9', '#e3a33a'], shape: [1, 0, 0] },
  story: { colors: ['#101013', '#24211d', '#5a4e30', '#c99a22'], shape: [0, 1, 0] },
  contact: { colors: ['#0e0e12', '#352c18', '#e0b03c', '#d8c4a2'], shape: [0, 0, 1] },
}

export const target = { name: 'hero' }

const io = new IntersectionObserver(
  (entries) => {
    for (const e of entries) if (e.isIntersecting) target.name = (e.target as HTMLElement).dataset.world!
  },
  { rootMargin: '-45% 0px -45% 0px' },
)

export const vWorld: Directive<HTMLElement, string> = {
  mounted(el, { value }) {
    el.dataset.world = value
    io.observe(el)
  },
  unmounted(el) {
    io.unobserve(el)
  },
}
