# UI and routes

Last updated: 2026-12-31
Status: draft

## Confirmed facts

- Project: personal-proj-AE
- Populate after repository inspection.

## Unknowns / documentation gaps

- Run kenmark-init KB scan or update manually after meaningful changes.

## Single-route stage machine and visual layers

One route (`app/page.tsx`) renders `components/Experience.tsx`, a client-side stage machine over 7 stages: 0 opening, 1 hero, 2 distance, 3 wish, 4 countdown, 5 celebration, 6 finale. Stage is mirrored on `<main data-stage data-entered>` and drives everything else.

Layer stack (z-index): 0 `.universe-canvas` (three.js), 1 `.confetti` (2D canvas), 2 `.veil` (vignette gradients), 3 `.stage-host` (scenes), 4 `.topbar`, 5 `.chapters` (dots, arrows keys also step stages).

Scene components live in `components/scenes/*`; each returns `<section class="scene">` with `.reveal` + `--delay` (helper `delay()` in `lib/ui.ts`).

Design tokens in `app/globals.css` `:root` (rose/gold/lavender on deep night, Cormorant Garamond display + Inter body via `next/font/google` variables `--font-display-family` / `--font-body-family`).

Fixed layout pitfalls solved: `.confetti` needs explicit `width/height:100%` (absolutely positioned replaced element otherwise keeps its 300x150 intrinsic size); `.scene--finale` must NOT use `justify-content:center` with `overflow-y:auto` because over-tall content escapes the scroll origin — it now uses default flex-start with reduced type/teddy sizes so the finale fits at 1440x900 and 390x844 without scrolling.

`prefers-reduced-motion: reduce` collapses all animation durations/delays in CSS and stops the WebGL loop (`UniverseScene.setReducedMotion`).

_Recorded by Studio run `6b364867c618fb42f0aaba8e` · verified_change · 2026-12-31T12:45:55.564Z_

Evidence:
- components/Experience.tsx
- app/globals.css
- temp/measure.mjs output

## 2027 view legibility: dimmed neon + copy scrim

Problem (measured): on stages 1–4 the glowing 3D "2027" rendered near-white (peak luminance ≈0.98, glyph cores clipping) behind the copy, so foreground text contrast collapsed to 1.0–1.8:1 at desktop (1440×900), laptop (1366×768) and mobile (390×844).

Fix, scoped to the views that show the 2027 (hero, distance, wish, countdown):
- `lib/scene/neon2027.ts` exports `NEON_CORE_COLOR` / `NEON_HALO_COLOR`; `UniverseScene.updateNeon` scales the core colour and halo opacity by `brightness = this.mode === "showcase" ? 0.5 : 1`, and `setMode` drops bloom strength to 0.62 for `showcase` (celebration 1.15, finale 1.0, ambient 0.8 unchanged). `showcase` covers exactly stages 1–4, so opening/celebration/finale keep their previous look.
- `components/Experience.tsx` mirrors those stages on `<main data-neon="true|false">` (`NEON_STAGES`); `app/globals.css` paints a dark scrim as `.experience[data-neon="true"] .scene::before` (radial for the centered scenes, bottom-weighted gradient for `.scene--hero`). `.scene` becomes `position: relative` only under that flag; `::before` uses `z-index:-1; pointer-events:none`.

Result (same harness, desktop/laptop/mobile across stages 1–4): worst-case contrast 6.3:1 at the brightest background pixel and 7.9–13.5:1 at p98; whole-frame mean luminance dropped ~0.27 → ~0.07–0.10 and the share of bright pixels from ~34% to 5–12%, while the 2027 still glows (peak ≈0.93).

Measurement gotcha for future contrast checks: hiding `.stage-host` also hides the scrim; hide `.scene > *` instead so the pseudo-element stays in the captured background.

_Recorded by Studio run `6b3650c6c618fb42f0aaba94` · verified_change · 2026-12-31T13:08:08.061Z_

Evidence:
- lib/scene/neon2027.ts
- lib/scene/UniverseScene.ts
- components/Experience.tsx
- app/globals.css
- temp/contrast-all before/after-scrim JSON
- temp/scrim-check.mjs output

## One-viewport chapters

The stage host measures its usable area and scales an oversized chapter to fit. This also runs when a chapter's content changes, including the gift question and photo reveal. The letter places the piglets and keepsake together above the copy on phones, and alongside the copy in wide, short viewports.
