# Stack and dependencies

Last updated: 2026-12-31
Status: draft

## Confirmed facts

- Project: personal-proj-AE
- Populate after repository inspection.

## Unknowns / documentation gaps

- Run kenmark-init KB scan or update manually after meaningful changes.

## Runtime, frameworks, and install notes

Next.js 16.5.3 (App Router, Turbopack) + React 19.3.1 + TypeScript 5.9.3, package manager npm.

Runtime deps: `next`, `react`, `react-dom`, `three@0.188.0`. Dev deps: `typescript`, `@types/node`, `@types/react`, `@types/react-dom`, `@types/three`.

Gotcha: this machine's npm is configured with `omit=dev`, so a plain `npm install` skips TypeScript and all type packages. Install with `npm install --include=dev` or `pnpm install` (the preview manager writes `pnpm-lock.yaml`).

three.js is loaded lazily (`await import("@/lib/scene/UniverseScene")` inside `components/UniverseCanvas.tsx`) so the WebGL layer stays out of the initial bundle.

Scripts: `npm run dev`, `npm run build`, `npm run start`, `npm run typecheck`.

_Recorded by Studio run `6b364867c618fb42f0aaba8e` · convention · 2026-12-31T12:45:55.551Z_

Evidence:
- package.json
- components/UniverseCanvas.tsx
- npm config get omit -> dev
