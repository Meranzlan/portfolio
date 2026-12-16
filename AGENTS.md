# Portfolio (imran.ikko.space) · Agent Index

Imran Azlan's personal portfolio: one static page, Vue 3 + Vite + TypeScript. Canonical entry point for every
agent. Product truth is in `PRODUCT.md`; the visual system is in `DESIGN.md`. Read those, not this file, for
design detail.

## Commands

```bash
npm run dev         # http://localhost:5173 (or the port Vite prints)
npm run build       # vue-tsc type-check + production build to dist/
npm run type-check  # vue-tsc only
```

## Rules

1. **Content lives in `src/content.ts`.** Adding a project, photo, screenshot or achievement means editing that file
   (images go in `public/images/`). Components only lay content out.
2. **Never invent claims.** No download counts, ratings, launch dates, awards or testimonials that the owner has not
   given. MyTax (LHDN) stays off the site until it launches. → `PRODUCT.md`
3. **The dither world** (owner, 2026-12-17; supersedes the night panels of 2026-12-16). The whole page sits on one
   dithered grain gradient (`src/world/DitherWorld.vue`) that changes colour and shape per section (`v-world`, scenes in
   `src/world/world.ts`); no panels, always dark, no theme toggle. Accent is **mustard yellow** (owner: orange looked
   too much like Claude). Newsreader headings, Inter body, JetBrains Mono metadata, 1px hairlines, no box-shadows.
   Screens print as halftone dots until hovered or centred (`HalftoneImg.vue`), headings decode in (`v-decode`), and
   JAKIM Touch has an exploded view (`ExplodedPhone.vue`). Rejected by the owner: particle portrait, ASCII footer.
   Every motion honours `prefers-reduced-motion`. → `DESIGN.md`
4. **Tokens only.** Colours, type, radii and timing come from `src/styles/tokens.css`. Never a hex in a component.
5. **Learning project.** The owner is a Flutter developer learning Vue: conventional, readable code with a short
   *why* comment where a Vue concept first appears.
6. **No new dependencies** without flagging first.

## Deploy

Push to `main` runs `.github/workflows/deploy.yml`: build, then rsync `dist/` to
`~/domains/ikko.space/public_html/imran/` on the Hostinger account that also hosts Ikko. Secrets:
`HOSTINGER_HOST`, `HOSTINGER_SSH_PORT`, `HOSTINGER_USERNAME`, `HOSTINGER_SSH_PRIVATE_KEY`.

* **Pushing to `main` deploys.** Commit and push only when the owner asks.
* The folder sits inside Ikko's `public_html/`. Ikko's `deploy-vue.yml` rsyncs that folder with `--delete` and must
  keep `--exclude='/imran/'`, or the next Ikko deploy deletes this site.
* `public/.htaccess` turns mod_rewrite on for this folder, so Ikko's SPA fallback one level up does not apply here,
  and redirects `ikko.space/imran/` to the subdomain.

## Verify

`npm run build`, then check the page at desktop (1440) and phone (390) widths in light and dark, with no sideways
page scroll on the phone.
