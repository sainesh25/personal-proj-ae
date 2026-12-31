"use client";

import { DISTANCE_MESSAGES } from "@/lib/messages";
import { delay } from "@/lib/ui";

type DistanceSceneProps = {
  onNext: () => void;
};

function DistanceSky() {
  return (
    <svg
      className="distance-sky"
      viewBox="0 0 420 156"
      role="img"
      aria-label="Two glowing lights in different cities, joined by a dotted arc with a heart in the middle"
    >
      <defs>
        <linearGradient id="distance-arc" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffd48a" />
          <stop offset="50%" stopColor="#ff9ec2" />
          <stop offset="100%" stopColor="#c9a8ff" />
        </linearGradient>
      </defs>

      <path
        className="distance-sky__arc"
        d="M62 108 Q210 6 358 108"
        fill="none"
        stroke="url(#distance-arc)"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.85"
      />

      <g className="distance-sky__node">
        <circle cx="62" cy="108" r="28" fill="rgba(255,212,138,0.1)" />
        <circle cx="62" cy="108" r="13" fill="rgba(255,212,138,0.26)" />
        <circle cx="62" cy="108" r="5.5" fill="#ffeccb" />
        <circle cx="62" cy="108" r="2.4" fill="#ffffff" />
      </g>

      <g className="distance-sky__node distance-sky__node--right">
        <circle cx="358" cy="108" r="28" fill="rgba(201,168,255,0.1)" />
        <circle cx="358" cy="108" r="13" fill="rgba(201,168,255,0.26)" />
        <circle cx="358" cy="108" r="5.5" fill="#e6d8ff" />
        <circle cx="358" cy="108" r="2.4" fill="#ffffff" />
      </g>

      <text
        x="62"
        y="150"
        textAnchor="middle"
        fill="#ffeccb"
        fontSize="21"
        letterSpacing="1.2"
      >
        Ayna
      </text>
      <text
        x="358"
        y="150"
        textAnchor="middle"
        fill="#f2e1f2"
        fontSize="21"
        letterSpacing="1.2"
      >
        Sai
      </text>

      <g className="distance-sky__heart">
        <path
          d="M12 20.6S3.1 15 3.1 8.9C3.1 5.4 5.8 3 8.9 3c1.7 0 3.1.9 3.1 2.2C12 3.9 13.4 3 15.1 3c3.1 0 5.8 2.4 5.8 5.9 0 6.1-8.9 11.7-8.9 11.7Z"
          fill="#ff86ae"
          transform="translate(190.5 32) scale(1.6)"
        />
      </g>

      <circle cx="150" cy="30" r="1.6" fill="#ffffff" opacity="0.7" />
      <circle cx="286" cy="24" r="1.4" fill="#ffe9c2" opacity="0.75" />
      <circle cx="322" cy="52" r="1.5" fill="#ffffff" opacity="0.6" />
      <circle cx="112" cy="58" r="1.3" fill="#ffcfe2" opacity="0.7" />
    </svg>
  );
}

export function DistanceScene({ onNext }: DistanceSceneProps) {
  return (
    <section className="scene" aria-labelledby="distance-title">
      <p className="eyebrow reveal" style={delay(60)}>
        {DISTANCE_MESSAGES.eyebrow}
      </p>

      <div className="reveal" style={delay(220)}>
        <DistanceSky />
      </div>

      <h2 id="distance-title" className="quote reveal" style={delay(460)}>
        {DISTANCE_MESSAGES.lines[0]}
      </h2>
      <p className="quote quote--soft reveal" style={delay(760)}>
        {DISTANCE_MESSAGES.lines[1]}
      </p>

      <div className="actions">
        <button
          type="button"
          className="btn btn--ghost reveal"
          style={delay(1040)}
          onClick={onNext}
        >
          <span>Find your stars</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  );
}
