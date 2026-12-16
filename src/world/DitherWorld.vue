<!--
  DitherWorld.vue — the gradient the whole page sits on
  =====================================================
  The Grain shader (film grain + Bayer dither), drawn once, fixed behind everything. Its colours and shape ease
  toward the scene of whatever section is in the middle of the screen (world.ts). Reduced motion: no drifting, but
  the colours still follow the sections.
-->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { scenes, target } from './world'

const canvas = ref<HTMLCanvasElement>()
let gl: WebGLRenderingContext | null = null
let prog: WebGLProgram
let raf = 0

const frag = `
precision highp float;
uniform vec2 R; uniform float T; uniform vec3 C0, C1, C2, C3, W; uniform float PX;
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
  // aura
  float d = w.y - (.22 + .45 * uv.x + .07 * sin(w.x * 2.4 + T * .18));
  vec3 a = mix(C0, C1, smoothstep(.55, -.35, d) * mix(.45, 1., smoothstep(.0, .7, uv.x)));
  a = mix(a, C2, exp(-d * d * 14.) * .7 * smoothstep(.1, .75, uv.x));
  vec2 q = uv - vec2(.78 + .08 * sin(T * .11), .9);
  a = mix(a, C3, exp(-dot(q, q) * 6.) * smoothstep(-.15, .25, d) * .85);
  // ribbon
  float y = .5 + .2 * sin(w.x * 2. + T * .2) + .08 * sin(w.x * 5.1 - T * .13);
  float e = w.y - y;
  vec3 r = mix(C0, C1, exp(-e * e * 7.) * .8);
  r = mix(r, C2, exp(-e * e * 90.) * .7);
  r = mix(r, C3, exp(-e * e * 400.) * smoothstep(.2, .9, uv.x) * .7);
  // eclipse
  vec2 c = vec2(asp * .18, -.75); float rr = 1.12 + .03 * sin(T * .2);
  float k = length(w - c) - rr;
  vec3 s = mix(C0, C1, smoothstep(.35, -.25, k) * .9);
  s = mix(s, C2, exp(-k * k * 120.) * .8);
  s = mix(s, C3, exp(-k * k * 18.) * .3);
  vec3 col = (a * W.x + r * W.y + s * W.z) / max(.001, W.x + W.y + W.z);
  col += (h(gl_FragCoord.xy + fract(T * .37) * 91.) - .5) * .08;
  float b = b8(floor(gl_FragCoord.xy / PX)) - .5;
  vec3 qq = floor(col * 5. + b + .5) / 5.;
  gl_FragColor = vec4(mix(col, qq, .7), 1.);
}`

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
// The live colours and shape, eased toward the target scene every frame.
const now = { c: scenes.hero!.colors.map(rgb), w: [...scenes.hero!.shape] }
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const start = performance.now()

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
  return true
}

function frame() {
  const c = canvas.value
  if (!gl || !c) return
  const goal = scenes[target.name] ?? scenes.hero!
  const k = still ? 1 : 0.04
  goal.colors.forEach((hex, i) => {
    const g = rgb(hex)
    now.c[i] = now.c[i]!.map((v, j) => v + (g[j]! - v) * k)
  })
  now.w = now.w.map((v, i) => v + (goal.shape[i]! - v) * k)

  // Pixels capped at 1.5x, so a mid-range phone keeps up with a full-screen shader.
  const dpr = Math.min(devicePixelRatio || 1, 1.5)
  const w = Math.round(c.clientWidth * dpr)
  const h = Math.round(c.clientHeight * dpr)
  if (c.width !== w || c.height !== h) {
    c.width = w
    c.height = h
    gl.viewport(0, 0, w, h)
  }
  const u = (n: string) => gl!.getUniformLocation(prog, n)
  ;(['C0', 'C1', 'C2', 'C3'] as const).forEach((n, i) => gl!.uniform3fv(u(n), now.c[i]!))
  gl.uniform3fv(u('W'), now.w)
  gl.uniform2f(u('R'), w, h)
  gl.uniform1f(u('PX'), 3 * dpr)
  gl.uniform1f(u('T'), still ? 12 : (performance.now() - start) / 1000)
  gl.drawArrays(gl.TRIANGLES, 0, 3)
  raf = requestAnimationFrame(frame)
}

onMounted(() => {
  if (setup()) frame()
})
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<template>
  <canvas ref="canvas" class="world" aria-hidden="true" />
</template>

<style scoped>
.world {
  position: fixed;
  inset: 0;
  z-index: -1;
  width: 100vw;
  height: 100vh;
  display: block;
  background: #121219;
}
</style>
