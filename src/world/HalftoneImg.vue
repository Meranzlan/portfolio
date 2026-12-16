<!--
  HalftoneImg.vue — a screenshot printed as halftone dots
  ======================================================
  The screen is drawn once onto a canvas as coloured dots, sized by how bright each patch is. Hover it, focus it,
  or let it pass the middle of the screen, and the dots fade to the real screenshot. The <img> is always there
  underneath, so screen readers and slow canvases still get the picture.
-->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps<{ src: string; alt: string }>()
const box = ref<HTMLElement>()
const canvas = ref<HTMLCanvasElement>()
const real = ref(false)
let io: IntersectionObserver | undefined

function print(img: HTMLImageElement) {
  const c = canvas.value
  if (!c) return
  const W = 270
  const H = Math.round((W * img.naturalHeight) / img.naturalWidth)
  const cell = 6
  c.width = W * 2
  c.height = H * 2
  // Sample the screenshot small (one pixel per cell), then draw a dot per sample.
  const cols = Math.ceil(W / cell)
  const rows = Math.ceil(H / cell)
  const s = document.createElement('canvas')
  s.width = cols
  s.height = rows
  const sx = s.getContext('2d', { willReadFrequently: true })!
  sx.drawImage(img, 0, 0, cols, rows)
  const px = sx.getImageData(0, 0, cols, rows).data
  const g = c.getContext('2d')!
  g.scale(2, 2)
  g.fillStyle = '#0d0d12'
  g.fillRect(0, 0, W, H)
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const k = (y * cols + x) * 4
      const r = px[k]!, gg = px[k + 1]!, b = px[k + 2]!
      const lum = (0.3 * r + 0.59 * gg + 0.11 * b) / 255
      const rad = (cell / 2) * Math.min(1, 0.18 + lum * 1.05)
      // Lift the colour a little so dark screens still read as dots on the dark world.
      g.fillStyle = `rgb(${Math.min(255, r * 1.15 + 20)},${Math.min(255, gg * 1.15 + 20)},${Math.min(255, b * 1.15 + 20)})`
      g.beginPath()
      g.arc(x * cell + cell / 2 + (y % 2) * (cell / 2), y * cell + cell / 2, rad, 0, Math.PI * 2)
      g.fill()
    }
}

onMounted(() => {
  const img = new Image()
  img.decoding = 'async'
  img.onload = () => print(img)
  img.src = props.src
  // A narrow upright band down the middle of the screen: a phone crossing it shows its real screenshot.
  io = new IntersectionObserver(([e]) => (real.value = !!e?.isIntersecting), { rootMargin: '0px -42% 0px -42%' })
  if (box.value) io.observe(box.value)
})
onBeforeUnmount(() => io?.disconnect())
</script>

<template>
  <span ref="box" class="ht" :class="{ real }">
    <img :src="src" :alt="alt" width="540" height="1212" loading="lazy" decoding="async" draggable="false" />
    <canvas ref="canvas" aria-hidden="true"></canvas>
  </span>
</template>

<style scoped>
.ht {
  position: relative;
  display: block;
  border-radius: 18px;
  overflow: hidden;
}
img,
canvas {
  display: block;
  width: 100%;
  height: auto;
}
canvas {
  position: absolute;
  inset: 0;
  height: 100%;
  transition: opacity 0.6s var(--ease);
}
.ht:hover canvas,
.real canvas {
  opacity: 0;
}
:focus-visible > * > .ht canvas,
:focus-within > .ht canvas {
  opacity: 0;
}
</style>
