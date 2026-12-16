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
const flip = computed(() => props.index % 2 === 1)
// Each entry gets its own gradient shape, so three apps in a row never look like one template.
const kind = computed(() => (['eclipse', 'aura', 'ribbon'] as const)[props.index % 3])
// The screens fan out like a hand of cards, about 42° across whatever their number.
const n = computed(() => props.project.screens.length)
const step = computed(() => (n.value > 1 ? 42 / (n.value - 1) : 0))
</script>

<template>
  <!--
    A scene per app: its own night panel in the app's colours. On a wide screen the panel pins while you scroll
    past it, and the phones fan out from a stack (v-scene feeds --p); elsewhere they fan as the panel passes.
  -->
  <section :id="project.id" v-scene class="stage" :class="[`brand-${project.brand}`, { flip }]">
    <div v-tilt="0" class="pin night">
      <Grain :kind="kind" :colors="night[project.brand]" />
      <!-- A wash of the panel's base colour under the words, so the bright part of the gradient never sits behind text. -->
      <span class="scrim" aria-hidden="true" :style="{ '--base': night[project.brand][0] }"></span>

      <div class="words">
        <p v-reveal class="mono meta">
          <span class="no">No. {{ number }}</span> · {{ project.meta.join(' · ') }}
        </p>
        <h3 v-reveal="1" class="name">{{ project.name }}</h3>
        <p v-reveal="2" class="tagline">{{ project.tagline }}</p>
        <p v-reveal="3" class="stamp mono">{{ project.stamp }}</p>
        <p v-if="project.summary" v-reveal="4" class="summary">{{ project.summary }}</p>
        <ul class="points">
          <li v-for="(p, i) in project.points" :key="p" v-reveal="i + 4">{{ p }}</li>
        </ul>
        <p v-reveal="4" class="mono stack"><span class="label">Built with</span> {{ project.stack.join(' · ') }}</p>
      </div>

      <div v-if="n" class="fan" :style="{ '--step': `${step}deg` }">
        <figure
          v-for="(s, i) in project.screens"
          :key="s.src"
          class="phone"
          :style="{ '--k': i - (n - 1) / 2, zIndex: 10 - Math.abs(Math.round(i - (n - 1) / 2)) }"
        >
          <img :src="asset(s.src)" :alt="s.alt" width="540" height="1212" loading="lazy" decoding="async" />
        </figure>
        <KomaCompanion v-if="project.companion" class="companion" :size="64" />
      </div>
      <p v-if="project.note" class="note">{{ project.note }}</p>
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
  /* How far the fan has opened: 0 stacked, 1 spread, reached a little before the panel settles. */
  --s: clamp(0, calc(var(--p, 1) * 2.6 - 0.25), 1);
}
.pin {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr auto;
  column-gap: 40px;
  padding: 44px 48px;
  --spot-r: 520px;
}
.scrim {
  position: absolute !important;
  inset: 0;
  z-index: 0 !important;
  pointer-events: none;
  background: linear-gradient(to right, color-mix(in srgb, var(--base) 82%, transparent) 30%, transparent 62%);
}
.flip .scrim {
  background: linear-gradient(to left, color-mix(in srgb, var(--base) 82%, transparent) 30%, transparent 62%);
}
/* Words fill the left column and the fan and its note the right; flipped entries swap sides. */
.words {
  grid-area: 1 / 1 / 3 / 2;
  min-width: 0;
  align-self: center;
}
.fan {
  grid-area: 1 / 2;
}
.note {
  grid-area: 2 / 2;
}
.flip .words {
  grid-column: 2;
}
.flip .fan,
.flip .note {
  grid-column: 1;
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

/* The fan: every phone turns about a point far below it, so together they open like a hand of cards. */
.fan {
  position: relative;
  min-height: 470px;
  align-self: end;
}
.phone {
  --w: 150px;
  position: absolute;
  left: 50%;
  bottom: 0;
  width: var(--w);
  margin: 0 0 0 calc(var(--w) / -2);
  padding: 4px;
  background: var(--device);
  border-radius: 22px;
  outline: 1px solid var(--night-line);
  transform-origin: 50% 175%;
  rotate: calc(var(--k) * var(--step) * var(--s) + (var(--p, 1) - 0.5) * -6deg);
  translate: 0 calc((1 - var(--s)) * 40px);
  transition:
    translate 0.35s var(--ease),
    scale 0.35s var(--ease);
}
.phone img {
  width: 100%;
  height: auto;
  border-radius: 18px;
}
@media (hover: hover) {
  .phone:hover {
    z-index: 20 !important;
    translate: 0 -28px;
    scale: 1.04;
  }
}
.note {
  margin-top: 18px;
  opacity: var(--s);
  text-align: center;
  font-family: var(--serif);
  font-style: italic;
  font-size: 17px;
  line-height: 1.35;
  color: var(--night-ink);
}
/* Koma hops in beside the fan once it has opened. */
.companion {
  position: absolute;
  left: 0;
  bottom: 0;
  z-index: 30;
  opacity: var(--s);
  translate: 0 calc((1 - var(--s)) * 30px);
}

/* Wide, tall screens: the panel pins for a while so the fan plays out as you scroll. */
@media (min-width: 960px) and (min-height: 700px) and (prefers-reduced-motion: no-preference) {
  .stage {
    height: 230vh;
  }
  .pin {
    position: sticky;
    top: 92px;
    height: calc(100vh - 112px);
    min-height: 600px;
  }
  .fan {
    min-height: 0;
    height: 100%;
  }
}

@media (max-width: 959px) {
  .pin,
  .flip .pin {
    grid-template-columns: 1fr;
    grid-template-rows: auto;
    padding: 30px 22px 28px;
    --spot-r: 300px;
  }
  .words,
  .flip .words,
  .fan,
  .flip .fan,
  .note,
  .flip .note {
    grid-area: auto;
  }
  .scrim,
  .flip .scrim {
    background: linear-gradient(to bottom, color-mix(in srgb, var(--base) 80%, transparent) 45%, transparent 85%);
  }
  .fan {
    min-height: 330px;
    margin-top: 12px;
  }
  .phone {
    --w: 104px;
    border-radius: 16px;
    padding: 3px;
  }
  .phone img {
    border-radius: 13px;
  }
  .companion {
    width: 44px;
    height: auto;
  }
  .phone {
    rotate: calc(var(--k) * var(--step) * 0.72 * var(--s) + (var(--p, 1) - 0.5) * -4deg);
  }
}
</style>
