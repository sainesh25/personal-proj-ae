"use client";

import Image from "next/image";
import portrait from "@/public/ayna-cartoon.webp";
import { OPENING_LINES } from "@/lib/messages";
import { delay } from "@/lib/ui";

type OpeningSceneProps = {
  onEnter: () => void;
};

export function OpeningScene({ onEnter }: OpeningSceneProps) {
  return (
    <section className="scene scene--opening" aria-labelledby="opening-title">
      <p className="eyebrow reveal" style={delay(80)}>
        New Year 2027
      </p>

      <div className="ayna-sticker reveal" style={delay(140)}>
        <Image
          src={portrait}
          alt="Cartoon of Ayna waving in her blue cardigan and cat-eye glasses"
          sizes="(max-width: 640px) 128px, 152px"
          className="ayna-sticker__portrait"
          loading="eager"
        />
      </div>

      <h1 id="opening-title" className="site-title reveal" style={delay(220)}>
        Our Little Universe
      </h1>
      <p className="site-subtitle reveal" style={delay(560)}>
        For my piggy, with love
      </p>

      <div className="divider reveal" style={delay(780)} aria-hidden="true" />

      <div className="opening-lines">
        {OPENING_LINES.map((line, index) => (
          <p key={line} className="reveal" style={delay(900 + index * 950)}>
            {line}
          </p>
        ))}
      </div>

      <div className="actions">
        <button
          type="button"
          className="btn btn--primary reveal"
          style={delay(900 + OPENING_LINES.length * 950)}
          onClick={onEnter}
        >
          <span>Open your surprise</span>
          <span className="btn__hearts" aria-hidden="true">
            💗
          </span>
        </button>
      </div>
    </section>
  );
}
