"use client";

import { useEffect, useRef } from "react";

type ConfettiLayerProps = {
  active: boolean;
  burstSignal: number;
  reducedMotion: boolean;
};

type Piece = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  rotation: number;
  spin: number;
  color: string;
  phase: number;
  sway: number;
  swaySpeed: number;
};

const COLORS = [
  "#ffd27a",
  "#ffe9c2",
  "#f6c66a",
  "#ffc4d8",
  "#f4a9c8",
  "#d9c2ff",
  "#bfe3ff",
  "#ffeccb",
  "#ff9ec2",
];

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function ConfettiLayer({ active, burstSignal, reducedMotion }: ConfettiLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ active, reducedMotion });
  const burstRef = useRef(false);

  stateRef.current = { active, reducedMotion };

  useEffect(() => {
    if (burstSignal > 0) burstRef.current = true;
  }, [burstSignal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const pieces: Piece[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = performance.now();
    let time = 0;

    const makePiece = (fromTop: boolean, spread: boolean): Piece => ({
      x: randomBetween(-40, width + 40),
      y: fromTop ? randomBetween(-140, -20) : randomBetween(height * 0.62, height + 40),
      vx: spread ? randomBetween(-70, 70) : randomBetween(-26, 26),
      vy: spread ? randomBetween(-260, -90) : randomBetween(40, 130),
      width: randomBetween(6, 12),
      height: randomBetween(9, 17),
      rotation: randomBetween(0, Math.PI * 2),
      spin: randomBetween(-3.4, 3.4),
      color: COLORS[Math.floor(Math.random() * COLORS.length)] ?? COLORS[0],
      phase: randomBetween(0, Math.PI * 2),
      sway: randomBetween(20, 52),
      swaySpeed: randomBetween(1.1, 2.4),
    });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const targetCount = () => {
      if (!stateRef.current.active) return 0;
      return width < 720 ? 48 : 92;
    };

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;

      if (stateRef.current.reducedMotion) {
        if (pieces.length > 0) {
          pieces.length = 0;
          context.clearRect(0, 0, width, height);
        }
        return;
      }

      if (burstRef.current) {
        burstRef.current = false;
        const burstSize = width < 720 ? 64 : 120;
        for (let i = 0; i < burstSize; i += 1) {
          pieces.push(makePiece(false, true));
        }
      }

      const target = targetCount();
      let guard = 0;
      while (pieces.length < target && guard < 6) {
        pieces.push(makePiece(true, false));
        guard += 1;
      }

      context.clearRect(0, 0, width, height);

      for (let i = pieces.length - 1; i >= 0; i -= 1) {
        const piece = pieces[i];
        if (!piece) continue;

        piece.vy += 110 * dt;
        if (piece.vy > 300) piece.vy = 300;

        piece.x += (piece.vx + Math.sin(time * piece.swaySpeed + piece.phase) * piece.sway) * dt;
        piece.y += piece.vy * dt;
        piece.rotation += piece.spin * dt;

        if (piece.y > height + 60 || piece.x < -140 || piece.x > width + 140) {
          if (pieces.length > target) {
            pieces.splice(i, 1);
            continue;
          }
          piece.y = randomBetween(-160, -20);
          piece.x = randomBetween(-40, width + 40);
          piece.vy = randomBetween(40, 130);
          piece.vx = randomBetween(-26, 26);
        }

        const flutter = Math.cos(piece.rotation * 1.35 + piece.phase);
        context.save();
        context.translate(piece.x, piece.y);
        context.rotate(piece.rotation);
        context.globalAlpha = 0.92;
        context.fillStyle = piece.color;
        context.fillRect(
          -piece.width / 2,
          -piece.height / 2,
          piece.width,
          piece.height * Math.max(0.22, Math.abs(flutter)),
        );
        context.restore();
      }
    };

    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="confetti" aria-hidden="true" />;
}
