"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ConfettiLayer } from "@/components/ConfettiLayer";
import { UniverseCanvas } from "@/components/UniverseCanvas";
import { CelebrationScene } from "@/components/scenes/CelebrationScene";
import { CountdownScene } from "@/components/scenes/CountdownScene";
import { DistanceScene } from "@/components/scenes/DistanceScene";
import { FinaleGift } from "@/components/FinaleGift";
import { FinaleScene } from "@/components/scenes/FinaleScene";
import { HeroScene } from "@/components/scenes/HeroScene";
import { OpeningScene } from "@/components/scenes/OpeningScene";
import { WishScene } from "@/components/scenes/WishScene";
import { useCountdown } from "@/lib/hooks/useCountdown";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import type { SceneMode } from "@/lib/scene/UniverseScene";

const STAGE_OPENING = 0;
const STAGE_HERO = 1;
const STAGE_DISTANCE = 2;
const STAGE_WISH = 3;
const STAGE_COUNTDOWN = 4;
const STAGE_CELEBRATION = 5;
const STAGE_FINALE = 6;
const STAGE_GIFT = 7;

const CHAPTERS = [
  { stage: STAGE_HERO, label: "Another year" },
  { stage: STAGE_DISTANCE, label: "Same sky" },
  { stage: STAGE_WISH, label: "Your stars" },
  { stage: STAGE_COUNTDOWN, label: "Countdown" },
  { stage: STAGE_CELEBRATION, label: "Midnight" },
  { stage: STAGE_FINALE, label: "Letter from daddy" },
] as const;

const STAGE_LABELS: Record<number, string> = {
  [STAGE_OPENING]: "Opening message",
  [STAGE_HERO]: "Another year of loving you",
  [STAGE_DISTANCE]: "Different cities, same sky",
  [STAGE_WISH]: "Your constellation",
  [STAGE_COUNTDOWN]: "Countdown to 2027",
  [STAGE_CELEBRATION]: "Midnight celebration",
  [STAGE_FINALE]: "Happy New Year, Ayna",
  [STAGE_GIFT]: "A little gift from daddy",
};

const CELEBRATION_STAGES: readonly number[] = [STAGE_CELEBRATION, STAGE_FINALE];

/** Stages where the glowing 3D "2027" sits behind the copy. */
const NEON_STAGES: readonly number[] = [
  STAGE_HERO,
  STAGE_DISTANCE,
  STAGE_WISH,
  STAGE_COUNTDOWN,
];

