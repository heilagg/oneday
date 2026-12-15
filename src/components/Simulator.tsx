"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { Dictionary, Lang } from "@/i18n";
import { DAY_TIMES, getPath, getResult, type CareerStories, type Feeling, type Option, type Story, type TraitTexts } from "@/lib/simulator";
import { saveDay, useSavedDay } from "@/lib/saved-day";
import { getStage } from "@/lib/stages";
import { Game } from "./Game";
import { Stage } from "./Stage";

type Props = {
  lang: Lang;
  t: Dictionary["sim"];
  career: { id: string; icon: string; title: string };
  /** Missing while the stories of this career are not written yet. */
  stories: CareerStories | null;
  traits: TraitTexts;
};
const primaryButton = "rounded-full bg-ink px-7 py-3.5 text-center text-lg font-bold text-white hover:bg-brand-dark";
const secondaryButton = "rounded-full border-2 border-ink px-6 py-3 text-center font-bold hover:bg-mist";

/** Keyboard and screen reader users start from the new heading. */
const focusOnMount = (element: HTMLElement | null) => {
  element?.focus({ preventScroll: true });
  element?.scrollIntoView({ block: "start" });
};

export function Simulator({ lang, t, career, stories, traits }: Props) {
  // No story: the player is choosing one. With a story the game covers the whole screen
  // until the player says how they liked the day, and then the result appears.
  const [story, setStory] = useState<Story | null>(null);
  const [choices, setChoices] = useState<Option[]>([]);
  const [feeling, setFeeling] = useState<Feeling | null>(null);
  const clockRef = useRef<HTMLParagraphElement>(null);

  const stage = getStage(career.id);
  const saved = useSavedDay(career.id, stories?.stories ?? []);

  function open(newStory: Story | null, newChoices: Option[]) {
    setStory(newStory);
    setChoices(newChoices);
    setFeeling(null);
  }

  function addChoice(option: Option) {
    const newChoices = [...choices, option];
    setChoices(newChoices);
    const isOver = newChoices.length === getPath(story!, newChoices).length;
    saveDay(career.id, isOver ? null : story, newChoices);
  }

  const translationNote = t.translationNote && <p className="mt-3 text-sm text-muted">{t.translationNote}</p>;

  if (story && stage && !feeling) {
    return (
      <Game
        lang={lang}
        t={t}
        careerId={career.id}
        stage={stage}
        story={story}
        choices={choices}
        onChoice={addChoice}
        onFeeling={setFeeling}
        onExit={() => open(null, [])}
      />
    );
  }

  if (story && stories && feeling) {
    const result = getResult(stories.keyTraits, story, choices, feeling);

    return (
      <div className="rise">
        <div className="sky-dusk rounded-3xl p-5 sm:p-10">
          <p className="font-medium">
            {career.icon} {career.title}: {story.title}
          </p>
          <h2 ref={focusOnMount} tabIndex={-1} className="mt-2 scroll-mt-24 outline-none">
            <span className="block text-lg font-medium">{t.verdictTitle}</span>
            <span className="mt-1 block text-3xl font-extrabold sm:text-5xl">{t.match[result.level]}</span>
          </h2>
        </div>

        <p className="mt-8 max-w-3xl text-lg leading-relaxed">{stories.match[result.level]}</p>

        <section className="mt-8">
          <h3 className="text-xl font-bold">{t.traits}</h3>
          <ul className="mt-3 grid gap-3 sm:grid-cols-3">
            {result.strengths.map((trait) => (
              <li key={trait} className="rounded-2xl border border-line p-5">
                <span aria-hidden className="text-3xl">
                  {traits[trait].icon}
                </span>
                <span className="mt-2 block text-lg font-bold">{traits[trait].name}</span>
                <span className="mt-1 block leading-relaxed">{traits[trait].strength}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-8 rounded-2xl bg-sun-soft p-5 text-lg leading-relaxed">
          {result.grow && (
            <>
              <h3 className="text-xl font-bold">{t.grow}</h3>
              <p className="mt-2 mb-6">{traits[result.grow].grow}</p>
            </>
          )}
          <h3 className="text-xl font-bold">{t.explore}</h3>
          <ul className="mt-2 list-disc space-y-2 pl-5 marker:text-brand">
            {stories.explore.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <p className="mt-6 text-muted">{t.note}</p>
        {translationNote}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link href={`/${lang}/careers/${career.id}`} className={primaryButton}>
            {t.about}
          </Link>
          <button onClick={() => open(null, [])} className={`cursor-pointer ${secondaryButton}`}>
            {t.again}
          </button>
          <Link href={`/${lang}`} className={secondaryButton}>
            {t.other}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      {stage && (
        <div className="relative overflow-hidden rounded-t-3xl">
          <Stage
            careerId={career.id}
            place={stage.places[0]}
            time={DAY_TIMES[0]}
            clockRef={clockRef}
            className="aspect-[5/4] w-full sm:aspect-[21/9]"
          />
          <p ref={clockRef} aria-hidden className="absolute top-4 left-4 border-2 border-ink bg-sun px-2.5 font-mono text-xl font-bold tabular-nums">
            {DAY_TIMES[0]}
          </p>
        </div>
      )}
      <div className={`sky-sunrise p-5 sm:p-10 ${stage ? "rounded-b-3xl" : "rounded-3xl"}`}>
        <p className="font-medium">{t.label}</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-6xl">
          {career.title} <span aria-hidden>{career.icon}</span>
        </h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed">{stories ? t.intro : t.soonText}</p>

        {stories ? (
          <>
            {saved && (
              <button
                onClick={() => open(saved.story, saved.choices)}
                className={`mt-8 block w-full cursor-pointer sm:w-auto ${primaryButton}`}
              >
                {t.resume}: {saved.story.title}, {getPath(saved.story, saved.choices)[saved.choices.length]?.time}
              </button>
            )}
            <h2 className="mt-8 text-xl font-bold">{t.pickStory}</h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {stories.stories.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => open(item, [])}
                    className="group h-full w-full cursor-pointer rounded-2xl border-2 border-transparent bg-white p-5 text-left hover:border-brand"
                  >
                    <span className="block text-xl font-bold group-hover:text-brand">{item.title} →</span>
                    <span className="mt-1 block leading-relaxed">{item.summary}</span>
                    <span className="mt-3 block text-sm font-semibold text-muted">
                      ⏱ {t.aboutTime} {item.minutes} {t.minutes}. {t.saves}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <Link href={`/${lang}`} className={`mt-8 inline-block ${primaryButton}`}>
            {t.other}
          </Link>
        )}
      </div>
      {translationNote}
    </>
  );
}
