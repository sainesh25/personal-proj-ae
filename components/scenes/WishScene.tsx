"use client";

import { useEffect, useRef, useState } from "react";
import { STAR_NOTES, WISH_MESSAGES } from "@/lib/messages";
import { CONSTELLATION_STARS } from "@/lib/scene/constellationStars";
import { delay } from "@/lib/ui";

type WishSceneProps = {
  onNext: () => void;
  onWish: () => void;
};

export function WishScene({ onNext, onWish }: WishSceneProps) {
  const [opened, setOpened] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [hasSky, setHasSky] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const draw = useRef<(opened: readonly number[]) => void>(null);
  const complete = opened.length === CONSTELLATION_STARS.length;

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    void import("@/lib/scene/loveConstellation").then(({ mountConstellation }) => {
      if (cancelled) return;
      const sky = mountConstellation(element);
      dispose = sky.dispose;
      draw.current = sky.draw;
      sky.draw([]);
      setHasSky(true);
    }).catch(() => {
      // The text and star counter also work without WebGL.
    });
    return () => {
      cancelled = true;
      draw.current = null;
      dispose?.();
    };
  }, []);

  useEffect(() => {
    if (hasSky) draw.current?.(opened);
  }, [hasSky, opened]);

  return (
    <section className="scene" aria-labelledby="wish-title">
      <h2 id="wish-title" className="headline">Pick a star, my piggy</h2>
      <div className="love-sky" data-complete={complete} data-webgl={hasSky}>
        <div ref={host} className="love-sky__canvas" aria-hidden="true" />
        {complete && !hasSky && <span className="love-sky__heart" aria-hidden="true">?</span>}
        {CONSTELLATION_STARS.map(({ x, y, name }, index) => {
          const visited = opened.includes(index);
          return (
            <button
              key={name}
              type="button"
              className="love-sky__star"
              style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
              aria-label={visited ? `${name}, note discovered` : name}
              aria-pressed={selected === index}
              data-visited={visited}
              onClick={() => {
                setSelected(index);
                if (visited) return;
                setOpened([...opened, index]);
                if (opened.length + 1 === CONSTELLATION_STARS.length) onWish();
              }}
            >
              <span aria-hidden="true">?</span>
            </button>
          );
        })}
      </div>
      <div className="love-sky__note" aria-live="polite" aria-atomic="true">
        <p>{selected === null ? "Tap any star for a little note from daddy." : STAR_NOTES[selected]}</p>
        <span>{complete ? "You lit up the whole heart ?" : `${opened.length} of ${CONSTELLATION_STARS.length} notes found`}</span>
      </div>

      <p className="quote quote--soft reveal" style={delay(820)}>
        {WISH_MESSAGES.lines[0]}
      </p>

      <div className="actions">
        <button
          type="button"
          className="btn btn--ghost reveal"
          style={delay(1100)}
          onClick={onNext}
        >
          <span>See the countdown</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  );
}
