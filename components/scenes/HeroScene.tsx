"use client";

import { HERO_MESSAGES } from "@/lib/messages";
import { delay } from "@/lib/ui";

type HeroSceneProps = {
  onNext: () => void;
};

export function HeroScene({ onNext }: HeroSceneProps) {
  return (
    <section className="scene scene--hero" aria-labelledby="hero-title">
      <p className="eyebrow reveal" style={delay(120)}>
        {HERO_MESSAGES.eyebrow}
      </p>

      <h2 id="hero-title" className="headline headline--hero">
        <span className="headline__line reveal" style={delay(320)}>
          {HERO_MESSAGES.lines[0]}
        </span>
        <span className="headline__line reveal" style={delay(880)}>
          {HERO_MESSAGES.lines[1]}
        </span>
      </h2>

      <div className="actions">
        <button
          type="button"
          className="btn btn--ghost reveal"
          style={delay(1300)}
          onClick={onNext}
        >
          <span>Under the same sky</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  );
}
