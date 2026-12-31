"use client";

import Image from "next/image";
import ourNight from "@/public/our-night.webp";
import { Piglets } from "@/components/Piglets";
import { FINALE_LETTER } from "@/lib/messages";
import { delay } from "@/lib/ui";

type FinaleSceneProps = {
  onGift: () => void;
};

const TITLE = "Happy New Year, Dumboo!";

export function FinaleScene({ onGift }: FinaleSceneProps) {
  const letterStart = 1100;
  const letterStep = 850;

  return (
    <section className="finale-screen" aria-labelledby="finale-title">
      <div className="scene scene--finale">
        <div className="finale-title-wrap">
          <h2 id="finale-title" className="finale-title">
            {TITLE}
          </h2>
        </div>

        <div className="finale-art">
          <div className="reveal" style={delay(520)}>
            <Piglets />
          </div>
          <figure className="keepsake">
            <Image
              src={ourNight}
              alt="Ayna and daddy leaning close together by the waterfront at night"
              sizes="(max-width: 480px) 30vw, 176px"
            />
            <figcaption>Wish to take pics like these with you in real, Jellybee.</figcaption>
          </figure>
        </div>

        <div className="finale-copy">
          <div className="finale-letter">
            {FINALE_LETTER.map((line, index) => (
              <p key={line} className="reveal" style={delay(letterStart + index * letterStep)}>
                {line}
              </p>
            ))}
          </div>

          <p
            className="finale-signature reveal"
            style={delay(letterStart + FINALE_LETTER.length * letterStep)}
          >
            With all my love, Your Daddy
          </p>
        </div>


      </div>
      <button type="button" className="btn btn--primary" onClick={onGift}>
        One last gift <span aria-hidden="true">&#127873;</span>
      </button>
    </section>
  );
}
