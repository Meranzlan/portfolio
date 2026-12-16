<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { profile, projects, experience, otherWork, skills, education } from './content'
import { asset } from './asset'
import { scrollToEl } from './motion/smooth'
import DitherWorld from './world/DitherWorld.vue'
import ParticlePortrait from './world/ParticlePortrait.vue'
import ExplodedPhone from './world/ExplodedPhone.vue'
import AsciiMark from './world/AsciiMark.vue'
import ProjectCard from './components/ProjectCard.vue'
import ImranMark from './components/ImranMark.vue'

const year = new Date().getFullYear()

// The nav is a ruled strip: it names the section you're reading and fills a line as you go down the page.
// The top button (Imran's mark) shows after a screen or so.
const scrolled = ref(false)
const far = ref(false)
// Written straight onto the header as a CSS variable, so scrolling never re-renders the page.
const header = ref<HTMLElement>()
function onScroll() {
  scrolled.value = scrollY > 12
  far.value = scrollY > innerHeight * 0.9
  const read = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)
  header.value?.style.setProperty('--read', read.toFixed(4))
}

const sections = [
  { id: 'top', label: 'Hello' },
  { id: 'work', label: 'Selected work' },
  { id: 'experience', label: 'Experience' },
  { id: 'other-work', label: 'Other work' },
  { id: 'expertise', label: 'Expertise' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Get in touch' },
]
const here = ref(0)
let watcher: IntersectionObserver | undefined

// onMounted / onBeforeUnmount pair up like initState / dispose in Flutter.
onMounted(() => {
  onScroll()
  addEventListener('scroll', onScroll, { passive: true })
  // A thin band across the upper middle of the screen: the section crossing it is the one being read.
  watcher = new IntersectionObserver(
    (entries) => {
      for (const e of entries) if (e.isIntersecting) here.value = sections.findIndex((s) => s.id === e.target.id)
    },
    { rootMargin: '-35% 0px -60% 0px' },
  )
  for (const s of sections) {
    const el = document.getElementById(s.id)
    if (el) watcher.observe(el)
  }
})
onBeforeUnmount(() => {
  removeEventListener('scroll', onScroll)
  watcher?.disconnect()
})

// The mark hops before the page glides back up.
const hopping = ref(false)
function toTop() {
  hopping.value = true
  setTimeout(() => (hopping.value = false), 500)
  scrollToEl(0)
}

// In-page links glide with the smooth scroller instead of jumping.
function jump(e: MouseEvent) {
  const a = (e.target as HTMLElement).closest('a[href^="#"]')
  const el = a && document.getElementById(a.getAttribute('href')!.slice(1))
  if (!el) return
  e.preventDefault()
  scrollToEl(el)
}
</script>

<template>
  <div @click="jump">
    <DitherWorld />
    <header ref="header" class="top" :class="{ scrolled }">
      <div class="bar">
        <a class="home" href="#top"><ImranMark /><span class="mono">imran.ikko.space</span></a>
        <!-- :key makes a new label for each section, so its little rise plays again on every change. -->
        <p :key="here" class="mono where" aria-hidden="true">
          <span class="idx">{{ String(here + 1).padStart(2, '0') }}</span> {{ sections[here]!.label }}
        </p>
        <nav class="mono nav" aria-label="Sections">
          <a href="#work">Work</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>
        </nav>
      </div>
      <span class="read-line" aria-hidden="true"></span>
    </header>

    <main>
      <!-- The intro: a night panel with the portrait taped on; it drifts up and fades as you scroll away. -->
      <section id="top" v-world="'hero'" v-scene="'leave'" class="frame intro-wrap">
        <div v-tilt="0" class="intro night">
          <figure v-reveal v-tilt="10" class="polaroid">
            <span class="tape" aria-hidden="true"></span>
            <ParticlePortrait :src="asset(profile.portrait.src)" :alt="profile.portrait.alt" />
            <figcaption>hello, I’m Imran</figcaption>
          </figure>
          <div class="intro-words">
            <p v-reveal="1" class="mono">{{ profile.role }} · {{ profile.location }}</p>
            <h1 v-reveal="2" class="name">{{ profile.name }}</h1>
            <p v-reveal="3" class="pitch">{{ profile.pitch }}</p>
            <p v-reveal="4" class="aside">{{ profile.now }}</p>
            <p v-reveal="5" class="buttons">
              <a v-tilt="8" class="btn solid" :href="`mailto:${profile.email}`">Email</a>
              <a v-tilt="8" class="btn" :href="profile.linkedin" rel="noopener" target="_blank">LinkedIn</a>
              <a v-tilt="8" class="btn" :href="profile.github" rel="noopener" target="_blank">GitHub</a>
            </p>
          </div>
          <a class="cue mono" href="#work" aria-label="Scroll to selected work">Selected work ↓</a>
        </div>
      </section>

      <section id="work" v-world="'build'" class="frame section">
        <h2 v-reveal v-decode class="heading wrap">Selected work</h2>
        <div class="stages">
          <template v-for="(p, i) in projects" :key="p.id">
            <ProjectCard :project="p" :index="i" />
            <!-- After JAKIM Touch: the same app taken apart, layer by layer. -->
            <ExplodedPhone v-if="p.brand === 'jakim'" :project="p" />
          </template>
        </div>
      </section>

      <!-- Experience: a timeline whose line draws itself as you scroll down it. -->
      <section id="experience" v-world="'story'" class="wrap section">
        <h2 v-reveal v-decode class="heading">Experience</h2>
        <div v-scene class="timeline">
          <span class="line" aria-hidden="true"></span>
          <article v-for="r in experience" :key="r.company" v-reveal v-tilt="3" class="role card">
            <span class="dot" aria-hidden="true"></span>
            <div class="mono side">
              <p>{{ r.when }}</p>
              <p>{{ r.company }}</p>
              <p>{{ r.where }}</p>
            </div>
            <div class="main">
              <h3 class="title">{{ r.title }}</h3>
              <div v-for="w in r.work" :key="w.name" class="work">
                <p class="work-name">
                  {{ w.name }}<span v-if="w.client" class="client"> · {{ w.client }}</span>
                </p>
                <ul class="bullets">
                  <li v-for="pt in w.points" :key="pt">{{ pt }}</li>
                </ul>
              </div>
              <p class="mono">{{ r.stack.join(' · ') }}</p>
            </div>
          </article>
        </div>
      </section>

      <!-- Other work: two notes taped onto the page at slightly different angles. -->
      <section id="other-work" v-world="'story'" class="wrap section">
        <h2 v-reveal v-decode class="heading">Other work</h2>
        <div class="notes">
          <article v-for="(o, i) in otherWork" :key="o.name" v-reveal="i" v-tilt="6" class="card taped" :class="`n${i}`">
            <span class="tape" aria-hidden="true"></span>
            <p class="mono">{{ o.when }} · {{ o.context }}</p>
            <h3 class="title small">{{ o.name }}</h3>
            <p>{{ o.note }}</p>
          </article>
        </div>
      </section>

      <!-- Expertise: big italic lines that drift sideways, alternating direction, as you scroll past. -->
      <section id="expertise" v-world="'story'" v-scene class="section skills">
        <h2 v-reveal v-decode class="heading wrap">Areas of expertise</h2>
        <div v-for="(g, i) in skills" :key="g.name" class="drift" :class="{ back: i % 2 }">
          <p class="mono">{{ g.name }}</p>
          <p class="words-line">
            <template v-for="(item, j) in g.items" :key="item"
              ><span v-if="j" class="sep" aria-hidden="true"> · </span>{{ item }}</template
            >
          </p>
        </div>
      </section>

      <!-- Education: each school a ruled entry with its grades inked on as a stamp. -->
      <section id="education" v-world="'story'" class="wrap section">
        <h2 v-reveal v-decode class="heading">Education</h2>
        <div v-for="(e, i) in education" :key="e.school" v-reveal="i" class="study">
          <div class="mono side">
            <p>{{ e.when }}</p>
            <p>{{ e.where }}</p>
          </div>
          <div>
            <h3 class="title">{{ e.title }}</h3>
            <p>{{ e.school }}</p>
          </div>
          <p class="mono grade" :class="`g${i}`">{{ e.note }}</p>
        </div>
      </section>

      <section id="contact" v-world="'contact'" class="frame section">
        <div v-tilt="0" class="contact night">
          <h2 v-reveal v-decode class="big">Get in touch</h2>
          <p v-reveal="1" class="contact-text">
            The quickest way to reach me is email:
            <a class="link" :href="`mailto:${profile.email}`">{{ profile.email }}</a>. I’m also on
            <a class="link" :href="profile.linkedin" rel="noopener" target="_blank">LinkedIn</a> and
            <a class="link" :href="profile.github" rel="noopener" target="_blank">GitHub</a>.
          </p>
        </div>
      </section>
    </main>

    <footer class="wrap mono foot">
      <AsciiMark />
      <p>© {{ year }} {{ profile.fullName }}</p>
    </footer>

    <button type="button" class="up" :class="{ show: far, hopping }" aria-label="Back to the top" @click="toTop">
      <ImranMark :size="26" still />
      <span class="mono">Top</span>
    </button>
  </div>
</template>

<style scoped>
/* Two widths: night panels run wide, reading sections stay narrower. */
.frame {
  max-width: var(--wide);
  margin: 0 auto;
  padding: 0 12px;
}
.wrap {
  max-width: var(--container);
  margin-left: auto;
  margin-right: auto;
  padding-left: var(--gutter);
  padding-right: var(--gutter);
}

/* The nav is a ruled strip on the page's own paper; a terracotta line under it fills as you read down. */
.top {
  position: sticky;
  top: 0;
  z-index: 40;
  background: var(--canvas);
  transition: border-color 0.3s;
  border-bottom: 1px solid transparent;
}
.scrolled {
  border-bottom-color: var(--hairline);
}
.bar {
  max-width: var(--wide);
  margin: 0 auto;
  height: 60px;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 16px;
  padding: 0 24px;
}
.read-line {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  background: var(--accent);
  transform-origin: left;
  scale: var(--read, 0) 1;
}
.where {
  margin: 0;
  color: var(--ink);
  white-space: nowrap;
}
.where .idx {
  color: var(--accent);
  margin-right: 6px;
}
@media (prefers-reduced-motion: no-preference) {
  .where {
    animation: rise 0.3s var(--ease);
  }
  @keyframes rise {
    from {
      opacity: 0;
      translate: 0 8px;
    }
  }
}
.nav {
  justify-self: end;
}
.home {
  display: flex;
  align-items: center;
  gap: 12px;
  justify-self: start;
}
.home,
.nav a {
  text-decoration: none;
  color: var(--ink-2);
  transition: color var(--hover);
}
.home:hover,
.nav a:hover {
  color: var(--accent);
}
.nav {
  display: flex;
  align-items: center;
  gap: 20px;
}

/* Intro */
.intro-wrap {
  padding-top: 8px;
}
.intro {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 56px;
  align-items: center;
  min-height: min(720px, calc(100vh - 96px));
  padding: 72px 64px 88px;
  --spot-r: 560px;
  --glow: var(--kraft);
}
/* As the intro scrolls off, its words drift up and fade a little faster than the page. */
.intro > .polaroid,
.intro-words {
  translate: 0 calc(var(--p, 0) * -90px);
  opacity: calc(1 - var(--p, 0) * 1.1);
}
.polaroid {
  position: relative;
  margin: 0;
  justify-self: center;
  width: 100%;
  max-width: 280px;
  padding: 12px 12px 42px;
  background: #fff;
  color: #1e1e1c;
  rotate: -4deg;
}
.polaroid img {
  width: 100%;
  height: auto;
}
.polaroid figcaption {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 11px;
  text-align: center;
  font-family: var(--serif);
  font-style: italic;
  font-size: 17px;
}
.tape {
  position: absolute;
  top: -12px;
  left: 50%;
  width: 92px;
  height: 26px;
  background: rgba(214, 196, 160, 0.78);
  translate: -50% 0;
  rotate: -4deg;
  z-index: 1;
}
.name {
  font-size: clamp(48px, 8vw, 96px);
  line-height: 1;
  margin-top: 12px;
}
.pitch {
  margin-top: 22px;
  max-width: 34em;
  font-size: 18px;
}
.aside {
  margin-top: 16px;
  font-family: var(--serif);
  font-style: italic;
  font-size: 18px;
  color: var(--night-ink-2);
}
.buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 28px;
}
/* Paper and ink buttons with mono labels, like tabs cut from the page. */
.btn {
  --glow: var(--accent);
  --spot-r: 90px;
  overflow: hidden;
  padding: 10px 16px;
  border: 1px solid var(--night-ink);
  border-radius: 4px;
  background: transparent;
  color: var(--night-ink);
  text-decoration: none;
  font-family: var(--mono);
  font-size: 12px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.btn.solid {
  background: var(--night-ink);
  color: #1e1e1c;
}
.cue {
  position: absolute;
  left: 50%;
  bottom: 22px;
  translate: -50% 0;
  color: var(--night-ink-2);
  text-decoration: none;
}
@media (prefers-reduced-motion: no-preference) {
  .cue {
    animation: nudge 2.4s ease-in-out infinite;
  }
  @keyframes nudge {
    50% {
      translate: -50% 6px;
    }
  }
}

/* Sections */
.section {
  padding-top: 72px;
  padding-bottom: 8px;
}
/* Section titles read like a notebook's month divider: italic serif, then a hairline to the edge. */
.heading {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: clamp(28px, 3.4vw, 38px);
  font-style: italic;
  margin-bottom: 32px;
}
.heading::after {
  content: '';
  flex: 1;
  border-top: 1px solid var(--hairline);
}
.stages {
  display: grid;
  gap: 28px;
}

/* Paper cards with a hairline edge; v-tilt adds the lean and the light. */
.card {
  --glow: var(--accent);
  background: var(--paper);
  border: 1px solid var(--hairline);
  border-radius: var(--radius-card);
}
.title {
  font-size: 26px;
  margin-bottom: 12px;
}
.title.small {
  font-size: 22px;
  margin: 8px 0 6px;
}

.timeline {
  position: relative;
  display: grid;
  gap: 24px;
  padding-left: 36px;
}
.line {
  position: absolute;
  left: 9px;
  top: 8px;
  bottom: 8px;
  width: 2px;
  background: var(--accent);
  transform-origin: top;
  scale: 1 var(--p, 1);
}
.line::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--hairline);
  z-index: -1;
}
.role {
  display: grid;
  grid-template-columns: 30% 1fr;
  gap: 32px;
  padding: 26px 28px;
}
.dot {
  position: absolute;
  left: -33px;
  top: 30px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--canvas);
  border: 2px solid var(--accent);
}
.side p + p {
  margin-top: 2px;
}
.work + .work {
  margin-top: 14px;
}
.work-name {
  font-weight: 600;
}
.client {
  font-weight: 400;
  color: var(--ink-2);
}
.bullets {
  padding-left: 18px;
  margin: 6px 0 16px;
}
.bullets li + li {
  margin-top: 4px;
}
.bullets li::marker {
  color: var(--accent);
}

