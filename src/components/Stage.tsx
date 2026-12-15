"use client";

import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/i18n";
import { DAY_TIMES, type Scene } from "@/lib/simulator";
import { StageEngine } from "@/lib/stage-engine";
import type { Stage as StageInfo } from "@/lib/stages";
import { useReducedMotion } from "@/lib/use-reduced-motion";

type Props = {
  lang: Lang;
  careerId: string;
  stage: StageInfo;
  /** greet: before the day; stroll: the AI is writing; play: the current scene. */
  mode: "greet" | "stroll" | "play";
  scene?: Scene;
  sceneIndex: number;
  talking: "hero" | "visitor" | null;
  cheering: boolean;
};

const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
const toClock = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/** The animated picture above the text. It is decoration: the text tells the same story. */
export function Stage({ lang, careerId, stage, mode, scene, sceneIndex, talking, cheering }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const clockRef = useRef<HTMLParagraphElement>(null);
  const [engine, setEngine] = useState<StageEngine | null>(null);
  const [failed, setFailed] = useState(false);
  const reducedMotion = useReducedMotion();

  const place = stage.places.find(({ id }) => id === scene?.place) ?? stage.places[0];
  const visitorId = scene?.visitor?.id ?? null;

  useEffect(() => {
    if (!canvasRef.current) return;
    const newEngine = new StageEngine(canvasRef.current, reducedMotion, {
      onTime: (minutes) => {
        if (clockRef.current) clockRef.current.textContent = toClock(minutes);
      },
      onFail: () => setFailed(true),
    });
    setEngine(newEngine);
    return () => newEngine.destroy();
  }, [reducedMotion]);

  useEffect(() => {
    if (!engine) return;
    const time = toMinutes(DAY_TIMES[sceneIndex]);
    if (mode === "stroll") void engine.stroll();
    else if (mode === "play") void engine.play({ career: careerId, place, visitor: visitorId, time });
    else void engine.greet({ career: careerId, place, visitor: null, time });
  }, [engine, mode, careerId, place, visitorId, sceneIndex]);

  useEffect(() => engine?.talk(talking), [engine, talking]);
  useEffect(() => {
    if (cheering) engine?.cheer();
  }, [engine, cheering]);

  if (failed) return null;
  const badge = "absolute top-3 border-2 border-ink px-2.5 py-0.5 font-bold sm:top-4";
  return (
    // On phones the picture stays on top while the text scrolls, so reactions are always visible.
    <div
      aria-hidden
      className="sticky top-0 z-10 overflow-hidden rounded-t-3xl bg-ink sm:relative [@media(max-height:640px)]:relative"
    >
      <canvas ref={canvasRef} className="pixelated block aspect-[5/4] w-full sm:aspect-[21/10]" />
      <p ref={clockRef} className={`${badge} left-3 bg-sun font-mono text-xl tabular-nums sm:left-4 sm:text-2xl`}>
        {DAY_TIMES[0]}
      </p>
      <p className={`${badge} right-3 bg-white text-sm leading-7 sm:right-4 sm:text-base`}>{place.name[lang]}</p>
    </div>
  );
}
