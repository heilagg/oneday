import type { ReactNode } from "react";
import { atX, atY } from "./Stage";

type Props = {
  who: "hero" | "visitor";
  name?: string;
  /** A thought is shown as a cloud with dots, a speech has a tail that goes to the mouth. */
  thought?: boolean;
  children: ReactNode;
};

/** In the units of the picture: the tops of the heads, and the mouth as seen from the middle of a character. */
const HEAD_TOP = 432;
const MOUTH = { x: 100, y: 606 };

/** The words of a character. The bubble hangs above the head and stays inside the screen. */
export function SpeechBubble({ who, name, thought = false, children }: Props) {
  const isHero = who === "hero";
  const mouth = isHero ? `var(--hero) + ${MOUTH.x}` : `var(--visitor) - ${MOUTH.x}`;
  const width = "min(100%, 25rem)";
  // The two sides of the tail start at the bubble and meet at the mouth.
  const tail = isHero ? "M34 0 L86 0 Q70 110 6 170 Q44 90 34 0" : "M14 0 L66 0 Q56 90 94 170 Q30 110 14 0";

  return (
    <>
      <div className="pointer-events-none absolute inset-x-2 top-2 flex" style={{ height: `calc(${atY(HEAD_TOP)} - 0.5rem)` }}>
        <div
          className={`rise pointer-events-auto mt-auto border-3 border-ink bg-white px-4 py-2.5 leading-snug shadow-[0_4px_0_rgb(23_32_61/0.25)] sm:text-lg sm:leading-snug ${
            thought ? "rounded-[2rem] text-center" : "rounded-2xl"
          }`}
          style={{ width, marginLeft: `clamp(0px, ${atX(mouth)} - 0.5rem - ${width} / 2, 100% - ${width})` }}
        >
          {name && <p className="text-sm font-bold text-brand-dark">{name}</p>}
          {children}
        </div>
      </div>
      <svg
        aria-hidden
        viewBox="0 0 100 176"
        className="pointer-events-none absolute"
        style={{
          left: atX(`${mouth} - ${isHero ? 6 : 94}`),
          top: `calc(${atY(HEAD_TOP)} - 3px)`,
          width: "calc(var(--zoom) * 100px)",
          height: "calc(var(--zoom) * 176px)",
        }}
      >
        {thought ? (
          <g fill="#fff" stroke="#17203d" strokeWidth="7">
            <circle cx="56" cy="42" r="20" />
            <circle cx="36" cy="92" r="13" />
          </g>
        ) : (
          <>
            <path d={tail} fill="#fff" stroke="#17203d" strokeWidth="7" strokeLinejoin="round" />
            {/* Hides the border between the tail and the bubble. */}
            <path d={isHero ? "M36 -2 H84" : "M16 -2 H64"} stroke="#fff" strokeWidth="14" />
          </>
        )}
      </svg>
    </>
  );
}
