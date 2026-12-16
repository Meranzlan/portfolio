---
name: Imran Azlan · Portfolio
description: Editorial Tactile Minimalism. High-end stationery with digital utility.
colors:
  light: { canvas: "#FAF8F5", surface: "#F2EFE9", ink: "#1E1E1C", ink-2: "#7A756D", accent: "#C86D51", accent-tint: "#F4E6E1", hairline: "#E5E0D8" }
  dark:  { canvas: "#121212", surface: "#1C1C1A", ink: "#E8E4DC", ink-2: "#9A948B", accent: "#D97D62", accent-tint: "rgba(217,125,98,0.14)", hairline: "#2A2A27" }
typography:
  serif: "Newsreader (variable, 500, with italic), tracking -0.02em: name, headings, italic section dividers"
  sans: "Inter (variable), 16.5px / 1.6: body"
  mono: "JetBrains Mono (variable), 12–13px: dates, companies, stacks, tags"
---

> **Current look: the dither world (owner, 2026-12-17).** One fixed dithered gradient behind the whole page, eased
> to each section's scene (`src/world/`); the night panels below are melted into it (`src/world/world.css`). The page
> is always dark (no toggle). Accent is mustard yellow: `#E3B341` on the world, `#A67C12` / `#E0B03C` in the token
> file, with the logo and favicon in mustard too. Published apps carry Google Play / App Store links and Seri links
> serimuka.app (`stores`, `site` in `content.ts`), as plain tags, not the stores' badges. Screens are halftone until
> hovered or centred; headings decode from ASCII; JAKIM Touch's "Down to the native bits" exploded view sits after its
> entry. The owner rejected the particle portrait and the ASCII footer. Sections below describe the earlier rounds where
> they differ.

# Design: Editorial Tactile Minimalism

The owner's spec (2026-11-23). It replaces the FitXP dark look from 2026-11-11. Warm paper surfaces, hairline ink
borders, a classic editorial serif and monospace technical metadata. No drop shadows, no neon gradients, no
corporate SaaS clutter.

## Rules

- **Tokens** live in `src/styles/tokens.css`. Light is primary. Dark applies under `prefers-color-scheme: dark`
  unless the visitor picked a theme with the header toggle (`data-theme` on `<html>`, saved in `localStorage`;
  `index.html` applies it before paint).
- **Elevation is a hairline.** 1px solid `--hairline` separates sections and frames cards. Never a box-shadow.
- **Radii:** 28px night panels, 14px paper cards, 10px buttons. No pills: stacks and skills are plain text
  (owner, 2026-11-23: pills looked too generated).
- **Junk journal** (superseded for Selected work by the night panels, 2026-12-16; kept for the record) (owner, 2026-11-23, draft A with bits of C and D): the page is dotted paper (`--dot` grid). Each
  selected project is a journal entry on `--paper`: a ticket stub in the app's own colour (`--jakim`, `--fitxp`,
  `--ikredikom`, with a `-hi` highlight) and a punched edge, a rotated ink stamp (`--x-stamp`), and a collage of up
  to three phones taped (`--tape`) onto a cut card in the app's colour. A handwritten-style note (italic serif,
  `--note`) sits under the collage. Screens past the third go in a row of small taped phones under the entry.
- **Alternating sides:** collages sit right, then left, then right, so the column reads as one continuous journal.
  On phones every entry is one column with the collage under the words.