.notes {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 28px;
  align-items: start;
  padding-top: 12px;
}
.taped {
  position: relative;
  padding: 30px 28px 26px;
}
.n0 {
  rotate: -1.6deg;
}
.n1 {
  rotate: 1.8deg;
  margin-top: 48px;
}
.taped .tape {
  top: -13px;
  width: 84px;
  height: 24px;
  background: var(--tape);
}

.skills {
  overflow: hidden;
}
.drift {
  max-width: var(--wide);
  margin: 0 auto;
  padding: 16px var(--gutter);
  border-top: 1px solid var(--hairline);
  /* Each line slides a little as the section passes; odd lines go the other way. */
  translate: calc((var(--p, 0.5) - 0.5) * 90px) 0;
}
.drift.back {
  translate: calc((var(--p, 0.5) - 0.5) * -90px) 0;
}
.drift:last-child {
  border-bottom: 1px solid var(--hairline);
}
.words-line {
  margin-top: 4px;
  font-family: var(--serif);
  font-style: italic;
  font-size: clamp(22px, 3vw, 36px);
  line-height: 1.25;
  letter-spacing: var(--tracking-tight);
}
.sep {
  color: var(--accent);
  font-style: normal;
}

.study {
  position: relative;
  display: grid;
  grid-template-columns: 30% 1fr auto;
  gap: 32px;
  align-items: center;
  padding: 26px 0;
  border-top: 1px solid var(--hairline);
}
.grade {
  padding: 8px 12px;
  border: 2px solid var(--accent);
  border-radius: 6px;
  color: var(--accent);
  font-weight: 600;
  max-width: 15em;
  text-align: center;
}
.g0 {
  rotate: -4deg;
}
.g1 {
  rotate: 3deg;
}

