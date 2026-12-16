<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { Project } from '../content'
import { night } from '../styles/night'
import { asset } from '../asset'
import Grain from './Grain.vue'
import KomaCompanion from './KomaCompanion.vue'

// defineProps declares what the parent passes in, like a Flutter widget's final fields.
const props = defineProps<{ project: Project; index: number }>()

// computed() is a derived value that updates when its inputs change, like a getter on a Flutter widget.
const number = computed(() => String(props.index + 1).padStart(2, '0'))

// Each app gets a scene of its own, so three entries in a row never read as one template (owner, 2026-12-16).
// JAKIM Touch steps through its points beside one phone, Seri's points and screens slide past together like a walk,
// and i-Kredikom's screens drop onto a map like pins.
const scenes = { jakim: 'steps', seri: 'strip', ikredikom: 'pins' } as const
const scene = computed(() => scenes[props.project.brand])
const kind = computed(() => ({ steps: 'eclipse', strip: 'ribbon', pins: 'aura' } as const)[scene.value])
const n = computed(() => props.project.screens.length)
const base = computed(() => night[props.project.brand][0])

// Steps: which point is in the middle of the screen; the phone shows the screen paired with it.
const active = ref(0)
const stepEls = ref<HTMLElement[]>([])
const screenFor = (i: number) => props.project.pointScreens?.[i] ?? i % Math.max(1, n.value)
let watcher: IntersectionObserver | undefined
onMounted(() => {
  if (scene.value !== 'steps') return
  // A thin band across the middle of the screen: whichever point crosses it becomes the active one.
  watcher = new IntersectionObserver(
    (entries) => {
      for (const e of entries) if (e.isIntersecting) active.value = stepEls.value.indexOf(e.target as HTMLElement)
    },
    { rootMargin: '-45% 0px -45% 0px' },
  )
  stepEls.value.forEach((el) => watcher!.observe(el))
})
onBeforeUnmount(() => watcher?.disconnect())

// Strip: Seri's points ride between its screens, so words and pictures move as one line.
type Item = { kind: 'screen'; i: number } | { kind: 'point'; i: number }
const strip = computed<Item[]>(() => {
  const out: Item[] = []
  const pts = props.project.points.length
  const every = Math.max(1, Math.floor(n.value / Math.max(1, pts)))
  let p = 0
  props.project.screens.forEach((_, i) => {
    out.push({ kind: 'screen', i })
    if ((i + 1) % every === 0 && p < pts) out.push({ kind: 'point', i: p++ })
  })
  while (p < pts) out.push({ kind: 'point', i: p++ })
  return out
})

// Where each dropped pin lands on the map, and its lean (i-Kredikom has four screens; extras wrap around).
const spots = [
  { x: 4, y: 14, r: -7 },
  { x: 30, y: 2, r: 4 },
  { x: 54, y: 18, r: -3 },
  { x: 76, y: 6, r: 8 },
]
</script>

