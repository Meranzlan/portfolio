<script setup lang="ts">
import { computed, ref } from "vue";
import type { Project } from "../content";
import { night } from "../styles/night";
import { asset } from "../asset";
import HalftoneImg from "../world/HalftoneImg.vue";
import KomaCompanion from "./KomaCompanion.vue";

// defineProps declares what the parent passes in, like a Flutter widget's final fields.
const props = defineProps<{ project: Project; index: number }>();

// computed() is a derived value that updates when its inputs change, like a getter on a Flutter widget.
const number = computed(() => String(props.index + 1).padStart(2, "0"));

// Two scenes, so the three entries don't read as one template (owner, 2026-12-16). JAKIM Touch and Seri: the words
// across the top, then a slider of screens with the points riding between them. i-Kredikom: its screens drop
// onto a map like pins, beside the words.
const scene = computed(() =>
  props.project.brand === "ikredikom" ? "pins" : "strip",
);
const kind = computed(
  () => (["eclipse", "ribbon", "aura"] as const)[props.index % 3],
);
const n = computed(() => props.project.screens.length);
const base = computed(() => night[props.project.brand][0]);

// The slider's order: each point right after the screen it talks about (pointScreens), or spread evenly.
type Item = { kind: "screen"; i: number } | { kind: "point"; i: number };
const strip = computed<Item[]>(() => {
  const out: Item[] = [];
  const pts = props.project.points.length;
  const paired = props.project.pointScreens;
  if (paired) {
    paired.forEach((s, p) =>
      out.push({ kind: "screen", i: s }, { kind: "point", i: p }),
    );
    props.project.screens.forEach((_, i) => {
      if (!paired.includes(i)) out.push({ kind: "screen", i });
    });
    return out;
  }
  const every = Math.max(1, Math.floor(n.value / Math.max(1, pts)));
  let p = 0;
  props.project.screens.forEach((_, i) => {
    out.push({ kind: "screen", i });
    if ((i + 1) % every === 0 && p < pts) out.push({ kind: "point", i: p++ });
  });
  while (p < pts) out.push({ kind: "point", i: p++ });
  return out;
});

// The slider scrolls natively (swipe, trackpad, the buttons, arrow keys); with a mouse it can also be dragged.
const rail = ref<HTMLElement>();
const nudge = (dir: number) =>
  rail.value?.scrollBy({
    left: dir * rail.value.clientWidth * 0.7,
    behavior: "smooth",
  });
let drag: { x: number; left: number } | null = null;
function down(e: PointerEvent) {
  if (e.pointerType !== "mouse" || !rail.value) return;
  drag = { x: e.clientX, left: rail.value.scrollLeft };
  rail.value.classList.add("dragging");
}
function move(e: PointerEvent) {
  if (drag && rail.value)
    rail.value.scrollLeft = drag.left - (e.clientX - drag.x);
}
function up() {
  drag = null;
  rail.value?.classList.remove("dragging");
}

// Where each dropped pin lands on the map, and its lean (i-Kredikom has four screens; extras wrap around).
const spots = [
  { x: 4, y: 14, r: -7 },
  { x: 30, y: 2, r: 4 },
  { x: 54, y: 18, r: -3 },
  { x: 76, y: 6, r: 8 },
];
</script>