export function Experience() {
  const [stage, setStage] = useState<number>(STAGE_OPENING);
  const [nextStage, setNextStage] = useState<number | null>(null);
  const [celebrateSignal, setCelebrateSignal] = useState(0);
  const reducedMotion = usePrefersReducedMotion();
  const countdown = useCountdown();

  const stageHostRef = useRef<HTMLDivElement | null>(null);
  const stageContentRef = useRef<HTMLDivElement>(null);
  const previousStageRef = useRef<number>(STAGE_OPENING);
  const midnightHandledRef = useRef(false);

  const entered = stage !== STAGE_OPENING;

  const goToStage = useCallback((next: number) => {
    const target = Math.max(STAGE_HERO, Math.min(STAGE_GIFT, next));
    if (reducedMotion) {
      setNextStage(null);
      setStage(target);
    } else {
      setNextStage(target === stage ? null : target);
    }
  }, [reducedMotion, stage]);

  useEffect(() => {
    if (nextStage === null) return;
    const commit = () => {
      setStage(nextStage);
      setNextStage(null);
    };
    if (reducedMotion) {
      commit();
      return;
    }
    const timer = window.setTimeout(commit, 240);
    return () => window.clearTimeout(timer);
  }, [nextStage, reducedMotion]);

  const handleEnter = useCallback(() => {
    goToStage(countdown?.isMidnight ? STAGE_CELEBRATION : STAGE_HERO);
  }, [countdown?.isMidnight, goToStage]);

  const triggerCelebration = useCallback(() => {
    setCelebrateSignal((value) => value + 1);
  }, []);

  const handleReplay = useCallback(() => {
    goToStage(STAGE_HERO);
  }, [goToStage]);

  // Landing on midnight fires the confetti + firework volley.
  useEffect(() => {
    if (stage === STAGE_CELEBRATION && previousStageRef.current !== STAGE_CELEBRATION) {
      setCelebrateSignal((value) => value + 1);
    }
    previousStageRef.current = stage;
  }, [stage]);

  // The countdown rolls the experience into the celebration on its own.
  useEffect(() => {
    if (!countdown?.isMidnight || midnightHandledRef.current) return;
    midnightHandledRef.current = true;
    if (stage > STAGE_OPENING && stage < STAGE_CELEBRATION) {
      goToStage(STAGE_CELEBRATION);
    }
  }, [countdown?.isMidnight, goToStage, stage]);

  useLayoutEffect(() => {
    const host = stageHostRef.current;
    const content = stageContentRef.current;
    if (!host || !content) return;

    const fitChapter = () => {
      const styles = getComputedStyle(host);
      const width = host.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight);
      const height = host.clientHeight - parseFloat(styles.paddingTop) - parseFloat(styles.paddingBottom);
      content.style.setProperty("--stage-height", `${Math.max(1, height)}px`);
      const scale = Math.min(
        1,
        Math.max(1, width) / Math.max(1, content.scrollWidth),
        Math.max(1, height) / Math.max(1, content.offsetHeight),
      );
      content.style.setProperty("--stage-scale", String(scale));
    };

    fitChapter();
    const observer = new ResizeObserver(fitChapter);
    observer.observe(host);
    observer.observe(content);
    return () => observer.disconnect();
  }, [stage]);

  // Hand focus to the new scene so keyboard and screen reader users stay in sync.
  useEffect(() => {
    if (stage === STAGE_OPENING) return;
    const host = stageHostRef.current;
    if (!host) return;
    host.focus({ preventScroll: true });
  }, [stage]);

  useEffect(() => {
    if (!entered) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;

      if (event.key === "ArrowRight") {
        event.preventDefault();
        goToStage(stage + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToStage(stage - 1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [entered, goToStage, stage]);

  const sceneMode: SceneMode = useMemo(() => {
    if (stage === STAGE_OPENING) return "ambient";
    if (stage === STAGE_CELEBRATION) return "celebration";
    if (stage >= STAGE_FINALE) return "finale";
    return "showcase";
  }, [stage]);

  const confettiActive = CELEBRATION_STAGES.includes(stage);
  const neonBackdrop = NEON_STAGES.includes(stage);

  const scene = useMemo(() => {
    switch (stage) {
      case STAGE_HERO:
        return <HeroScene onNext={() => goToStage(STAGE_DISTANCE)} />;
      case STAGE_DISTANCE:
        return <DistanceScene onNext={() => goToStage(STAGE_WISH)} />;
      case STAGE_WISH:
        return <WishScene onNext={() => goToStage(STAGE_COUNTDOWN)} onWish={triggerCelebration} />;
      case STAGE_COUNTDOWN:
        return <CountdownScene parts={countdown} onNext={() => goToStage(STAGE_CELEBRATION)} />;
      case STAGE_CELEBRATION:
        return <CelebrationScene onNext={() => goToStage(STAGE_FINALE)} />;
      case STAGE_FINALE:
        return <FinaleScene onGift={() => goToStage(STAGE_GIFT)} />;
      case STAGE_GIFT:
        return <FinaleGift onReplay={handleReplay} onUnwrap={triggerCelebration} />;
      default:
        return <OpeningScene onEnter={handleEnter} />;
    }
  }, [stage, countdown, goToStage, triggerCelebration, handleEnter, handleReplay]);

  return (
    <main
      className="experience"
      data-stage={stage}
      data-entered={entered ? "true" : "false"}
      data-neon={neonBackdrop ? "true" : "false"}
    >
      <a className="skip-link" href="#stage-host">
        Skip to the story
      </a>

      <UniverseCanvas
        mode={sceneMode}
        reducedMotion={reducedMotion}
        celebrateSignal={celebrateSignal}
      />
      <ConfettiLayer
        active={confettiActive}
        burstSignal={celebrateSignal}
        reducedMotion={reducedMotion}
      />
      <div className="veil" aria-hidden="true" />

      <header className="topbar">
        <span className="topbar__mark">
          <span className="topbar__spark" aria-hidden="true" />
          2027
        </span>
        <span className="topbar__title">Our Little Universe · For Ayna</span>
      </header>

      <div
        key={stage}
        className="stage-host"
        data-exiting={nextStage !== null}
        id="stage-host"
        ref={stageHostRef}
        tabIndex={-1}
        role="region"
        aria-label={STAGE_LABELS[stage]}
      >
        <div ref={stageContentRef} className="stage-content">{scene}</div>
      </div>

      {entered ? (
        <nav className="chapters" aria-label="Chapters">
          {CHAPTERS.map((chapter) => (
            <button
              key={chapter.stage}
              type="button"
              className="chapters__btn"
              aria-current={stage === chapter.stage ? "step" : undefined}
              aria-label={chapter.label}
              onClick={() => goToStage(chapter.stage)}
            >
              <span className="chapters__dot" aria-hidden="true" />
              <span className="chapters__label" aria-hidden="true">
                {chapter.label}
              </span>
            </button>
          ))}
        </nav>
      ) : null}
    </main>
  );
}
