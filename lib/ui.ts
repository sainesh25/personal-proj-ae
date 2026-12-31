import type { CSSProperties } from "react";

/** Stagger helper: exposes a `--delay` custom property to the `.reveal` animation. */
export function delay(ms: number): CSSProperties {
  return { "--delay": `${ms}ms` } as CSSProperties;
}
