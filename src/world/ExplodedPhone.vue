<!--
  ExplodedPhone.vue — JAKIM Touch, taken apart
  ============================================
  A tall scroll scene with a sticky stage. As you scroll, the phone tips back into an isometric view and its
  layers lift apart: the Flutter screen on top, then the native pieces under it, all named in JAKIM Touch's own
  points. The list beside it lights each layer as it separates. Reduced motion: shown fully apart, no scrolling play.
-->
<script setup lang="ts">
import type { Project } from '../content'
import { asset } from '../asset'

defineProps<{ project: Project }>()

// Top to bottom. Every line restates something JAKIM Touch's entry already says.
const layers = [
  { name: 'Flutter, Dart and GetX', what: 'One codebase for iOS, Android and Huawei.' },
  { name: 'Home-screen widgets', what: 'SwiftUI/WidgetKit and Kotlin/RemoteViews, live prayer times.' },
  { name: 'Background sync', what: 'A headless WorkManager job: location, zones, widgets, notifications.' },
  { name: 'Google or Huawei', what: 'Mobile Services detected at runtime, so maps stop crashing on Huawei.' },
  { name: 'freeRASP', what: 'Runtime protection to meet government VAPT.' },
]
</script>

<template>
  <section v-world="'jakim'" v-scene class="explode" aria-labelledby="explode-h">
    <div class="pin">
      <div class="words">
        <p class="mono kicker">No. 01 · taken apart</p>
        <h3 id="explode-h" v-decode class="title">Down to the native bits</h3>
        <p class="lede">{{ project.name }} is one Flutter app on top, and native layers under it most apps skip.</p>
        <ol class="list">
          <li v-for="(l, i) in layers" :key="l.name" :style="{ '--i': i }">
            <span class="mono no">{{ String(i + 1).padStart(2, '0') }}</span>
            <span>
              <b>{{ l.name }}</b>
              <span class="what">{{ l.what }}</span>
            </span>
          </li>
        </ol>
      </div>

      <div class="stage" aria-hidden="true">
        <div class="device">
          <!-- Drawn bottom first; --k is the height above the case once the phone comes apart. -->
          <div class="plate case" style="--k: 0"><span class="tag mono">case</span></div>
          <div class="plate rasp" style="--k: 1"><span class="tag mono">05 freeRASP</span></div>
          <div class="plate gms" style="--k: 2">
            <span class="chip mono">GMS</span><span class="chip mono">HMS</span>
            <span class="tag mono">04 services</span>
          </div>
          <div class="plate sync" style="--k: 3">
            <span class="ring"></span><span class="tag mono">03 WorkManager</span>
          </div>
          <div class="plate widgets" style="--k: 4">
            <span class="w a"></span><span class="w b"></span><span class="w c"></span>
            <span class="tag mono">02 widgets</span>
          </div>
          <div class="plate screen" style="--k: 5">
            <img :src="asset(project.screens[0]!.src)" alt="" width="540" height="1212" loading="lazy" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.explode {
  /* --p runs 0 to 1 across the section (v-scene); the stage pins at about 0.35. */
  --e: clamp(0, calc((var(--p, 1) - 0.33) / 0.55), 1);
  --tilt: clamp(0, calc(var(--e) * 3), 1);
  --spread: clamp(0, calc((var(--e) - 0.2) * 1.4), 1);
  height: 280vh;
  margin: 40px 0 80px;
}
.pin {
  position: sticky;
  top: 0;
  height: 100vh;
  max-width: var(--wide);
  margin: 0 auto;
  padding: 72px var(--gutter) 24px;
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
  align-items: center;
  gap: 32px;
}
.kicker {
  color: var(--ink-2);
}
.title {
  margin: 8px 0 12px;
  font-size: clamp(32px, 4.4vw, 54px);
  line-height: 1.05;
}
.lede {
  color: var(--ink-2);
  max-width: 40ch;
  margin: 0 0 24px;
}
.list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 14px;
}
.list li {
  display: grid;
  grid-template-columns: 34px 1fr;
  gap: 8px;
  /* Each line lights as its layer lifts off. */
  opacity: calc(0.28 + 0.72 * clamp(0, calc(var(--spread) * 5.5 - var(--i)), 1));
  translate: calc((1 - clamp(0, calc(var(--spread) * 5.5 - var(--i)), 1)) * -8px) 0;
}
.no {
  color: #f5c400;
  padding-top: 3px;
}
.list b {
  display: block;
  font-weight: 600;
}
.what {
  color: var(--ink-2);
  font-size: 15px;
}

.stage {
  height: 100%;
  display: grid;
  place-items: center;
  perspective: 1600px;
}
.device {
  position: relative;
  width: 210px;
  aspect-ratio: 540 / 1212;
  transform-style: preserve-3d;
  transform: rotateX(calc(var(--tilt) * 56deg)) rotateZ(calc(var(--tilt) * -38deg))
    translateZ(calc(var(--spread) * -150px));
}
.plate {
  position: absolute;
  inset: 0;
  border-radius: 26px;
  border: 1px solid rgba(125, 143, 214, 0.55);
  background: rgba(6, 12, 46, 0.55);
  transform: translateZ(calc(var(--k) * var(--spread) * 62px));
  display: grid;
  place-items: center;
}
.tag {
  position: absolute;
  left: 14px;
  bottom: 12px;
  font-size: 11px;
  color: #7d8fd6;
  opacity: var(--spread);
}
.case {
  background: #04081f;
  border-color: rgba(244, 239, 230, 0.25);
}
.rasp {
  background:
    repeating-linear-gradient(45deg, rgba(245, 196, 0, 0.22) 0 2px, transparent 2px 12px),
    rgba(6, 12, 46, 0.5);
}
.gms {
  grid-auto-flow: column;
  gap: 10px;
  place-content: center;
}
.chip {
  padding: 6px 10px;
  border: 1px solid #7d8fd6;
  border-radius: 999px;
  color: var(--ink);
  font-size: 12px;
}
.ring {
  width: 96px;
  aspect-ratio: 1;
  border-radius: 50%;
  border: 2px dashed #7d8fd6;
}
.widgets {
  grid-template-columns: 1fr 1fr;
  align-content: start;
  gap: 10px;
  padding: 22px 16px;
}
.w {
  height: 64px;
  border-radius: 14px;
  background: rgba(245, 196, 0, 0.75);
}
.w.c {
  grid-column: span 2;
  background: rgba(125, 143, 214, 0.6);
}
.screen {
  padding: 5px;
  background: #0a0a0e;
  border-color: rgba(244, 239, 230, 0.3);
}
.screen img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 21px;
}

@media (max-width: 859px) {
  .explode {
    height: 300vh;
  }
  .pin {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
    align-items: start;
    gap: 0;
    padding-top: 64px;
  }
  .lede {
    display: none;
  }
  .list {
    gap: 6px;
  }
  .what {
    display: none;
  }
  .title {
    font-size: 30px;
  }
  .device {
    width: 150px;
  }
}
</style>
