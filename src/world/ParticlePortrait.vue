<!--
  ParticlePortrait.vue — the portrait as a cloud of dots
  =====================================================
  The photo is sampled into a grid; each sample becomes a dot in that spot's colour, sized by its brightness.
  The dots fly in from scattered places, settle into the face, and step aside from the cursor (or a finger).
  The loop sleeps once every dot is home. Reduced motion: the dots are simply drawn in place.
-->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps<{ src: string; alt: string }>()
const canvas = ref<HTMLCanvasElement>()
const still = matchMedia('(prefers-reduced-motion: reduce)').matches

type Dot = { hx: number; hy: number; x: number; y: number; vx: number; vy: number; r: number; c: string }
let dots: Dot[] = []
let size = 0
let raf = 0
let pointer: { x: number; y: number } | null = null
let io: IntersectionObserver | undefined
let visible = true

function build(img: HTMLImageElement) {
  const c = canvas.value!
  size = c.clientWidth || 256
  const dpr = Math.min(2, devicePixelRatio)
  c.width = size * dpr
  c.height = size * dpr
  c.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0)
  const cell = 4.5
  const n = Math.floor(size / cell)
  const s = document.createElement('canvas')
  s.width = s.height = n
  const sx = s.getContext('2d', { willReadFrequently: true })!
  sx.drawImage(img, 0, 0, n, n)
  const px = sx.getImageData(0, 0, n, n).data
  dots = []
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const k = (y * n + x) * 4
      const r = px[k]!, g = px[k + 1]!, b = px[k + 2]!
      const lum = (0.3 * r + 0.59 * g + 0.11 * b) / 255
      const hx = x * cell + cell / 2
      const hy = y * cell + cell / 2
      const a = Math.random() * Math.PI * 2
      const far = size * (0.6 + Math.random() * 0.8)
      dots.push({
        hx,
        hy,
        x: still ? hx : size / 2 + Math.cos(a) * far,
        y: still ? hy : size / 2 + Math.sin(a) * far,
        vx: 0,
        vy: 0,
        r: (cell / 2) * (0.25 + lum * 0.95),
        c: `rgb(${r},${g},${b})`,
      })
    }
  draw()
  if (!still) wake()
}

function draw() {
  const g = canvas.value?.getContext('2d')
  if (!g) return
  g.clearRect(0, 0, size, size)
  for (const d of dots) {
    g.fillStyle = d.c
    g.beginPath()
    g.arc(d.x, d.y, d.r, 0, Math.PI * 2)
    g.fill()
  }
}

function step() {
  raf = 0
  let moving = false
  for (const d of dots) {
    let fx = (d.hx - d.x) * 0.045
    let fy = (d.hy - d.y) * 0.045
    if (pointer) {
      const dx = d.x - pointer.x
      const dy = d.y - pointer.y
      const q = dx * dx + dy * dy
      if (q < 2200) {
        const push = (2200 - q) / 2200
        const len = Math.sqrt(q) || 1
        fx += (dx / len) * push * 3.2
        fy += (dy / len) * push * 3.2
      }
    }
    d.vx = (d.vx + fx) * 0.82
    d.vy = (d.vy + fy) * 0.82
    d.x += d.vx
    d.y += d.vy
    if (Math.abs(d.vx) + Math.abs(d.vy) > 0.02 || Math.abs(d.hx - d.x) > 0.3) moving = true
  }
  draw()
  if ((moving || pointer) && visible) wake()
}
function wake() {
  if (!raf && !still) raf = requestAnimationFrame(step)
}

function point(e: PointerEvent) {
  const r = canvas.value!.getBoundingClientRect()
  pointer = { x: e.clientX - r.left, y: e.clientY - r.top }
  wake()
}
function leave() {
  pointer = null
  wake()
}

onMounted(() => {
  const img = new Image()
  img.onload = () => build(img)
  img.src = props.src
  io = new IntersectionObserver(([e]) => {
    visible = !!e?.isIntersecting
    if (visible) wake()
  })
  io.observe(canvas.value!)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  io?.disconnect()
})
</script>

<template>
  <canvas ref="canvas" class="portrait" role="img" :aria-label="alt" @pointermove="point" @pointerleave="leave"></canvas>
</template>

<style scoped>
.portrait {
  display: block;
  width: 100%;
  aspect-ratio: 1;
  touch-action: pan-y;
}
</style>
