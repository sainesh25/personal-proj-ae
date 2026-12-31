"use client";

import { useEffect, useState } from "react";
import { getCountdown, type CountdownParts } from "@/lib/time";

/**
 * Ticks once per second. Returns null until mounted so the server render
 * never disagrees with the client clock.
 */
export function useCountdown(): CountdownParts | null {
  const [parts, setParts] = useState<CountdownParts | null>(null);

  useEffect(() => {
    let timer: number | undefined;

    const tick = () => {
      const next = getCountdown();
      setParts(next);
      if (next.isMidnight) {
        if (timer !== undefined) window.clearInterval(timer);
        return;
      }
      timer = window.setTimeout(tick, 250);
    };

    tick();

    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);

  return parts;
}
