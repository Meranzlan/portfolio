/*
 * The colours of the night panels' moving gradients (Grain.vue): a base, a glow, a highlight and a spark.
 * WebGL needs them as numbers, so they live here rather than in tokens.css. Each app's panel wears that app's colours.
 */
export const night = {
  hero: ['#14141c', '#2f4a7a', '#d8c4a2', '#d97d62'],
  contact: ['#121212', '#3a2a24', '#d97d62', '#d8c4a2'],
  jakim: ['#060c2e', '#0b1a5c', '#7d8fd6', '#f5c400'],
  fitxp: ['#0e1326', '#2b5c8f', '#a9c6e0', '#88d0d6'],
  ikredikom: ['#1c0509', '#8e0e1f', '#ffd4d9', '#e3a33a'],
} as const

export type Palette = readonly [string, string, string, string]
