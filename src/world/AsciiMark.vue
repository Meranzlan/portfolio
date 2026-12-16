<!--
  AsciiMark.vue — Imran's mark typed out in letters, for the footer
  ================================================================
  The typing tile drawn in ASCII: the tile spelt in IMRANAZLAN, the eyes left blank, the feet in = and the caret in |,
  which blinks like the real one. Generated from ImranMark's shapes; it's text, so it stays crisp at any size.
-->
<script setup lang="ts">
const art = [
  ``,
  `    IMRANAZLANIMRANAZLANIMRANAZ`,
  `  LANIMRANAZLANIMRANAZLANIMRANAZL         ||||`,
  ` ANIMRANAZLANIMRANAZLANIMRANAZLAN         ||||`,
  ` IMRANAZLANI  MRANAZL  ANIMRANAZLA        ||||`,
  ` NIMRANAZLA   NIMRAN   AZLANIMRANA        ||||`,
  ` ZLANIMRANA   ZLANIM   RANAZLANIMR        ||||`,
  ` ANAZLANIMRA  NAZLANI  MRANAZLANIM        ||||`,
  ` RANAZLANIMRANAZLANIMRANAZLANIMRAN        ||||`,
  ` AZLANIMRANAZLANIMRANAZLANIMRANAZ         ||||`,
  `  LANIMRANAZLANIMRANAZLANIMRANAZ          ||||`,
  `     LANIMRANAZLANIMRANAZLANIM`,
  ``,
  `      ========       ========`,
  `     =========      ==========`,
  `      =======        ========`,
  ``,
]
// Each line split into runs, so the caret's | can blink on its own.
const lines = art.map((l) => l.split(/(\|+)/).filter(Boolean).map((t) => ({ t, caret: t[0] === '|' })))
</script>

<template>
  <pre class="ascii" aria-hidden="true"><template v-for="(line, i) in lines" :key="i"><span v-for="(run, j) in line" :key="j" :class="{ caret: run.caret }">{{ run.t }}</span>{{ '\n' }}</template></pre>
</template>

<style scoped>
.ascii {
  margin: 0 0 18px;
  font-family: var(--mono);
  font-size: clamp(7px, 1.6vw, 11px);
  line-height: 1.05;
  color: var(--accent);
  opacity: 0.85;
  user-select: none;
}
.caret {
  color: var(--ink);
  animation: blink 1.1s steps(1) infinite;
}
@keyframes blink {
  50% {
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .caret {
    animation: none;
  }
}
</style>
