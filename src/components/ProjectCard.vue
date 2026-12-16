<script setup lang="ts">
import { computed } from 'vue'
import type { Project } from '../content'
import { night } from '../styles/night'
import { asset } from '../asset'
import Grain from './Grain.vue'
import KomaCompanion from './KomaCompanion.vue'

// defineProps declares what the parent passes in, like a Flutter widget's final fields.
const props = defineProps<{ project: Project; index: number }>()

// computed() is a derived value that updates when its inputs change, like a getter on a Flutter widget.
const number = computed(() => String(props.index + 1).padStart(2, '0'))

// Each app gets a scene of its own, so three entries in a row never read as one template (owner, 2026-12-16):
// JAKIM Touch's screens orbit a compass ring, FitXP's slide past like a walk, i-Kredikom's drop onto a map like pins.
const scenes = { jakim: 'orbit', fitxp: 'strip', ikredikom: 'pins' } as const
const scene = computed(() => scenes[props.project.brand])
const kind = computed(() => ({ orbit: 'eclipse', strip: 'ribbon', pins: 'aura' } as const)[scene.value])
const n = computed(() => props.project.screens.length)
const base = computed(() => night[props.project.brand][0])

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
      <Grain :kind="kind" :colors="night[project.brand]" />
      <!-- A wash of the panel's base colour under the words, so the bright part of the gradient never sits behind text. -->
      <span class="scrim" aria-hidden="true"></span>

      <div class="words">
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
          <ul class="points">
            <li v-for="(p, i) in project.points" :key="p" v-reveal="i + 3">{{ p }}</li>
          </ul>
          <p v-reveal="4" class="mono stack"><span class="label">Built with</span> {{ project.stack.join(' · ') }}</p>
        </div>
      </div>

      <!-- JAKIM Touch: a compass ring; the screens ride round it as you scroll and the needle settles. -->
      <div v-if="scene === 'orbit'" class="art orbit-art">
        <div class="ring" aria-hidden="true"><span class="needle"></span></div>
        <figure v-for="(s, i) in project.screens" :key="s.src" class="phone" :style="{ '--a': `${(360 / n) * i}deg` }">
          <img :src="asset(s.src)" :alt="s.alt" width="540" height="1212" loading="lazy" decoding="async" />
        </figure>
        <p v-if="project.note" class="note">{{ project.note }}</p>
      </div>

      <!-- FitXP: a row of screens on gentle hills that slides sideways while the panel holds; Koma walks along. -->
      <div v-else-if="scene === 'strip'" class="art strip-art">
        <div class="track">
          <figure v-for="(s, i) in project.screens" :key="s.src" class="phone" :style="{ '--i': i }">
            <img :src="asset(s.src)" :alt="s.alt" width="540" height="1212" loading="lazy" decoding="async" />
          </figure>
        </div>
        <div class="walk">
          <KomaCompanion v-if="project.companion" class="companion" :size="56" />
          <p v-if="project.note" class="note">{{ project.note }}</p>
        </div>
      </div>

      <!-- i-Kredikom: a dotted map; each screen drops in on its pin, one after another. -->
      <div v-else class="art pins-art">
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
.brand-fitxp {
  --glow: var(--fitxp-water);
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

/* ---------- Orbit (JAKIM Touch): words left, compass right ---------- */
.orbit .pin {
  grid-template-columns: 1fr 1.05fr;
}
.orbit .scrim {
  background: linear-gradient(to right, color-mix(in srgb, var(--base) 82%, transparent) 30%, transparent 62%);
}
.orbit-art {
  --R: 205px;
  --rot: calc(var(--p, 1) * -150deg);
  min-height: 560px;
}
.ring {
  position: absolute;
  left: 50%;
  top: 50%;
  width: calc(var(--R) * 2);
  aspect-ratio: 1;
  translate: -50% -50%;
  border-radius: 50%;
  border: 1.5px solid color-mix(in srgb, var(--glow) 55%, transparent);
  rotate: var(--rot);
  scale: calc(0.7 + var(--s) * 0.3);
  opacity: var(--s);
}
.ring::before {
  content: '';
  position: absolute;
  inset: 10px;
  border-radius: 50%;
  /* Compass ticks: a thin mark every 10°, drawn as a conic stripe masked to a band inside the rim. */
  background: repeating-conic-gradient(var(--night-ink-2) 0 0.7deg, transparent 0.7deg 10deg);
  -webkit-mask: radial-gradient(closest-side, transparent 90%, #000 91%);
  mask: radial-gradient(closest-side, transparent 90%, #000 91%);
  opacity: 0.6;
}
.needle {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 4px;
  height: 46%;
  translate: -50% -100%;
  transform-origin: 50% 100%;
  background: linear-gradient(var(--glow), transparent);
  border-radius: 2px;
}
.orbit-art .phone {
  --w: 104px;
  left: 50%;
  top: 50%;
  margin: calc(var(--w) * -1.12) 0 0 calc(var(--w) / -2);
  border-radius: 16px;
  padding: 3px;
  /* Out along the ring at its angle, then turned back upright, so the screens ride round without tipping. */
  transform: rotate(calc(var(--a) + var(--rot))) translateY(calc(var(--R) * -1 * var(--s)))
    rotate(calc((var(--a) + var(--rot)) * -1));
}
.orbit-art .phone img {
  border-radius: 13px;
}
@media (hover: hover) {
  .orbit-art .phone:hover {
    z-index: 5;
    scale: 1.25;
    transition: scale 0.3s var(--ease);
  }
}
.orbit-art .note {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 190px;
  translate: -50% -50%;
  text-align: center;
  opacity: var(--s);
}

/* ---------- Strip (FitXP): words across the top, screens sliding underneath ---------- */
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
.strip .points {
  margin-top: 4px;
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
  .pin {
    position: sticky;
    top: 92px;
    height: calc(100vh - 112px);
    min-height: 600px;
  }
  .art {
    min-height: 0;
  }
}

@media (max-width: 959px) {
  .pin,
  .orbit .pin,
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
  .orbit .scrim,
  .strip .scrim,
  .pins .scrim {
    background: linear-gradient(to bottom, color-mix(in srgb, var(--base) 80%, transparent) 45%, transparent 85%);
  }
  .orbit-art {
    --R: 118px;
    min-height: 360px;
  }
  .orbit-art .phone {
    --w: 70px;
    border-radius: 12px;
    padding: 2px;
  }
  .orbit-art .phone img {
    border-radius: 10px;
  }
  .orbit-art .note {
    width: 120px;
    font-size: 14px;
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
    translate: calc(var(--p, 1) * 20cqw) 0;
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
