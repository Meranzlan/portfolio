<!--
  ImranMark.vue — Imran's own mark (owner's pick, 2026-12-16: draft B, "Typing tile")
  ====================================================================================
  Drawn the Koma way: one soft tile with block eyes and no mouth, on two tile feet, and a text cursor blinking
  beside it as if it's writing code. It bobs and blinks unless the visitor asks for reduced motion.
-->
<script setup lang="ts">
// `still` keeps it from bobbing, for small copies such as the back-to-top button.
withDefaults(defineProps<{ size?: number; still?: boolean }>(), { size: 30, still: false })
</script>

<template>
  <svg class="mark" :class="{ still }" :height="size" :width="size * 1.59" viewBox="-4 -4 118 74" aria-hidden="true">
    <g class="body">
      <rect class="tile" x="0" y="0" width="64" height="50" rx="16" />
      <g class="eyes">
        <rect x="20" y="16" width="6" height="14" rx="2" />
        <rect x="38" y="16" width="6" height="14" rx="2" />
      </g>
    </g>
    <rect class="foot" x="8" y="54" width="18" height="12" rx="5" />
    <rect class="foot" x="38" y="54" width="18" height="12" rx="5" />
    <rect class="caret" x="80" y="6" width="8" height="40" rx="3" />
  </svg>
</template>

<style scoped>
.mark {
  display: block;
  overflow: visible;
}
.tile {
  fill: var(--accent);
}
.eyes rect {
  fill: var(--paper);
}
.foot {
  fill: color-mix(in srgb, var(--accent) 72%, var(--ink));
}
.caret {
  fill: var(--ink);
}
@media (prefers-reduced-motion: no-preference) {
  .mark:not(.still) .body {
    animation: bob 2.8s ease-in-out infinite;
  }
  .mark:not(.still) .eyes {
    transform-box: fill-box;
    transform-origin: center;
    animation: blink 5s infinite;
  }
  .mark:not(.still) .caret {
    animation: caret 1.1s steps(1) infinite;
  }
  @keyframes bob {
    50% {
      transform: translateY(-4px);
    }
  }
  @keyframes blink {
    0%,
    93%,
    100% {
      transform: scaleY(1);
    }
    96% {
      transform: scaleY(0.1);
    }
  }
  @keyframes caret {
    50% {
      opacity: 0;
    }
  }
}
</style>
