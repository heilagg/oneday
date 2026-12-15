"use client";

import Link from "next/link";
import { useCallback, useState, type ReactNode } from "react";
import type { Dictionary, Lang } from "@/i18n";
import {
  DAY_TIMES,
  FEELINGS,
  getDayPart,
  getPath,
  getResult,
  holds,
  isTask,
  type CareerStories,
  type Feeling,
  type Option,
  type Story,
  type TraitTexts,
} from "@/lib/simulator";
import { saveDay, useSavedDay } from "@/lib/saved-day";
import { getStage } from "@/lib/stages";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Stage } from "./Stage";
import { TypedText } from "./TypedText";

type Props = {
  lang: Lang;
  t: Dictionary["sim"];
  career: { id: string; icon: string; title: string };
  /** Missing while the stories of this career are not written yet. */
  stories: CareerStories | null;
  traits: TraitTexts;
};
/** What is being typed in the current scene. Answers appear after the text, at "choose". */
type Step = "situation" | "line" | "choose";

const FEELING_ICONS: Record<Feeling, string> = { liked: "😍", neutral: "🙂", disliked: "😴" };

const primaryButton = "rounded-full bg-ink px-7 py-3.5 text-center text-lg font-bold text-white hover:bg-brand-dark";
const secondaryButton = "rounded-full border-2 border-ink px-6 py-3 text-center font-bold hover:bg-mist";

/** Focuses the new heading and scrolls to it, so phone and screen reader users follow the story. */
const focusOnMount = (element: HTMLElement | null) => {
  element?.focus({ preventScroll: true });
  // In a scene the picture above the heading has to stay visible too.
  (element?.closest("[data-game]") ?? element)?.scrollIntoView({ block: "start" });
};

/** Scrolls only as much as needed, so the characters stay on the screen when they react. */
const revealOnMount = (element: HTMLElement | null) => {
  element?.focus({ preventScroll: true });
  element?.scrollIntoView({ block: "nearest" });
};

