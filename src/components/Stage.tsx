"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import type { Scene } from "@/lib/simulator";
import { StageEngine } from "@/lib/stage-engine";
import type { Place } from "@/lib/stages";
import { useReducedMotion } from "@/lib/use-reduced-motion";

type Props = {
  careerId: string;
  place: Place;
  /** Without a scene the hero just greets the player. */
  scene?: Scene;
  time: string;
  talking?: "hero" | "visitor" | null;
  cheering?: boolean;
  /** The player is already reading what the visitor says. */
  hurrying?: boolean;
  /** Where the player looks: -1 is left, 1 is right, 0 follows the characters. */
  side?: number;
  clockRef: RefObject<HTMLElement | null>;
  className: string;
  onClick?: () => void;
  /** Everything that lies on top of the picture. See `atX` and `atY` for its position. */
  children?: ReactNode;
};

const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
const toClock = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/** Turn a point of the picture (1536 x 1024) into a place on the screen. */
export const atX = (x: number | string) => `calc((${x} - var(--left)) * var(--zoom) * 1px)`;
export const atY = (y: number) => `calc((${y} - var(--top)) * var(--zoom) * 1px)`;

/** Used until the pictures are loaded. */
const CAMERA = { "--left": 0, "--top": 200, "--zoom": 0.5, "--hero": 545, "--visitor": 1030 } as CSSProperties;

/** The animated picture. It is decoration: the text on top of it tells the same story. */
export function Stage({
  careerId,
  place,
  scene,
  time,
  talking = null,
  cheering = false,
  hurrying = false,
  side = 0,
  clockRef,
  className,
  onClick,
  children,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [engine, setEngine] = useState<StageEngine | null>(null);
  const [failed, setFailed] = useState(false);
  const reducedMotion = useReducedMotion();

  const isPlaying = Boolean(scene);
  const visitorId = scene?.visitor?.id ?? null;

  useEffect(() => {
    if (!canvasRef.current) return;
    const newEngine = new StageEngine(canvasRef.current, reducedMotion, {
      onTime: (minutes) => {
        if (clockRef.current) clockRef.current.textContent = toClock(minutes);
      },
      onCamera: (camera) => {
        for (const [name, value] of Object.entries(camera)) {
          rootRef.current?.style.setProperty(`--${name}`, String(value));
        }
      },
      onFail: () => setFailed(true),
    });
    setEngine(newEngine);
    return () => newEngine.destroy();
  }, [reducedMotion, clockRef]);

  useEffect(() => {
    if (!engine) return;
    const minutes = toMinutes(time);
    if (isPlaying) void engine.play({ career: careerId, place, visitor: visitorId, time: minutes });
    else void engine.greet({ career: careerId, place, visitor: null, time: minutes });
  }, [engine, isPlaying, careerId, place, visitorId, time]);

  useEffect(() => engine?.talk(talking), [engine, talking]);
  useEffect(() => engine?.look(side), [engine, side]);
  useEffect(() => {
    if (cheering) engine?.cheer();
  }, [engine, cheering]);
  useEffect(() => {
    if (hurrying) engine?.hurry();
  }, [engine, hurrying]);

  return (
    <div ref={rootRef} style={CAMERA} onClick={onClick} className={`relative overflow-clip bg-ink ${className}`}>
      {!failed && <canvas ref={canvasRef} aria-hidden className="pixelated absolute inset-0 h-full w-full" />}
      {children}
    </div>
  );
}