<template>
  <section :id="project.id" v-scene class="stage" :class="[`brand-${project.brand}`, scene]">
    <div v-tilt="0" class="pin night" :style="{ '--base': base, '--n': n }">
      <Grain v-if="scene !== 'steps'" :kind="kind" :colors="night[project.brand]" />
      <!-- A wash of the panel's base colour under the words, so the bright part of the gradient never sits behind text. -->
      <span class="scrim" aria-hidden="true"></span>

      <!-- JAKIM Touch: one phone holds still while the points scroll past it; each point brings its screen up. -->
      <template v-if="scene === 'steps'">
        <div class="grain bg" aria-hidden="true"><div class="hold"><Grain :kind="kind" :colors="night[project.brand]" /></div></div>
        <div class="steps-phone">
          <div class="hold-phone">
            <figure class="phone">
              <img
                v-for="(s, i) in project.screens"
                :key="s.src"
                :src="asset(s.src)"
                :alt="s.alt"
                :class="{ on: screenFor(active) === i }"
                width="540"
                height="1212"
                loading="lazy"
                decoding="async"
              />
            </figure>
            <p v-if="project.note" class="note">{{ project.note }}</p>
          </div>
        </div>
        <div class="steps-words">
          <div class="lead">
            <p v-reveal class="mono meta">
              <span class="no">No. {{ number }}</span> · {{ project.meta.join(' · ') }}
            </p>
            <h3 v-reveal="1" class="name">{{ project.name }}</h3>
            <p v-reveal="2" class="tagline">{{ project.tagline }}</p>
            <p v-reveal="3" class="stamp mono">{{ project.stamp }}</p>
            <p v-if="project.summary" v-reveal="4" class="summary">{{ project.summary }}</p>
          </div>
          <ol class="step-list">
            <li
              v-for="(p, i) in project.points"
              :key="p"
              ref="stepEls"
              class="step"
              :class="{ on: active === i }"
            >
              <span class="mono step-no">{{ String(i + 1).padStart(2, '0') }}</span>
              <p>{{ p }}</p>
            </li>
          </ol>
          <p class="mono stack"><span class="label">Built with</span> {{ project.stack.join(' · ') }}</p>
        </div>
      </template>

      <div v-else class="words">
        <div class="lead">
          <p v-reveal class="mono meta">
            <span class="no">No. {{ number }}</span> · {{ project.meta.join(' · ') }}
          </p>
          <h3 v-reveal="1" class="name">{{ project.name }}</h3>
          <p v-reveal="2" class="tagline">{{ project.tagline }}</p>
          <p v-reveal="3" class="stamp mono">{{ project.stamp }}</p>
          <p v-if="project.summary" v-reveal="4" class="summary">{{ project.summary }}</p>
        </div>
        <div class="detail">
          <ul v-if="scene === 'pins'" class="points">
            <li v-for="(p, i) in project.points" :key="p" v-reveal="i + 3">{{ p }}</li>
          </ul>
          <p v-reveal="4" class="mono stack"><span class="label">Built with</span> {{ project.stack.join(' · ') }}</p>
        </div>
      </div>

      <!-- Seri: a row of screens on gentle hills that slides sideways while the panel holds; Koma walks along. -->
      <div v-if="scene === 'strip'" class="art strip-art">
        <div class="track">
          <template v-for="(it, k) in strip" :key="`${it.kind}-${it.i}`">
            <figure v-if="it.kind === 'screen'" class="phone" :style="{ '--i': k }">
              <img
                :src="asset(project.screens[it.i]!.src)"
                :alt="project.screens[it.i]!.alt"
                width="540"
                height="1212"
                loading="lazy"
                decoding="async"
              />
            </figure>
            <p v-else class="card-point" :style="{ '--i': k }">
              <span class="mono step-no">{{ String(it.i + 1).padStart(2, '0') }}</span>
              {{ project.points[it.i] }}
            </p>
          </template>
        </div>
        <div class="walk">
          <KomaCompanion v-if="project.companion" class="companion" :size="56" />
          <p v-if="project.note" class="note">{{ project.note }}</p>
        </div>
      </div>

      <!-- i-Kredikom: a dotted map; each screen drops in on its pin, one after another. -->
      <div v-if="scene === 'pins'" class="art pins-art">
        <figure
          v-for="(s, i) in project.screens"
          :key="s.src"
          class="phone"
          :style="{
            '--i': i,
            '--x': `${spots[i % spots.length]!.x}%`,
            '--y': `${spots[i % spots.length]!.y}%`,
            '--r': `${spots[i % spots.length]!.r}deg`,
          }"
        >
          <span class="marker" aria-hidden="true"></span>
          <img :src="asset(s.src)" :alt="s.alt" width="540" height="1212" loading="lazy" decoding="async" />
        </figure>
        <p v-if="project.note" class="note">{{ project.note }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.brand-jakim {
  --glow: var(--jakim-hi);
}
.brand-seri {
  --glow: var(--seri-water);
}
.brand-ikredikom {
  --glow: var(--ikredikom-hi);
}

.stage {
  /* How far the scene has played: 0 at the start, 1 a little before the panel settles. */
  --s: clamp(0, calc(var(--p, 1) * 2.6 - 0.25), 1);
}
.pin {
  display: grid;
  column-gap: 44px;
  padding: 44px 48px;
  --spot-r: 520px;
  container-type: inline-size;
}
.scrim {
  position: absolute !important;
  inset: 0;
  z-index: 0 !important;
  pointer-events: none;
}
.words {
  min-width: 0;
  align-self: center;
}
.meta .no {
  color: var(--glow);
}
.name {
  font-size: clamp(34px, 4.4vw, 52px);
  margin-top: 10px;
}
.tagline {
  color: var(--ink-2);
  margin-top: 6px;
}
.stamp {
  display: inline-block;
  margin-top: 16px;
  padding: 6px 10px;
  border: 2px solid var(--glow);
  border-radius: 6px;
  color: var(--glow);
  rotate: -3deg;
  font-weight: 600;
}
.summary {
  margin-top: 16px;
}
.points {
  margin: 14px 0 18px;
  padding-left: 18px;
  font-size: 15.5px;
  line-height: 1.55;
}
.points li + li {
  margin-top: 6px;
}
.points li::marker {
  color: var(--glow);
}
.stack .label {
  color: var(--ink);
}
.art {
  position: relative;
  min-width: 0;
}
.phone {
  --w: 150px;
  position: absolute;
  width: var(--w);
  margin: 0;
  padding: 4px;
  background: var(--device);
  border-radius: 22px;
  outline: 1px solid var(--night-line);
}
.phone img {
  width: 100%;
  height: auto;
  border-radius: 18px;
}
.note {
  font-family: var(--serif);
  font-style: italic;
  font-size: 17px;
  line-height: 1.35;
  color: var(--night-ink);
}

/* ---------- Steps (JAKIM Touch): a held phone left, points scrolling past on the right ---------- */
.steps .pin {
  grid-template-columns: 0.8fr 1fr;
  padding-bottom: 72px;
}
.steps .scrim {
  background: linear-gradient(to left, color-mix(in srgb, var(--base) 82%, transparent) 35%, transparent 70%);
}
/* The gradient stays one screen tall and rides along, so a long panel doesn't draw a huge canvas. */
.bg {
  position: absolute;
  inset: 0;
  z-index: 0;
}
.hold {
  position: sticky;
  top: 0;
  height: 100vh;
}
.steps-phone {
  min-width: 0;
}
.hold-phone {
  position: sticky;
  top: 120px;
  display: grid;
  justify-items: center;
  gap: 18px;
}
.steps-phone .phone {
  --w: 250px;
  position: relative;
  aspect-ratio: 540 / 1212;
  padding: 5px;
  border-radius: 34px;
}
.steps-phone .phone img {
  position: absolute;
  inset: 5px;
  width: calc(100% - 10px);
  height: calc(100% - 10px);
  border-radius: 29px;
  opacity: 0;
  scale: 0.96;
  transition:
    opacity 0.5s var(--ease),
    scale 0.5s var(--ease);
}
.steps-phone .phone img.on {
  opacity: 1;
  scale: 1;
}
.hold-phone .note {
  max-width: 250px;
  text-align: center;
}
.steps-words {
  min-width: 0;
}
.step-list {
  list-style: none;
  margin: 40px 0 0;
  padding: 0;
}
.step {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 16px;
  align-items: start;
  min-height: 42vh;
  padding-top: 18vh;
  font-size: clamp(19px, 1.9vw, 24px);
  line-height: 1.4;
  font-family: var(--serif);
  color: var(--night-ink-2);
  opacity: 0.35;
  transition: opacity 0.4s var(--ease), color 0.4s;
}
.step.on {
  opacity: 1;
  color: var(--night-ink);
}
.step-no {
  color: var(--glow);
  padding-top: 0.5em;
}
.steps-words .stack {
  margin-top: 10vh;
}

/* ---------- Strip (Seri): words across the top, screens sliding underneath ---------- */
.strip .pin {
  grid-template-rows: auto 1fr;
  row-gap: 24px;
}
.strip .scrim {
  background: linear-gradient(to bottom, color-mix(in srgb, var(--base) 82%, transparent) 30%, transparent 60%);
}
.strip .words {
  display: grid;
  grid-template-columns: 1fr 1.1fr;
  gap: 44px;
  align-self: start;
}
.strip .detail {
  align-self: end;
}
.strip .summary {
  font-size: 15.5px;
}
.card-point {
  flex: none;
  align-self: center;
  width: 250px;
  padding: 18px 20px;
  border: 1px solid var(--night-line);
  border-radius: 18px;
  background: var(--night-glass);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  font-size: 15px;
  line-height: 1.5;
  translate: 0 calc(sin(var(--i) * 1.3) * 26px);
}
.card-point .step-no {
  display: block;
  margin-bottom: 6px;
}
.strip-art {
  display: flex;
  flex-direction: column;
  justify-content: end;
  min-height: 420px;
}
.track {
  display: flex;
  gap: 26px;
  width: max-content;
  padding: 30px 0 0 8px;
  /* Slides from the right edge to its own end as the panel is scrolled through; 100cqw is the panel's width. */
  translate: calc(30cqw * (1 - var(--s)) + var(--p, 1) * (100cqw - 100% - 96px)) 0;
}
.strip-art .phone {
  --w: 132px;
  position: relative;
  /* Hills: every other screen sits higher, like the steps up Exercise's mountain. */
  translate: 0 calc(sin(var(--i) * 1.3) * 26px);
  rotate: calc(sin(var(--i) * 2.1) * 4deg);
  transition: translate 0.35s var(--ease);
}
@media (hover: hover) {
  .strip-art .phone:hover {
    translate: 0 -18px;
  }
}
.walk {
  display: flex;
  align-items: end;
  gap: 16px;
  margin-top: 18px;
}
.companion {
  flex: none;
  translate: calc(var(--p, 1) * 40cqw) 0;
}
.strip-art .note {
  translate: calc(var(--p, 1) * 40cqw) 0;
}

/* ---------- Pins (i-Kredikom): map left, words right ---------- */
.pins .pin {
  grid-template-columns: 1.05fr 1fr;
}
.pins .words {
  order: 2;
}
.pins .scrim {
  background: linear-gradient(to left, color-mix(in srgb, var(--base) 82%, transparent) 30%, transparent 62%);
}
.pins-art {
  min-height: 560px;
  /* The map: a dot grid fading at the edges. */
  background: radial-gradient(var(--night-line) 1.2px, transparent 1.4px) 0 0 / 20px 20px;
  -webkit-mask: radial-gradient(ellipse at 50% 45%, #000 45%, transparent 75%);
  mask: radial-gradient(ellipse at 50% 45%, #000 45%, transparent 75%);
}
.pins-art .phone {
  --w: 136px;
  --t: clamp(0, calc(var(--p, 1) * 3.4 - var(--i) * 0.42), 1);
  left: var(--x);
  top: calc(var(--y) + 36px);
  rotate: var(--r);
  opacity: var(--t);
  translate: 0 calc((1 - var(--t)) * -90px);
  scale: calc(1.18 - var(--t) * 0.18);
  z-index: calc(var(--i) + 1);
}
@media (hover: hover) {
  .pins-art .phone:hover {
    z-index: 9;
    rotate: 0deg;
  }
}
.marker {
  position: absolute;
  left: 50%;
  top: -30px;
  width: 22px;
  height: 22px;
  margin-left: -11px;
  border-radius: 50% 50% 50% 0;
  rotate: -45deg;
  box-sizing: border-box;
  border: 6px solid var(--ikredikom-hi);
  background: var(--ikredikom);
}
.pins-art .note {
  position: absolute;
  left: 6%;
  right: 6%;
  bottom: 0;
  text-align: center;
  opacity: var(--s);
}

/* Wide, tall screens: the panel pins for a while so the scene plays out as you scroll. */
@media (min-width: 960px) and (min-height: 700px) and (prefers-reduced-motion: no-preference) {
  .stage {
    height: 230vh;
  }
  .strip.stage {
    height: 300vh;
  }
  .strip .pin,
  .pins .pin {
    position: sticky;
    top: 92px;
    height: calc(100vh - 112px);
    min-height: 600px;
  }
  .steps.stage {
    height: auto;
  }
  .art {
    min-height: 0;
  }
}

@media (max-width: 959px) {
  .pin,
  .steps .pin,
  .pins .pin,
  .strip .words {
    grid-template-columns: 1fr;
    padding: 30px 22px 28px;
    --spot-r: 300px;
  }
  .strip .words {
    padding: 0;
    gap: 0;
  }
  .pins .words {
    order: 0;
  }
  .scrim,
  .steps .scrim,
  .strip .scrim,
  .pins .scrim {
    background: linear-gradient(to bottom, color-mix(in srgb, var(--base) 80%, transparent) 45%, transparent 85%);
  }
  .steps .pin {
    padding-bottom: 40px;
  }
  /* On a phone the held phone sits small at the top, and the points scroll up under it. */
  .steps-phone {
    position: sticky;
    top: 76px;
    z-index: 3;
    order: 0;
  }
  .hold-phone {
    position: static;
    justify-items: end;
  }
  .steps-phone .phone {
    --w: 96px;
    border-radius: 16px;
    padding: 3px;
  }
  .steps-phone .phone img {
    inset: 3px;
    width: calc(100% - 6px);
    height: calc(100% - 6px);
    border-radius: 13px;
  }
  .hold-phone .note {
    display: none;
  }
  .steps-words {
    margin-top: -200px;
  }
  .steps-words .lead {
    padding-right: 110px;
  }
  .step {
    min-height: 30vh;
    padding-top: 10vh;
    padding-right: 104px;
    font-size: 17px;
  }
  .card-point {
    width: 220px;
  }
  .strip-art {
    min-height: 0;
  }
  .strip-art .phone {
    --w: 120px;
    border-radius: 18px;
  }
  .track {
    gap: 18px;
    translate: calc(20cqw * (1 - var(--s)) + var(--p, 1) * (100cqw - 100% - 44px)) 0;
  }
  .companion {
    width: 42px;
    height: auto;
    translate: none;
  }
  .strip-art .note {
    translate: none;
    font-size: 15px;
  }
  .pins-art {
    min-height: 420px;
    margin-top: 12px;
  }
  .pins-art .phone {
    --w: 96px;
    border-radius: 15px;
    padding: 3px;
  }
  .pins-art .phone img {
    border-radius: 12px;
  }
  .pins-art .note {
    font-size: 15px;
  }
}
</style>