export function Simulator({ lang, t, career, stories, traits }: Props) {
  // No story: the player is choosing one. All scenes answered: the day is over,
  // and the result appears after the question about the whole day.
  const [story, setStory] = useState<Story | null>(null);
  const [choices, setChoices] = useState<Option[]>([]);
  const [feeling, setFeeling] = useState<Feeling | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  // In a task only the first answer counts for the result.
  const [firstTry, setFirstTry] = useState<Option | null>(null);
  const [step, setStep] = useState<Step>("situation");
  const [skipped, setSkipped] = useState(false);
  const [feedbackDone, setFeedbackDone] = useState(false);

  const stage = getStage(career.id);
  const saved = useSavedDay(career.id, stories?.stories ?? []);
  const sceneIndex = choices.length;
  const path = story ? getPath(story, choices) : [];
  const scene = path.at(sceneIndex);
  const instantText = useReducedMotion() || skipped;

  const hasLine = Boolean(scene?.visitor);
  const finishSituation = useCallback(() => {
    setStep((now) => {
      if (now !== "situation") return now;
      return hasLine ? "line" : "choose";
    });
  }, [hasLine]);
  const finishLine = useCallback(() => setStep("choose"), []);
  const finishFeedback = useCallback(() => setFeedbackDone(true), []);

  /** Opens the scene that follows the given choices. */
  function openScene(newStory: Story | null, newChoices: Option[]) {
    setStory(newStory);
    setChoices(newChoices);
    setFeeling(null);
    setPicked(null);
    setFirstTry(null);
    setStep("situation");
    setSkipped(false);
    setFeedbackDone(false);
    const isOver = newStory && newChoices.length === getPath(newStory, newChoices).length;
    if (newStory && newChoices.length > 0) saveDay(career.id, isOver ? null : newStory, newChoices);
  }

  function tryAgain(option: Option) {
    setFirstTry(firstTry ?? option);
    setPicked(null);
    setFeedbackDone(false);
  }

  const translationNote = t.translationNote && <p className="mt-3 text-sm text-muted">{t.translationNote}</p>;
  const corners = stage ? "rounded-b-3xl" : "rounded-3xl";

  /** Keeps one stage alive from the greeting to the last scene, so the characters move without restarts. */
  function withStage(panel: ReactNode) {
    const option = picked === null ? null : scene?.options[picked];
    let talking: "hero" | "visitor" | null = null;
    if (option && !feedbackDone) talking = "hero";
    else if (scene && !option && step === "line") talking = "visitor";

    return (
      <div data-game className="scroll-mt-3">
        {stage && (
          <Stage
            lang={lang}
            careerId={career.id}
            stage={stage}
            scene={scene}
            time={(scene ?? path.at(-1))?.time ?? DAY_TIMES[0]}
            talking={talking}
            // Visitors are happy when they feel heard.
            cheering={feedbackDone && Boolean(option?.traits.includes("empathy"))}
          />
        )}
        {panel}
      </div>
    );
  }

  if (story && scene) {
    const option = picked === null ? null : scene.options[picked];
    const task = isTask(scene);
    const isWrong = task && option !== null && !option.right;
    const dayPart = getDayPart(scene.time);
    const echoes = scene.echoes?.filter((echo) => holds(echo, choices)) ?? [];

    return withStage(
      <>
        <article className={`sky-${dayPart} p-5 sm:p-8 ${corners}`}>
          <ol className="flex justify-between gap-1.5" aria-hidden>
            {DAY_TIMES.map((time, i) => {
              const scenes = path.flatMap((item, index) => (getDayPart(item.time) === i ? [index] : []));
              const done = scenes.filter((index) => index <= sceneIndex).length;
              return (
                <li key={time} className={`flex-1 text-sm font-semibold ${i <= dayPart ? "" : "text-muted"}`}>
                  <span className="mb-1 block h-1 bg-white/70">
                    <span
                      className="block h-full bg-brand transition-[width]"
                      style={{ width: `${(done / scenes.length) * 100}%` }}
                    />
                  </span>
                  {time}
                </li>
              );
            })}
          </ol>

          <div key={sceneIndex}>
            <p className="mt-4 font-medium">
              {career.icon} {career.title}, {t.situation.toLowerCase()} {sceneIndex + 1} {t.of} {path.length}
              <span className="sr-only">, {scene.time}</span>
            </p>
            <h2 ref={focusOnMount} tabIndex={-1} className="mt-2 text-2xl font-extrabold outline-none sm:text-3xl">
              {scene.title}
            </h2>
            {echoes.map(({ text }) => (
              <p key={text} className="mt-3 max-w-3xl border-l-4 border-brand pl-4 leading-relaxed">
                <span className="block font-bold">{t.echo}</span>
                {text}
              </p>
            ))}
            <p className="mt-3 max-w-3xl text-lg leading-relaxed">
              <TypedText text={scene.situation} instant={instantText} onDone={finishSituation} />
            </p>
            {scene.visitor && step !== "situation" && (
              <p className="rise mt-3 max-w-3xl rounded-2xl bg-white/70 px-4 py-3 text-lg leading-relaxed">
                <span className="block font-bold text-brand-dark">{scene.visitor.name}</span>
                <TypedText text={scene.visitor.line} instant={instantText} onDone={finishLine} />
              </p>
            )}

            {step !== "choose" && (
              <button
                onClick={() => setSkipped(true)}
                className="mt-4 cursor-pointer rounded-full bg-white/70 px-5 py-2.5 font-semibold hover:bg-white"
              >
                {t.skip}
              </button>
            )}

            {step === "choose" && option === null && (
              <div className="rise mt-6">
                {scene.card && (
                  <ul className="mb-6 max-w-xl rounded-2xl border-2 border-ink bg-white px-5 py-2 text-lg">
                    {scene.card.map((line) => (
                      <li key={line} className="border-b border-line py-2 last:border-0">
                        {line}
                      </li>
                    ))}
                  </ul>
                )}
                <h3 className="font-bold">{task ? t.task : t.choose}</h3>
                <div className="mt-3 grid gap-3">
                  {scene.options.map((item, i) => (
                    <button
                      key={item.text}
                      onClick={() => setPicked(i)}
                      className="cursor-pointer rounded-2xl border-2 border-transparent bg-white p-4 text-left text-lg font-medium hover:border-brand"
                    >
                      {item.text}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {option && (
              <section
                ref={revealOnMount}
                tabIndex={-1}
                className="rise mt-6 scroll-mt-72 scroll-mb-4 sm:scroll-mt-4 rounded-2xl bg-white p-5 outline-none"
              >
                <h3>
                  <span className={`text-sm font-medium ${option.right ? "text-brand-dark" : "text-muted"}`}>
                    {task ? (isWrong ? t.wrong : t.right) : t.yourChoice}
                  </span>
                  <span className="block text-lg font-bold">{option.text}</span>
                </h3>
                <p className="mt-3 text-lg leading-relaxed">
                  <TypedText text={option.feedback} instant={instantText} onDone={finishFeedback} />
                </p>
                {option.fact && (
                  <p className="mt-4 rounded-xl bg-sun-soft px-4 py-3 leading-relaxed">
                    <span className="block font-bold">{t.fact}</span>
                    {option.fact}
                  </p>
                )}
                <button
                  onClick={() => (isWrong ? tryAgain(option) : openScene(story, [...choices, firstTry ?? option]))}
                  className={`mt-5 w-full cursor-pointer sm:w-auto ${primaryButton}`}
                >
                  {isWrong ? t.tryAgain : sceneIndex + 1 < path.length ? t.next : t.finish}
                </button>
              </section>
            )}
          </div>
        </article>
        {translationNote}
      </>,
    );
  }

  if (story && !feeling) {
    return withStage(
      <div className={`sky-4 p-5 sm:p-8 ${corners}`}>
        <p className="font-medium">{t.dayOver}</p>
        <h2 ref={focusOnMount} tabIndex={-1} className="mt-2 text-2xl font-extrabold outline-none sm:text-3xl">
          {t.feel}
        </h2>
        <div className="mt-5 grid max-w-2xl grid-cols-3 gap-2 sm:gap-3">
          {FEELINGS.map((item) => (
            <button
              key={item}
              onClick={() => setFeeling(item)}
              className="cursor-pointer rounded-2xl border-2 border-transparent bg-white px-0 py-4 text-sm font-semibold hover:border-brand sm:text-base"
            >
              <span aria-hidden className="mb-1 block text-4xl">{FEELING_ICONS[item]}</span>
              {t[item]}
            </button>
          ))}
        </div>
      </div>,
    );
  }

  if (story && stories && feeling) {
    const result = getResult(stories.keyTraits, story, choices, feeling);

    return (
      <div className="rise">
        <div className="sky-4 rounded-3xl p-5 sm:p-10">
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
          <button onClick={() => openScene(null, [])} className={`cursor-pointer ${secondaryButton}`}>
            {t.again}
          </button>
          <Link href={`/${lang}`} className={secondaryButton}>
            {t.other}
          </Link>
        </div>
      </div>
    );
  }

  return withStage(
    <>
      <div className={`sky-0 p-5 sm:p-10 ${corners}`}>
        <p className="font-medium">{t.label}</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-6xl">
          {career.title} <span aria-hidden>{career.icon}</span>
        </h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed">{stories ? t.intro : t.soonText}</p>

        {stories ? (
          <>
            {saved && (
              <button
                onClick={() => openScene(saved.story, saved.choices)}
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
                    onClick={() => openScene(item, [])}
                    className="group h-full w-full cursor-pointer rounded-2xl border-2 border-transparent bg-white p-5 text-left hover:border-brand"
                  >
                    <span className="block text-xl font-bold group-hover:text-brand">{item.title} →</span>
                    <span className="mt-1 block leading-relaxed">{item.summary}</span>
                    <span className="mt-3 block text-sm font-semibold text-muted">
                      ⏱ {t.aboutTime} {item.minutes} {t.minutes}
                      {item.scenes.length > DAY_TIMES.length && `. ${t.saves}`}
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
    </>,
  );
}
