"use client";

import { pad2, type CountdownParts } from "@/lib/time";
import { delay } from "@/lib/ui";

type CountdownSceneProps = {
  parts: CountdownParts | null;
  onNext: () => void;
};

const UNITS = [
  { key: "days", label: "Days" },
  { key: "hours", label: "Hours" },
  { key: "minutes", label: "Minutes" },
  { key: "seconds", label: "Seconds" },
] as const;

export function CountdownScene({ parts, onNext }: CountdownSceneProps) {
  const isMidnight = parts?.isMidnight ?? false;

  return (
    <section className="scene" aria-labelledby="countdown-title">
      <p className="eyebrow reveal" style={delay(60)}>
        Until our next chapter
      </p>

      <h2 id="countdown-title" className="headline reveal" style={delay(200)}>
        Counting down to <em>2027</em>
      </h2>

      <div
        className="countdown"
        role="group"
        aria-label="Time remaining until January 1, 2027 at midnight"
      >
        {UNITS.map((unit, index) => (
          <div
            key={unit.key}
            className="countdown__unit reveal"
            style={delay(340 + index * 90)}
          >
            <span className="countdown__value">{parts ? pad2(parts[unit.key]) : "--"}</span>
            <span className="countdown__label">{unit.label}</span>
          </div>
        ))}
      </div>

      <p
        className={`countdown__caption${isMidnight ? " countdown__caption--live" : ""}`}
        aria-live="polite"
      >
        {isMidnight
          ? "It's here — Happy New Year, EllyBee 💗"
          : "until January 1, 2027 · midnight"}
      </p>

      <p className="quote quote--soft reveal" style={delay(700)}>
        I wish I could hold your hand while we count down, my piggy.
      </p>

      <div className="actions">
        <button
          type="button"
          className="btn btn--ghost reveal"
          style={delay(900)}
          onClick={onNext}
        >
          <span>Continue</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  );
}
