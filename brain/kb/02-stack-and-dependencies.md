# Stack and dependencies

Last updated: 2026-12-31
Status: draft

## Confirmed facts

- Project: personal-proj-AE
- Populate after repository inspection.

## Unknowns / documentation gaps

- Run kenmark-init KB scan or update manually after meaningful changes.

## Runtime, frameworks, and install notes

Next.js 16.5.3 (App Router, Turbopack) + React 19.3.1 + TypeScript 5.9.3, package manager pnpm 10.28.0.

Runtime deps: `next`, `react`, `react-dom`, `three@0.188.0`. Dev deps: `typescript`, `@types/node`, `@types/react`, `@types/react-dom`, `@types/three`.

Install dependencies with `pnpm install --frozen-lockfile`. The repository tracks `pnpm-lock.yaml`.

three.js is loaded lazily (`await import("@/lib/scene/UniverseScene")` inside `components/UniverseCanvas.tsx`) so the WebGL layer stays out of the initial bundle.

Scripts: `pnpm run dev`, `pnpm run build`, `pnpm run start`, `pnpm run typecheck`.

_Recorded by Studio run `6b364867c618fb42f0aaba8e` · convention · 2026-12-31T12:45:55.551Z_

Evidence:
- package.json
- components/UniverseCanvas.tsx
- pnpm-lock.yaml

Vercel CI runs `typecheck:ci` with Turborepo. The task generates Next.js types before running the existing TypeScript check. Production builds continue to run through Vercel deployments.
