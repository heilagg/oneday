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
/** The full length of the tail on the screen. */
const TAIL = "var(--zoom) * 176px";

/**
 * The words of a character. The bubble hangs above the head and stays inside the screen.
 * On a low screen it needs more room than there is above the head: then the tail gets shorter,
 * so that it still ends at the mouth and never covers the words.
 */
export function SpeechBubble({ who, name, thought = false, children }: Props) {
  const isHero = who === "hero";
  const mouth = isHero ? `var(--hero) + ${MOUTH.x}` : `var(--visitor) - ${MOUTH.x}`;
  const width = "min(100%, 25rem)";
  // The two sides of the tail start at the bubble and meet at the mouth.
  const tail = isHero ? "M34 0 L86 0 Q70 110 6 170 Q44 90 34 0" : "M14 0 L66 0 Q56 90 94 170 Q30 110 14 0";

  return (
    <div
      className="pointer-events-none absolute inset-x-2 top-2 flex flex-col items-start"
      style={{ height: `calc(${atY(HEAD_TOP)} - 0.5rem - 3px + ${TAIL})` }}
    >
      <div
        className={`rise pointer-events-auto mt-auto shrink-0 border-3 border-ink bg-white px-4 py-2.5 leading-snug shadow-[0_4px_0_rgb(23_32_61/0.25)] sm:text-lg sm:leading-snug ${
          thought ? "rounded-[2rem] text-center" : "rounded-2xl"
        }`}
        style={{ width, marginLeft: `clamp(0px, ${atX(mouth)} - 0.5rem - ${width} / 2, 100% - ${width})` }}
      >
        {name && <p className="text-sm font-bold text-brand-dark">{name}</p>}
        {children}
      </div>
      <svg
        aria-hidden
        viewBox="0 0 100 176"
        preserveAspectRatio={thought ? undefined : "none"}
        className="relative -mt-[3px] min-h-0"
        style={{
          marginLeft: `calc(${atX(`${mouth} - ${isHero ? 6 : 94}`)} - 0.5rem)`,
          width: "calc(var(--zoom) * 100px)",
          flex: `0 1 calc(${TAIL})`,
        }}
      >
        {thought ? (
          <g fill="var(--color-white)" stroke="var(--color-ink)" strokeWidth="7">
            <circle cx="56" cy="42" r="20" />
            <circle cx="36" cy="92" r="13" />
          </g>
        ) : (
          <>
            <path d={tail} fill="var(--color-white)" stroke="var(--color-ink)" strokeWidth="7" strokeLinejoin="round" />
            {/* Hides the border between the tail and the bubble. */}
            <path d={isHero ? "M36 -2 H84" : "M16 -2 H64"} stroke="var(--color-white)" strokeWidth="14" />
          </>
        )}
      </svg>
    </div>
  );
}