<template>
  <section
    :id="project.id"
    v-world="project.brand"
    v-scene
    class="stage"
    :class="[`brand-${project.brand}`, scene]"
  >
    <div v-tilt="0" class="pin night" :style="{ '--base': base }">
      <div class="words">
        <div class="lead">
          <p v-reveal class="mono meta">
            <span class="no">No. {{ number }}</span> ·
            {{ project.meta.join(" · ") }}
          </p>
          <h3 v-reveal="1" v-decode class="name">{{ project.name }}</h3>
          <p v-reveal="2" class="tagline">{{ project.tagline }}</p>
          <p v-reveal="3" class="stamp mono">{{ project.stamp }}</p>
          <p v-if="project.summary" v-reveal="4" class="summary">
            {{ project.summary }}
          </p>
        </div>
        <div class="detail">
          <ul v-if="scene === 'pins'" class="points">
            <li v-for="(p, i) in project.points" :key="p" v-reveal="i + 3">
              {{ p }}
            </li>
          </ul>
          <p v-reveal="4" class="mono stack">
            <span class="label">Built with</span>
            {{ project.stack.join(" · ") }}
          </p>
          <p v-if="project.stores || project.site" v-reveal="5" class="stores">
            <a
              v-if="project.site"
              v-tilt="8"
              class="store"
              :href="project.site"
              rel="noopener"
              target="_blank"
            >
              <span class="mono">Visit</span>
              {{ project.site.replace(/^https:\/\/|\/$/g, "") }}
            </a>
            <template v-if="project.stores">
              <a
                v-tilt="8"
                class="store"
                :href="project.stores.play"
                rel="noopener"
                target="_blank"
              >
                <span class="mono">Get it on</span> Google Play
              </a>
              <a
                v-tilt="8"
                class="store"
                :href="project.stores.apple"
                rel="noopener"
                target="_blank"
              >
                <span class="mono">Download on the</span> App Store
              </a>
            </template>
          </p>
        </div>
      </div>

      <!-- JAKIM Touch and Seri: a slider of screens on gentle hills, the points riding between them. -->
      <div v-if="scene === 'strip'" class="art strip-art">
        <div
          ref="rail"
          class="rail"
          tabindex="0"
          role="region"
          :aria-label="`${project.name} screens and highlights`"
          data-lenis-prevent-horizontal
          @pointerdown="down"
          @pointermove="move"
          @pointerup="up"
          @pointerleave="up"
          @keydown.right.prevent="nudge(1)"
          @keydown.left.prevent="nudge(-1)"
        >
          <template v-for="(it, k) in strip" :key="`${it.kind}-${it.i}`">
            <figure
              v-if="it.kind === 'screen'"
              class="phone"
              :style="{ '--i': k }"
            >
              <HalftoneImg
                :src="asset(project.screens[it.i]!.src)"
                :alt="project.screens[it.i]!.alt"
              />
            </figure>
            <p v-else class="card-point" :style="{ '--i': k }">
              <span class="mono step-no">{{
                String(it.i + 1).padStart(2, "0")
              }}</span>
              {{ project.points[it.i] }}
            </p>
          </template>
        </div>
        <div class="under">
          <KomaCompanion
            v-if="project.companion"
            class="companion"
            :size="52"
          />
          <p v-if="project.note" class="note">{{ project.note }}</p>
          <span class="arrows">
            <button
              type="button"
              class="arrow"
              aria-label="Previous"
              @click="nudge(-1)"
            >
              ←
            </button>
            <button
              type="button"
              class="arrow"
              aria-label="Next"
              @click="nudge(1)"
            >
              →
            </button>
          </span>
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
          <HalftoneImg :src="asset(s.src)" :alt="s.alt" />
        </figure>
        <p v-if="project.note" class="note">{{ project.note }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Store links for apps that are out: plain ink tags, not the stores' own badges. */
.stores {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 18px 0 0;
}
.store {
  display: grid;
  padding: 8px 14px;
  border: 1px solid var(--hairline);
  border-radius: 6px;
  color: var(--ink);
  text-decoration: none;
  font-weight: 600;
  line-height: 1.2;
  transition:
    border-color var(--hover),
    background-color var(--hover);
}
.store .mono {
  font-size: 10px;
  font-weight: 400;
  color: var(--ink-2);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
.store:hover {
  border-color: var(--accent);
  background: var(--accent-tint);
}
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
.phone :deep(.ht) {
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
.step-no {
  color: var(--glow);
}

/* ---------- Strip (JAKIM Touch, Seri): words across the top, a slider underneath ---------- */
.strip .pin {
  row-gap: 26px;
  padding-left: 0;
  padding-right: 0;
}
.strip .scrim {
  background: linear-gradient(
    to bottom,
    color-mix(in srgb, var(--base) 82%, transparent) 30%,
    transparent 60%
  );
}
.strip .words {
  display: grid;
  grid-template-columns: 1fr 1.1fr;
  gap: 44px;
  align-self: start;
  padding: 0 48px;
}
.strip .detail {
  align-self: end;
}
.strip .summary {
  font-size: 15.5px;
}
.rail {
  display: flex;
  align-items: center;
  gap: 24px;
  overflow-x: auto;
  scroll-snap-type: x proximity;
  scroll-padding: 0 48px;
  padding: 40px 48px 34px;
  scrollbar-width: thin;
  scrollbar-color: var(--night-line) transparent;
  cursor: grab;
  /* The row glides in from the right the first time the panel comes into view. */
  translate: calc((1 - var(--s)) * 20%) 0;
  opacity: calc(0.2 + var(--s) * 0.8);
}
.rail.dragging {
  cursor: grabbing;
  scroll-snap-type: none;
  user-select: none;
}
.rail:focus-visible {
  outline-offset: -4px;
}
.strip-art .phone {
  --w: 150px;
  position: relative;
  flex: none;
  scroll-snap-align: start;
  /* Hills: the row rises and dips, like the steps up Seri's mountain. */
  translate: 0 calc(sin(var(--i) * 1.3) * 22px);
  rotate: calc(sin(var(--i) * 2.1) * 3deg);
  transition: translate 0.35s var(--ease);
}
@media (hover: hover) {
  .strip-art .phone:hover {
    translate: 0 -14px;
  }
}
.card-point {
  flex: none;
  scroll-snap-align: start;
  width: 250px;
  padding: 18px 20px;
  /* A torn-off note: dashed edge, a little paper tint, no glass. */
  border: 1px dashed color-mix(in srgb, var(--night-ink) 45%, transparent);
  border-radius: 6px;
  background: color-mix(in srgb, var(--night-ink) 7%, transparent);
  font-size: 15px;
  line-height: 1.5;
  translate: 0 calc(sin(var(--i) * 1.3) * 22px);
}
.card-point .step-no {
  display: block;
  margin-bottom: 6px;
}
.under {
  display: flex;
  align-items: end;
  gap: 16px;
  padding: 0 48px;
}
.under .note {
  flex: 1;
}
.arrows {
  display: flex;
  gap: 8px;
  margin-left: auto;
}
.arrow {
  width: 44px;
  height: 44px;
  border: 1px solid var(--night-ink);
  border-radius: 4px;
  background: transparent;
  color: var(--night-ink);
  font-size: 18px;
  cursor: pointer;
}
.arrow:hover {
  background: color-mix(in srgb, var(--night-ink) 14%, transparent);
}
.companion {
  flex: none;
}

/* ---------- Pins (i-Kredikom): map left, words right ---------- */
.pins .pin {
  grid-template-columns: 1.05fr 1fr;
}
.pins .words {
  order: 2;
}
.pins .scrim {
  background: linear-gradient(
    to left,
    color-mix(in srgb, var(--base) 82%, transparent) 30%,
    transparent 62%
  );
}
.pins-art {
  min-height: 560px;
  /* The map: a dot grid fading at the edges. */
  background: radial-gradient(var(--night-line) 1.2px, transparent 1.4px) 0 0 /
    20px 20px;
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

@media (min-width: 960px) and (min-height: 700px) and (prefers-reduced-motion: no-preference) {
  .pins.stage {
    height: 230vh;
  }
  .pins .pin {
    position: sticky;
    top: 92px;
    height: calc(100vh - 112px);
    min-height: 600px;
  }
  .pins-art {
    min-height: 0;
  }
}

@media (max-width: 959px) {
  .pin,
  .pins .pin {
    grid-template-columns: 1fr;
    padding: 30px 22px 28px;
    --spot-r: 300px;
  }
  .strip .pin {
    padding: 30px 0 24px;
  }
  .strip .words {
    grid-template-columns: 1fr;
    gap: 0;
    padding: 0 22px;
  }
  .pins .words {
    order: 0;
  }
  .strip .detail {
    margin-top: 16px;
  }
  .scrim,
  .strip .scrim,
  .pins .scrim {
    background: linear-gradient(
      to bottom,
      color-mix(in srgb, var(--base) 80%, transparent) 45%,
      transparent 85%
    );
  }
  .rail {
    gap: 16px;
    padding: 30px 22px 26px;
    scroll-padding: 0 22px;
  }
  .strip-art .phone {
    --w: 124px;
    border-radius: 18px;
  }
  .card-point {
    width: 220px;
  }
  .under {
    padding: 0 22px;
  }
  .under .note {
    font-size: 15px;
  }
  .companion {
    width: 42px;
    height: auto;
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
@media (prefers-reduced-motion: reduce) {
  .rail {
    scroll-behavior: auto;
  }
}
</style>
