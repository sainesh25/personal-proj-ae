"use client";

import { Piglets } from "@/components/Piglets";
import { delay } from "@/lib/ui";

type CelebrationSceneProps = {
  onNext: () => void;
};

export function CelebrationScene({ onNext }: CelebrationSceneProps) {
  return (
    <section className="scene" aria-labelledby="celebration-title">
      <p className="eyebrow reveal" style={delay(80)}>
        Midnight · January 1, 2027
      </p>

      <h2 id="celebration-title" className="headline reveal" style={delay(200)}>
        Happy New Year, <em>my piggy</em>
      </h2>

      <div className="reveal" style={delay(420)}>
        <Piglets party />
      </div>

      <p className="quote quote--soft reveal" style={delay(640)}>
        I hope 2027 is gentle with you and full of little reasons to smile.
      </p>

      <div className="actions">
        <button
          type="button"
          className="btn btn--primary reveal"
          style={delay(860)}
          onClick={onNext}
        >
          <span>Read daddy's letter</span>
          <span className="btn__hearts" aria-hidden="true">
            💗
          </span>
        </button>
      </div>
    </section>
  );
}
