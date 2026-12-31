"use client";

import { useEffect, useRef } from "react";
import type { SceneMode, UniverseScene } from "@/lib/scene/UniverseScene";

type UniverseCanvasProps = {
  mode: SceneMode;
  reducedMotion: boolean;
  celebrateSignal: number;
};

export function UniverseCanvas({ mode, reducedMotion, celebrateSignal }: UniverseCanvasProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<UniverseScene | null>(null);
  const readyRef = useRef(false);
  const modeRef = useRef(mode);
  const reducedRef = useRef(reducedMotion);
  const celebrateRef = useRef(celebrateSignal);

  modeRef.current = mode;
  reducedRef.current = reducedMotion;
  celebrateRef.current = celebrateSignal;

  useEffect(() => {
    let cancelled = false;
    let instance: UniverseScene | null = null;

    const mount = async () => {
      try {
        const { UniverseScene: SceneClass } = await import("@/lib/scene/UniverseScene");
        if (cancelled || !hostRef.current) return;
        instance = new SceneClass(hostRef.current, { reducedMotion: reducedRef.current });
        sceneRef.current = instance;
        readyRef.current = true;
        instance.setMode(modeRef.current);
        if (celebrateRef.current > 0) instance.celebrate();
      } catch {
        // WebGL is unavailable: the CSS night gradient stays as the backdrop.
        readyRef.current = false;
      }
    };

    void mount();

    return () => {
      cancelled = true;
      readyRef.current = false;
      sceneRef.current = null;
      instance?.dispose();
      instance = null;
    };
  }, []);

  useEffect(() => {
    if (!readyRef.current) return;
    sceneRef.current?.setMode(mode);
  }, [mode]);

  useEffect(() => {
    if (!readyRef.current) return;
    sceneRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    if (!readyRef.current || celebrateSignal <= 0) return;
    sceneRef.current?.celebrate();
  }, [celebrateSignal]);

  return <div ref={hostRef} className="universe-canvas" aria-hidden="true" />;
}
