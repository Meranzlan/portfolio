<!--
  Grain.vue — a moving gradient with film grain and an ordered (Bayer) dither, drawn in WebGL
  ============================================================================================
  The same shader as the Seri website's. `kind` picks the shape: aura (a lit horizon), ribbon (a band of light) or
  eclipse (a glowing rim). It only animates while on screen, and holds one still frame for reduced motion.
-->
<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import type { Palette } from '../styles/night'

const props = withDefaults(
  defineProps<{ kind?: 'aura' | 'ribbon' | 'eclipse'; colors: Palette; dither?: number; levels?: number; cell?: number; speed?: number }>(),
  { kind: 'aura', dither: 0.55, levels: 6, cell: 2, speed: 1 },
)

// A template ref: Vue fills it with the real <canvas> once it is on the page.
const canvas = ref<HTMLCanvasElement>()
let gl: WebGLRenderingContext | null = null
let prog: WebGLProgram
let raf = 0
let visible = false
let io: IntersectionObserver | undefined
let ro: ResizeObserver | undefined

const frag = `
precision highp float;
uniform vec2 R; uniform float T; uniform vec3 C0, C1, C2, C3; uniform float K, D, L, PX;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * n(p); p *= 2.03; a *= .5; } return s; }
float b2(vec2 a) { a = floor(a); return fract(dot(a, vec2(.5, a.y * .75))); }
float b4(vec2 a) { return b2(.5 * a) * .25 + b2(a); }
float b8(vec2 a) { return b4(.5 * a) * .25 + b2(a); }
void main() {
  vec2 uv = gl_FragCoord.xy / R; float asp = R.x / R.y; vec2 p = vec2(uv.x * asp, uv.y);
  float t = T * .06;
  vec2 w = p + .32 * vec2(fbm(p * 1.3 + t), fbm(p * 1.3 - t + 4.)) - .16;
  vec3 col = C0;
  if (K < .5) {
    float d = w.y - (.22 + .45 * uv.x + .07 * sin(w.x * 2.4 + T * .18));
    col = mix(C0, C1, smoothstep(.55, -.35, d) * mix(.45, 1., smoothstep(.0, .7, uv.x)));
    col = mix(col, C2, exp(-d * d * 14.) * .85 * smoothstep(.1, .75, uv.x));
    vec2 q = uv - vec2(.78 + .08 * sin(T * .11), .9);
    col = mix(col, C3, exp(-dot(q, q) * 6.) * smoothstep(-.15, .25, d) * .95);
  } else if (K < 1.5) {
    float y = .5 + .2 * sin(w.x * 2. + T * .2) + .08 * sin(w.x * 5.1 - T * .13);
    float d = w.y - y;
    col = mix(C0, C1, exp(-d * d * 7.) * .8);
    col = mix(col, C2, exp(-d * d * 90.));
    col = mix(col, C3, exp(-d * d * 400.) * smoothstep(.2, .9, uv.x) * .8);
  } else {
    vec2 c = vec2(asp * .18, -.75); float r = 1.12 + .03 * sin(T * .2);
    float d = length(w - c) - r;
    col = mix(C0, C1, smoothstep(.35, -.25, d) * .9);
    col = mix(col, C2, exp(-d * d * 120.));
    col = mix(col, C3, exp(-d * d * 18.) * .35);
  }
  col += (h(gl_FragCoord.xy + fract(T * .37) * 91.) - .5) * .09;
  float b = b8(floor(gl_FragCoord.xy / PX)) - .5;
  vec3 q = floor(col * L + b + .5) / L;
  gl_FragColor = vec4(mix(col, q, D), 1.);
}`

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)

function setup(): boolean {
  gl = canvas.value!.getContext('webgl', { antialias: false, alpha: false })
  if (!gl) return false
  const g = gl
  const shader = (type: number, src: string) => {
    const s = g.createShader(type)!
    g.shaderSource(s, src)
    g.compileShader(s)
    return s
  }
  prog = g.createProgram()!
  g.attachShader(prog, shader(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'))
  g.attachShader(prog, shader(g.FRAGMENT_SHADER, frag))
  g.linkProgram(prog)
  g.useProgram(prog)
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer())
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW)
  g.enableVertexAttribArray(0)
  g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0)
  const u = (name: string) => g.getUniformLocation(prog, name)
  ;(['C0', 'C1', 'C2', 'C3'] as const).forEach((c, i) => g.uniform3fv(u(c), rgb(props.colors[i]!)))
  g.uniform1f(u('K'), ['aura', 'ribbon', 'eclipse'].indexOf(props.kind))
  g.uniform1f(u('D'), props.dither)
  g.uniform1f(u('L'), props.levels)
  return true
}

const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const start = performance.now() - Math.random() * 20000

function draw() {
  const c = canvas.value
  if (!gl || !c) return
  // Capped at 1.5x pixels so a mid-range phone keeps up.
  const dpr = Math.min(devicePixelRatio || 1, 1.5)
  const w = Math.round(c.clientWidth * dpr)
  const h = Math.round(c.clientHeight * dpr)
  if (c.width !== w || c.height !== h) {
    c.width = w
    c.height = h
    gl.viewport(0, 0, w, h)
  }
  gl.uniform2f(gl.getUniformLocation(prog, 'R'), w, h)
  gl.uniform1f(gl.getUniformLocation(prog, 'PX'), props.cell * dpr)
  gl.uniform1f(gl.getUniformLocation(prog, 'T'), ((performance.now() - start) / 1000) * props.speed)
  gl.drawArrays(gl.TRIANGLES, 0, 3)
}

function loop() {
  draw()
  if (visible && !still) raf = requestAnimationFrame(loop)
}

onMounted(() => {
  if (!setup()) return
  io = new IntersectionObserver(([e]) => {
    visible = !!e?.isIntersecting
    cancelAnimationFrame(raf)
    if (visible) loop()
  })
  io.observe(canvas.value!)
  ro = new ResizeObserver(draw)
  ro.observe(canvas.value!)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  io?.disconnect()
  ro?.disconnect()
})
</script>

<template>
  <canvas ref="canvas" class="grain" aria-hidden="true" />
</template>

<style scoped>
.grain {
  position: absolute;
  inset: 0;
  z-index: 0;
  width: 100%;
  height: 100%;
  display: block;
  background: v-bind('colors[0]');
}
</style>
