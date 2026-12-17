"use client";

import { useState } from "react";
import type { Dictionary } from "@/i18n";
import type { Card } from "@/lib/simulator";
import { basePath } from "@/lib/site";

type Props = {
  t: Dictionary["sim"];
  card: Card;
  /** Items that have already turned out to be wrong. */
  crossed: number[];
  onChoose: (item: number) => void;
};

const paper = "pointer-events-auto border-3 border-ink bg-white shadow-[0_6px_0_rgb(23_32_61/0.3)]";
const marker = "cursor-pointer transition disabled:cursor-default disabled:line-through disabled:opacity-50";

/** The head of a character, cut from the sheet with all the poses (4 x 2 sprites, 448 x 480 each). */
function Face({ id, className }: { id: string; className: string }) {
  const head = { x: 90, y: 496, size: 270 };
  const sheet = { width: 1792, height: 960 };
  const position = [head.x / (sheet.width - head.size), head.y / (sheet.height - head.size)];
  return (
    <span
      aria-hidden
      className={`pixelated block rounded-xl bg-sun-soft bg-no-repeat ${className}`}
      style={{
        backgroundImage: `url(${basePath}/stage/${id}.webp)`,
        backgroundSize: `${(sheet.width / head.size) * 100}% ${(sheet.height / head.size) * 100}%`,
        backgroundPosition: position.map((part) => `${part * 100}%`).join(" "),
      }}
    />
  );
}

/** A card lies on the stage. The player picks it up, reads it and decides right there. */
export function StoryCard({ t, card, crossed, onChoose }: Props) {
  const [opened, setOpened] = useState<number | null>(null);

  if (card.look === "page") {
    return (
      <div className={`${paper} rise w-full max-w-xl rounded-lg p-2 sm:p-4 landscape:short:max-w-3xl landscape:short:p-2`}>
        <p className="border-b-2 border-ink px-2 pb-1.5 font-bold sm:text-lg">{card.title}</p>
        <ul>
          {card.items.map(({ text }, i) => (
            <li key={text} className="border-b border-line last:border-0">
              <button
                onClick={() => onChoose(i)}
                disabled={crossed.includes(i)}
                className={`${marker} w-full rounded-md px-2 py-2 text-left leading-snug enabled:hover:bg-sun sm:py-2.5 sm:text-lg landscape:short:py-1 landscape:short:text-base`}
              >
                {text}
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const item = opened === null ? null : card.items[opened];
  const picture = ({ face, icon }: Card["items"][number], size: string, iconSize: string) =>
    face ? (
      <Face id={face} className={size} />
    ) : (
      <span aria-hidden className={`grid place-items-center rounded-xl bg-sun-soft ${size} ${iconSize}`}>
        {icon}
      </span>
    );

  if (item && opened !== null) {
    const [name, ...rest] = item.text.split(": ");
    return (
      <div key={opened} className={`${paper} deal flex w-full max-w-md flex-col gap-3 rounded-2xl p-4`}>
        <div className="flex items-start gap-4">
          {picture(item, "size-24 shrink-0 sm:size-32 landscape:short:size-24", "text-6xl")}
          <div>
            <p ref={(element) => element?.focus()} tabIndex={-1} className="text-lg font-bold outline-none sm:text-xl">
              {name}
            </p>
            <p className="mt-1 leading-snug sm:text-lg">{rest.join(": ")}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onChoose(opened)}
            className="flex-1 cursor-pointer rounded-full bg-ink px-4 py-2.5 font-bold text-white hover:bg-brand-dark"
          >
            {t.pickCard}
          </button>
          <button
            onClick={() => setOpened(null)}
            className="flex-1 cursor-pointer rounded-full border-2 border-ink px-4 py-2 font-bold hover:bg-mist"
          >
            {t.putBack}
          </button>
        </div>
      </div>
    );
  }

  return (
    <ul className="flex w-full max-w-2xl justify-center gap-2 sm:gap-6">
      {card.items.map((each, i) => (
        <li key={each.text} className={`deal w-1/3 min-w-0 max-w-44 landscape:short:max-w-28 ${["-rotate-3", "rotate-1", "rotate-3"][i % 3]}`}>
          <button
            onClick={() => setOpened(i)}
            disabled={crossed.includes(i)}
            className={`${paper} ${marker} w-full rounded-2xl p-2 enabled:hover:-translate-y-2 enabled:hover:border-brand sm:p-3`}
          >
            {picture(each, "aspect-square w-full", "text-5xl sm:text-7xl landscape:short:text-5xl")}
            <span className="mt-2 block text-sm font-bold leading-tight wrap-break-word hyphens-auto sm:text-lg landscape:short:mt-1 landscape:short:text-sm">{each.text.split(": ")[0]}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