- **Metadata** (`.mono`) is uppercase JetBrains Mono with 0.06em tracking. A project's stack is one mono line.
- **Portrait** is the full photo, uncropped, as a taped polaroid captioned "hello, I'm Imran".
- **Koma** (Seri's companion, first stage, blue, as in the app's dark theme) stands under Seri's slider beside the note. Seri's screens are the Seri website's dark-mode renders with sample data (debug ribbon painted out).
- **Seri** is the app once called FitXP (renamed 2026-12-07); its tokens are `--seri*`.
- **Logo** (owner's pick, 2026-12-16, draft B "Typing tile"): `ImranMark.vue`, one soft terracotta tile with block eyes on two feet and a blinking cursor beside it, in the nav; `public/favicon.svg` is the same drawing.
- **Section titles** are italic Newsreader with a hairline running to the edge, like the notebook's month divider.
- Reference: Imran's Stitch mobile mock "Tactile Stationery Minimalist" (2026-11-23), adapted to a web page.
- **Accent** (`--accent`) is for link underlines, focus rings and the one status line.
- **Fonts** are self-hosted in `src/assets/fonts/` with their OFL licences.

## Motion and night panels (owner, 2026-12-16)

Brought over from the Seri website. The paper page is broken by **night panels** (`.night`, 28px radius): the intro,
one per selected project, and Get in touch. Each sits on `Grain.vue`, a WebGL gradient with film grain and a Bayer
dither (aura, ribbon or eclipse), in the app's own colours (`src/styles/night.ts`, the only hex outside tokens.css,
because WebGL needs numbers). A scrim of the panel's base colour keeps the bright part away from the words. Ink on
night panels is fixed (`--night-ink`) in both themes.

- `v-reveal` (`src/motion/reveal.ts`): rises in the first time it scrolls into view; a number staggers it.
- `v-tilt` (`src/motion/tilt.ts`): leans toward the cursor with a soft light (`--glow`) on fine pointers; `v-tilt="0"`
  is the light only.
- `v-scene` (`src/motion/scene.ts`): scroll progress into `--p`. The intro drifts up and fades as it leaves; the
  Experience timeline draws its line; Areas of expertise lines drift sideways, alternating direction.
- **Projects** (owner, 2026-12-16, after trying a compass orbit and a step-through for JAKIM Touch): JAKIM Touch and
  Seri share the proven layout, words across the top and a horizontal slider of screens underneath with the points
  as glass cards between them (paired by `pointScreens` where given), on gentle hills; swipe, trackpad, drag with a
  mouse, arrow keys or the ← → buttons. i-Kredikom 2.0 is the contrast: words right, screens dropping onto a dotted
  map on pins, pinned while it plays. i-Kredikom 2.0: words right, screens dropping onto a dotted map on pins.
- On screens at least 960 × 700 each project panel pins (sticky) while its fan plays; smaller screens scroll normally.
- Lenis smooth scrolling (`src/motion/smooth.ts`).
- **Own details, not Seri's** (owner, 2026-12-16: the first round copied the Seri website's nav and buttons). The nav
  is a ruled paper strip, no pill or blur: logo and site name, the section being read ("02 Selected work"), links,
  and a terracotta line under it that fills as you read down. Back to the top is Imran's mark on a small paper tag
  that hops. Night panels have 10px corners and a ticket-stub punched top edge; the dither is coarser (3px cells,
  5 levels) for a printed feel. Buttons are paper and ink with mono labels; point cards are dashed torn-off notes.
- Reduced motion: no Lenis, no pinning, no tilt, scenes rest at their end state and the gradients hold a still frame.

## Layout

Night panels run 1180px wide; reading sections sit in a centred 960px container with 24px gutters.

1. **Header:** the mark and mono site name, the current section, section links and the theme toggle; the section
   label and links hide under 760px; the toggle stays.
2. **Intro (night):** the taped polaroid beside the mono role and place, a large serif name, the pitch, the italic
   "currently" line and Email / LinkedIn / GitHub buttons.
3. **Selected work:** one night panel per app (JAKIM Touch, Seri, i-Kredikom 2.0): number and meta, serif name,
   tagline, stamp in the app's highlight, bullets, stack line, every screen in that app's own scene, and the
   handwritten note.
4. **Experience:** paper cards on a timeline, 30% mono / 70% content. **Other work:** two taped notes at different
   angles. **Areas of expertise:** full-width italic serif lines under a mono label. **Education:** ruled entries with
   the grades as a rotated ink stamp. Everything stacks under 760px.
5. **Get in touch (night):** email, LinkedIn and GitHub as text links. No phone number.
