# Known risks and decisions

Last updated: 2026-12-31
Status: draft

## Confirmed facts

- Project: personal-proj-AE
- Populate after repository inspection.

## Unknowns / documentation gaps

- Run kenmark-init KB scan or update manually after meaningful changes.

## Decisions and risks for the New Year 2027 experience

Decisions
- No external image/font/model assets: every visual is generated in code. "2027" is built from `TubeGeometry` strokes (`lib/scene/neon2027.ts`, glyph outlines in `STROKES`), lit by additive halos plus `UnrealBloomPass`; the finale title is CSS 3D text (gradient fill + extruded `::before` copy) so it stays crisp at any size.
- WebGL scene is fully procedural: sky-dome gradient shader, 2200 twinkling stars, heart-shaped firework particles (parametric heart curve) and gold bursts on one 4200-particle pool, flash sprites, 3 shooting stars, ACES tone mapping + bloom + OutputPass.
- Confetti is a separate 2D canvas (`components/ConfettiLayer.tsx`) in gold/pastel palette so it composites above WebGL but below text.
- Teddy bears are hand-authored SVG (`components/TeddyBears.tsx`: `TeddyCelebration`, `TeddyHug`) rather than raster art.

Risks / limits
- Requires WebGL. `UniverseCanvas` catches constructor/import failures and the CSS night gradient remains as backdrop, but stars/fireworks/2027 then disappear.
- Software rendering (headless SwiftShader) logs "GPU stall due to ReadPixels" warnings; harmless and only seen under screenshot tooling.
- Midnight transition is time-based and was verified by unit-checking `getCountdown` plus code review, not by waiting for the real clock.
- Finale fits without scrolling at 1440x900 and 390x844; on short viewports (e.g. 1366x768) the scene scrolls internally.

_Recorded by Studio run `6b364867c618fb42f0aaba8e` · decision · 2026-12-31T12:46:01.587Z_

Evidence:
- lib/scene/neon2027.ts
- lib/scene/UniverseScene.ts
- components/ConfettiLayer.tsx
- components/TeddyBears.tsx
- temp/verify.mjs output
