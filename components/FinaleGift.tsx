"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import giftPhoto from "@/public/finale-gift.webp";

const ANSWERS = [
  { theme: "stars", icon: "✦", label: "More than all the stars" },
  { theme: "moon", icon: "☾", label: "To the moon and back" },
  { theme: "kiss", icon: "♥", label: "Infinity, plus one kiss" },
  { theme: "dodge", icon: "♡", label: "I don't love you" },
];

const DODGE_MESSAGES = [
  "Oink! That answer grew legs.",
  "Catch me if you can, my piggy!",
  "That tile just snorted and ran.",
  "Boing! It hopped to another corner.",
  "Breaking news: tiny heart escapes again.",
  "The piggy patrol saw everything.",
];

const HEARTS = [
  [-105, -44, -22],
  [-73, -93, 14],
  [-35, -115, -13],
  [10, -128, 12],
  [48, -103, 21],
  [87, -76, -15],
  [108, -38, 26],
] as const;

async function playGiftPop() {
  if (!window.AudioContext) return;

  const context = new AudioContext();
  try {
    if (context.state === "suspended") await context.resume();

    const now = context.currentTime;
    const bubble = context.createOscillator();
    const gain = context.createGain();
    bubble.type = "sine";
    bubble.frequency.setValueAtTime(470, now);
    bubble.frequency.exponentialRampToValueAtTime(980, now + 0.032);
    bubble.frequency.exponentialRampToValueAtTime(310, now + 0.15);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.16, now + 0.009);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    bubble.connect(gain).connect(context.destination);
    bubble.addEventListener("ended", () => {
      void context.close().catch(() => {});
    }, { once: true });
    bubble.start(now);
    bubble.stop(now + 0.17);
  } catch {
    await context.close();
  }
}

type FinaleGiftProps = {
  onReplay: () => void;
  onUnwrap: () => void;
};

export function FinaleGift({ onReplay, onUnwrap }: FinaleGiftProps) {
  const [step, setStep] = useState<"wrapped" | "question" | "unwrapped">("wrapped");
  const [answers, setAnswers] = useState(ANSWERS);
  const [dodges, setDodges] = useState(0);
  const dodgeTile = useRef<HTMLButtonElement>(null);
  const from = useRef<DOMRect | null>(null);
  const hop = useRef<Animation | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (step !== "wrapped") heading.current?.focus();
  }, [step]);

  useLayoutEffect(() => {
    const tile = dodgeTile.current;
    const start = from.current;
    from.current = null;
    if (!tile || !start || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    hop.current?.cancel();
    const end = tile.getBoundingClientRect();
    const x = start.left - end.left;
    const y = start.top - end.top;
    hop.current = tile.animate(
      [
        { transform: `translate(${x}px, ${y}px) rotate(-5deg) scale(0.94)` },
        { transform: `translate(${x * 0.45}px, ${y * 0.45 - 14}px) rotate(7deg) scale(1.08)`, offset: 0.55 },
        { transform: "none" },
      ],
      { duration: 420, easing: "cubic-bezier(0.25, 0.75, 0.3, 1)" },
    );
    tile.focus({ preventScroll: true });
  }, [dodges]);

  const dodgeAnswer = (currentIndex: number) => {
    const offset = 1 + Math.floor(Math.random() * (answers.length - 1));
    const nextIndex = (currentIndex + offset) % answers.length;
    const reordered = [...answers];
    [reordered[currentIndex], reordered[nextIndex]] = [reordered[nextIndex], reordered[currentIndex]];
    from.current = dodgeTile.current?.getBoundingClientRect() ?? null;
    setAnswers(reordered);
    setDodges((count) => count + 1);
  };

  return (
    <section className="scene finale-gift" aria-labelledby="gift-title">
      <h3 id="gift-title" ref={heading} tabIndex={-1}>
        {step === "question" ? "How much do you love me, dummy?" : "A little gift from daddy"}
      </h3>
      {step === "wrapped" && (
        <button type="button" className="btn btn--primary" onClick={() => setStep("question")}>
          <span aria-hidden="true">&#127873;</span> Open your gift
        </button>
      )}
      {step === "question" && (
        <>
          <div className="finale-gift__answers" role="group" aria-labelledby="gift-title">
            {answers.map(({ theme, icon, label }, index) => (
              <button
                key={theme}
                type="button"
                className="gift-answer"
                data-theme={theme}
                ref={theme === "dodge" ? dodgeTile : undefined}
                onClick={() => {
                  if (theme === "dodge") {
                    dodgeAnswer(index);
                    return;
                  }
                  void playGiftPop().catch(() => {});
                  setStep("unwrapped");
                  onUnwrap();
                }}
              >
                <span className="gift-answer__icon" aria-hidden="true">{icon}</span>
                <span className="gift-answer__label">{label}</span>
              </button>
            ))}
          </div>
          <p className="gift-dodge-message" role="status" aria-atomic="true">
            {dodges > 0 && (
              <span key={dodges}>{DODGE_MESSAGES[(dodges - 1) % DODGE_MESSAGES.length]}</span>
            )}
          </p>
        </>
      )}
      {step === "unwrapped" && (
        <>
          <figure className="finale-gift__photo reveal">
            <div className="gift-hearts" aria-hidden="true">
              {HEARTS.map(([x, y, tilt], index) => (
                <span
                  key={x}
                  style={{
                    "--heart-x": `${x}px`,
                    "--heart-y": `${y}px`,
                    "--heart-tilt": `${tilt}deg`,
                    "--heart-delay": `${index * 45}ms`,
                  } as CSSProperties}
                >
                  &#9829;
                </span>
              ))}
            </div>
            <Image src={giftPhoto} alt="A shirtless photo of daddy" sizes="(max-width: 480px) 82vw, 384px" />
            <figcaption>I love you even more, my piggy. &#9829;</figcaption>
          </figure>
          <button type="button" className="btn btn--ghost" onClick={onReplay}>
            Replay our little universe
          </button>
        </>
      )}
    </section>
  );
}
