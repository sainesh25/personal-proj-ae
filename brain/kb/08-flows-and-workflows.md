# Flows and workflows

Last updated: 2026-12-31
Status: draft

## Confirmed facts

- Project: personal-proj-AE
- Populate after repository inspection.

## Unknowns / documentation gaps

- Run kenmark-init KB scan or update manually after meaningful changes.

## Story flow and midnight auto-transition

Flow: opening gate (3 lines + "Step into our little universe") → hero ("New year, same favorite person." / "365 more days of choosing you.") → distance (SVG arc between two lights) → wish (tap the star → firework volley + confetti burst) → countdown to 2027-01-01 00:00 local time → celebration (teddy bears + confetti) → finale (glowing title + hugging bears + letter + replay).

`useCountdown` (`lib/hooks/useCountdown.ts`) ticks every 250ms via setTimeout, returns null until mounted (no hydration mismatch) and stops at midnight (`isMidnight`).

Auto-transition: an effect in `components/Experience.tsx` watches `countdown.isMidnight` (guarded by a ref so it fires once). If the viewer is past the opening gate and before the celebration, the stage jumps to celebration; `celebrateSignal` increments whenever the stage enters celebration, which triggers `UniverseScene.celebrate()` (firework volley) and a confetti burst. If midnight has already passed when the page loads, the opening gate's enter button routes straight to celebration.

Entering celebration/finale switches the WebGL mode to `celebration` / `finale` (denser heart fireworks, shooting stars, confetti active).

_Recorded by Studio run `6b364867c618fb42f0aaba8e` · verified_change · 2026-12-31T12:45:55.575Z_

Evidence:
- components/Experience.tsx
- lib/hooks/useCountdown.ts
- lib/time.ts
