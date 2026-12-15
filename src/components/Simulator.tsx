"use client";

import Link from "next/link";
import { useState } from "react";
import type { Dictionary, Lang } from "@/i18n";
import type { Sample } from "@/lib/sample";
import {
  DAY_TIMES,
  FEELINGS,
  getLevel,
  type Choice,
  type Day,
  type Feeling,
  type SimulatorError,
  type SimulatorRequest,
  type Verdict,
} from "@/lib/simulator";

type CareerInfo = { id: string; icon: string; title: string };
type Props = {
  lang: Lang;
  t: Dictionary["sim"];
  career: CareerInfo;
  /** The example day always belongs to the programmer career. */
  sampleCareer: CareerInfo;
  sample: Sample;
};
type Phase = "intro" | "loading-day" | "scene" | "loading-verdict" | "verdict";

const FEELING_ICONS: Record<Feeling, string> = { liked: "😍", neutral: "🙂", disliked: "😴" };

const primaryButton = "rounded-full bg-ink px-7 py-3.5 text-center text-lg font-bold text-white hover:bg-brand-dark";
const secondaryButton = "rounded-full border-2 border-ink px-6 py-3 text-center font-bold hover:bg-mist";

async function callApi<T>(body: SimulatorRequest): Promise<{ data: T } | { error: SimulatorError }> {
  try {
    const response = await fetch("/api/simulator", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await response.json();
    return response.ok ? { data: json } : { error: json.error ?? "failed" };
  } catch {
    return { error: "failed" };
  }
}

/** Scrolls to the new heading and focuses it, so phone and screen reader users follow the story. */
const focusOnMount = (element: HTMLElement | null) => {
  element?.focus({ preventScroll: true });
  element?.scrollIntoView({ block: "start" });
};

export function Simulator({ lang, t, career: selectedCareer, sampleCareer, sample }: Props) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [isSample, setIsSample] = useState(false);
  const [day, setDay] = useState<Day | null>(null);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [choices, setChoices] = useState<Choice[]>([]);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [error, setError] = useState<SimulatorError | null>(null);

  const career = isSample ? sampleCareer : selectedCareer;

  function beginDay(newDay: Day, fromSample: boolean) {
    setDay(newDay);
    setIsSample(fromSample);
    setSceneIndex(0);
    setPicked(null);
    setChoices([]);
    setVerdict(null);
    setError(null);
    setPhase("scene");
  }

  async function startDay() {
    setError(null);
    setIsSample(false);
    setPhase("loading-day");
    const result = await callApi<Day>({ action: "day", careerId: selectedCareer.id, lang });
    if ("error" in result) {
      setError(result.error);
      setPhase("intro");
    } else {
      beginDay(result.data, false);
    }
  }

  async function finishDay(allChoices: Choice[]) {
    setError(null);
    if (isSample) {
      setVerdict(sample.verdicts[getLevel(allChoices)]);
      setPhase("verdict");
      return;
    }
    setPhase("loading-verdict");
    const result = await callApi<Verdict>({ action: "verdict", careerId: career.id, lang, choices: allChoices });
    if ("error" in result) setError(result.error);
    else setVerdict(result.data);
    setPhase("verdict");
  }

  function rateScene(feeling: Feeling) {
    if (!day || picked === null) return;
    const scene = day.scenes[sceneIndex];
    const option = scene.options[picked];
    const allChoices = [
      ...choices,
      // The API accepts limited lengths, so trim unusually long texts.
      { title: scene.title.slice(0, 200), choice: option.text.slice(0, 500), fit: option.fit, feeling },
    ];
    setChoices(allChoices);

    if (sceneIndex + 1 < day.scenes.length) {
      setSceneIndex(sceneIndex + 1);
      setPicked(null);
    } else {
      void finishDay(allChoices);
    }
  }

  if (phase === "loading-day" || phase === "loading-verdict") {
    return (
      <div role="status" className="sky-1 flex min-h-96 flex-col items-center justify-center rounded-3xl p-6 text-center">
        <span aria-hidden className="animate-bounce text-6xl motion-reduce:animate-none">
          {career.icon}
        </span>
        <p className="mt-6 text-2xl font-bold">
          {phase === "loading-day" ? t.loading : t.verdictLoading}
        </p>
        <p className="mt-2">{t.loadingHint}</p>
      </div>
    );
  }

  if (phase === "scene" && day) {
    const scene = day.scenes[sceneIndex];
    const option = picked === null ? null : scene.options[picked];

    return (
      <div>
        <ol className="mb-3 flex justify-between gap-1.5" aria-hidden>
          {DAY_TIMES.map((time, i) => (
            <li
              key={time}
              className={`flex-1 border-t-4 pt-1.5 text-sm font-semibold ${
                i <= sceneIndex ? "border-brand text-ink" : "border-line text-muted"
              }`}
            >
              {time}
            </li>
          ))}
        </ol>

        <article key={sceneIndex} className={`rise sky-${sceneIndex} rounded-3xl p-5 sm:p-10`}>
          <p className="font-medium">
            {career.icon} {career.title}, {t.situation.toLowerCase()} {sceneIndex + 1} {t.of} {day.scenes.length}
          </p>
          <p className="font-display mt-4 text-4xl font-bold sm:text-6xl">{DAY_TIMES[sceneIndex]}</p>
          <h2 ref={focusOnMount} tabIndex={-1} className="mt-3 scroll-mt-48 text-2xl font-extrabold outline-none sm:text-3xl">
            {scene.title}
          </h2>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed">{scene.situation}</p>

          {option === null ? (
            <div className="mt-6">
              <h3 className="font-bold">{t.choose}</h3>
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
          ) : (
            <div className="rise mt-6 rounded-2xl bg-white p-5">
              <h3 ref={focusOnMount} tabIndex={-1} className="scroll-mt-24 outline-none">
                <span className="text-sm font-medium text-muted">{t.yourChoice}</span>
                <span className="block text-lg font-bold">{option.text}</span>
              </h3>
              <p className="mt-3 text-lg leading-relaxed">{option.feedback}</p>
              <p className="mt-6 font-bold">{t.feel}</p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {FEELINGS.map((feeling) => (
                  <button
                    key={feeling}
                    onClick={() => rateScene(feeling)}
                    className="cursor-pointer rounded-xl border-2 border-line px-0 py-3 text-xs font-semibold hover:border-brand hover:bg-mist sm:text-base"
                  >
                    <span aria-hidden className="mb-1 block text-3xl">{FEELING_ICONS[feeling]}</span>
                    {t[feeling]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </article>
        <p className="mt-3 text-sm text-muted">{isSample ? t.exampleBadge : t.aiBadge}</p>
      </div>
    );
  }

  if (phase === "verdict" && verdict) {
    const level = getLevel(choices);

    return (
      <div className="rise">
        <div className="sky-4 rounded-3xl p-5 sm:p-10">
          <p className="font-medium">
            {career.icon} {career.title}
          </p>
          <h2 ref={focusOnMount} tabIndex={-1} className="mt-2 scroll-mt-24 outline-none">
            <span className="block text-lg font-medium">{t.verdictTitle}</span>
            <span className="mt-1 block text-3xl font-extrabold sm:text-5xl">{t.match[level]}</span>
          </h2>
          <ol className="mt-6 flex flex-wrap gap-2">
            {choices.map((choice, i) => (
              <li key={DAY_TIMES[i]} className="rounded-xl bg-white px-3 py-2 text-sm font-semibold">
                {DAY_TIMES[i]} <span aria-hidden>{FEELING_ICONS[choice.feeling]}</span>
                <span className="sr-only">{t[choice.feeling]}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-8 max-w-2xl space-y-8 text-lg leading-relaxed">
          <p>{verdict.explanation}</p>
          <section>
            <h3 className="text-xl font-bold">{t.strengths}</h3>
            <ul className="mt-2 list-disc pl-5 marker:text-brand">
              {verdict.strengths.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
          <section>
            <h3 className="text-xl font-bold">{t.consider}</h3>
            <p className="mt-2">{verdict.consider}</p>
          </section>
          <section className="rounded-2xl bg-sun-soft p-5">
            <h3 className="text-xl font-bold">{t.next}</h3>
            <p className="mt-2">{verdict.next}</p>
          </section>
          <p className="text-base text-muted">
            {t.note} {isSample ? t.exampleBadge : t.aiBadge}.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link href={`/${lang}/careers/${career.id}`} className={primaryButton}>
            {t.about}
          </Link>
          <button onClick={() => setPhase("intro")} className={`cursor-pointer ${secondaryButton}`}>
            {t.again}
          </button>
          <Link href={`/${lang}`} className={secondaryButton}>
            {t.other}
          </Link>
        </div>
      </div>
    );
  }

  // Intro, also reached when the day or the verdict could not be generated.
  const verdictFailed = phase === "verdict";

  return (
    <div className="sky-0 rounded-3xl p-5 sm:p-10">
      <p className="font-medium">{t.label}</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-6xl">
        {selectedCareer.title} <span aria-hidden>{selectedCareer.icon}</span>
      </h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed">{t.intro}</p>

      {error && (
        <p role="alert" className="mt-6 max-w-xl rounded-2xl bg-white p-4 font-medium">
          {t.errors[error]}
        </p>
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        {error !== "not_configured" && (
          <button
            onClick={() => (verdictFailed ? finishDay(choices) : startDay())}
            className={`cursor-pointer ${primaryButton}`}
          >
            {error ? t.retry : t.start}
          </button>
        )}
        {error && (
          <button
            onClick={() => beginDay(sample.day, true)}
            className={`cursor-pointer ${error === "not_configured" ? primaryButton : secondaryButton}`}
          >
            {t.example}
          </button>
        )}
      </div>
    </div>
  );
}