/* Contact */
.contact {
  padding: 96px 64px;
  text-align: center;
  --spot-r: 520px;
  --glow: var(--accent);
}
.big {
  font-size: clamp(44px, 7vw, 88px);
  font-style: italic;
}
.contact-text {
  max-width: 34em;
  margin: 22px auto 0;
  font-size: 18px;
}
.contact .link {
  color: var(--night-ink);
}

.foot {
  padding-top: 32px;
  padding-bottom: 40px;
}

/* Back to the top: Imran's mark on a paper tag; it hops when pressed. */
.up {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 40;
  display: grid;
  justify-items: center;
  gap: 4px;
  padding: 10px 10px 8px;
  border: 1px solid var(--hairline);
  border-radius: 8px;
  background: var(--paper);
  color: var(--ink-2);
  cursor: pointer;
  opacity: 0;
  translate: 0 16px;
  pointer-events: none;
  transition:
    opacity 0.3s,
    translate 0.3s var(--ease);
}
.up .mono {
  font-size: 10px;
}
.up.show {
  opacity: 1;
  translate: 0 0;
  pointer-events: auto;
}
@media (prefers-reduced-motion: no-preference) {
  .up.hopping :deep(.mark) {
    animation: hop 0.5s var(--ease);
  }
  @keyframes hop {
    40% {
      transform: translateY(-14px);
    }
  }
}

@media (max-width: 760px) {
  .nav a,
  .where {
    display: none;
  }
  .bar {
    grid-template-columns: 1fr auto;
    padding: 0 12px 0 16px;
  }
  .intro {
    grid-template-columns: 1fr;
    gap: 28px;
    padding: 48px 22px 72px;
    min-height: 0;
  }
  .polaroid {
    max-width: 210px;
  }
  .pitch,
  .contact-text {
    font-size: 16.5px;
  }
  .section {
    padding-top: 56px;
  }
  .timeline {
    padding-left: 24px;
  }
  .line {
    left: 4px;
  }
  .dot {
    left: -26px;
  }
  .role,
  .study {
    grid-template-columns: 1fr;
    gap: 8px;
  }
  .grade {
    justify-self: start;
    margin-top: 6px;
  }
  .notes {
    grid-template-columns: 1fr;
  }
  .n1 {
    margin-top: 0;
  }
  .drift {
    translate: calc((var(--p, 0.5) - 0.5) * 40px) 0;
  }
  .drift.back {
    translate: calc((var(--p, 0.5) - 0.5) * -40px) 0;
  }
  .role {
    padding: 22px 20px;
  }
  .contact {
    padding: 64px 22px;
  }
}
</style>
