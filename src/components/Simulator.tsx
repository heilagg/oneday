"use client";

import Link from "next/link";
import { useCallback, useState, type ReactNode } from "react";
import type { Dictionary, Lang } from "@/i18n";
import type { Sample } from "@/lib/sample";
import { getStage } from "@/lib/stages";
import { useReducedMotion } from "@/lib/use-reduced-motion";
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
import { Stage } from "./Stage";
import { TypedText } from "./TypedText";

type CareerInfo = { id: string; icon: string; title: string };
type Props = {
  lang: Lang;
  t: Dictionary["sim"];
  career: CareerInfo;
  /** The example day always belongs to the programmer career. */
  sampleCareer: CareerInfo;
  sample: Sample;
};
/** What is being typed in the current scene. Answers appear after the text, at "choose". */
type Step = "situation" | "line" | "choose";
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

export function Simulator({ lang, t, career: selectedCareer, sampleCareer, sample }: Props) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [isSample, setIsSample] = useState(false);
  const [day, setDay] = useState<Day | null>(null);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [step, setStep] = useState<Step>("situation");
  const [skipped, setSkipped] = useState(false);
  const [feedbackDone, setFeedbackDone] = useState(false);
  const [choices, setChoices] = useState<Choice[]>([]);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [error, setError] = useState<SimulatorError | null>(null);

  const career = isSample ? sampleCareer : selectedCareer;
  const stage = getStage(career.id);
  const scene = day?.scenes[sceneIndex];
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

  function openScene(index: number) {
    setSceneIndex(index);
    setPicked(null);
    setStep("situation");
    setSkipped(false);
    setFeedbackDone(false);
  }

  function beginDay(newDay: Day, fromSample: boolean) {
    setDay(newDay);
    setIsSample(fromSample);
    openScene(0);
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
    if (!day || !scene || picked === null) return;
    const option = scene.options[picked];
    const allChoices = [
      ...choices,
      // The API accepts limited lengths, so trim unusually long texts.
      { title: scene.title.slice(0, 200), choice: option.text.slice(0, 500), fit: option.fit, feeling },
    ];
    setChoices(allChoices);

    if (sceneIndex + 1 < day.scenes.length) {
      openScene(sceneIndex + 1);
    } else {
      void finishDay(allChoices);
    }
  }

  /** Keeps one stage alive in all phases of the day, so the characters move without restarts. */
  function withStage(panel: ReactNode) {
    const option = picked === null ? null : scene?.options[picked];
    const isPlaying = phase === "scene";
    let talking: "hero" | "visitor" | null = null;
    if (isPlaying && option && !feedbackDone) talking = "hero";
    else if (isPlaying && !option && step === "line") talking = "visitor";

    return (
      <div data-game className="scroll-mt-3">
        {stage && (
          <Stage
            key={career.id}
            lang={lang}
            careerId={career.id}
            stage={stage}
            mode={isPlaying ? "play" : phase === "intro" ? "greet" : "stroll"}
            scene={isPlaying || phase === "loading-verdict" ? scene : undefined}
            sceneIndex={isPlaying || phase === "loading-verdict" ? sceneIndex : 0}
            talking={talking}
            cheering={isPlaying && feedbackDone && option?.fit === 2}
          />
        )}
        {panel}
      </div>
    );
  }
  const corners = stage ? "rounded-b-3xl" : "rounded-3xl";

  if (phase === "loading-day" || phase === "loading-verdict") {
    return withStage(
      <div
        role="status"
        className={`sky-1 flex flex-col items-center justify-center p-6 text-center ${corners} ${stage ? "min-h-48" : "min-h-96"}`}
      >
        {!stage && (
          <span aria-hidden className="mb-6 animate-bounce text-6xl motion-reduce:animate-none">
            {career.icon}
          </span>
        )}
        <p className="text-2xl font-bold">{phase === "loading-day" ? t.loading : t.verdictLoading}</p>
        <p className="mt-2">{t.loadingHint}</p>
      </div>,
    );
  }

  if (phase === "scene" && day && scene) {
    const option = picked === null ? null : scene.options[picked];

    return withStage(
      <>
        <article className={`sky-${sceneIndex} p-5 sm:p-8 ${corners}`}>
          <ol className="flex justify-between gap-1.5" aria-hidden>
            {DAY_TIMES.map((time, i) => (
              <li
                key={time}
                className={`flex-1 border-t-4 pt-1 text-sm font-semibold ${
                  i <= sceneIndex ? "border-brand" : "border-white/70 text-muted"
                }`}
              >
                {time}
              </li>
            ))}
          </ol>

          <div key={sceneIndex}>
            <p className="mt-4 font-medium">
              {career.icon} {career.title}, {t.situation.toLowerCase()} {sceneIndex + 1} {t.of} {day.scenes.length}
              <span className="sr-only">, {DAY_TIMES[sceneIndex]}</span>
            </p>
            <h2 ref={focusOnMount} tabIndex={-1} className="mt-2 text-2xl font-extrabold outline-none sm:text-3xl">
              {scene.title}
            </h2>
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
            )}

            {option && (
              <section
                ref={revealOnMount}
                tabIndex={-1}
                className="rise mt-6 scroll-mb-4 rounded-2xl bg-white p-5 outline-none"
              >
                <h3>
                  <span className="text-sm font-medium text-muted">{t.yourChoice}</span>
                  <span className="block text-lg font-bold">{option.text}</span>
                </h3>
                <p className="mt-3 text-lg leading-relaxed">
                  <TypedText text={option.feedback} instant={instantText} onDone={finishFeedback} />
                </p>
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
              </section>
            )}
          </div>
        </article>
        <p className="mt-3 text-sm text-muted">{isSample ? t.exampleBadge : t.aiBadge}</p>
      </>,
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
          <button
            onClick={() => {
              setIsSample(false);
              setPhase("intro");
            }}
            className={`cursor-pointer ${secondaryButton}`}>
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

  return withStage(
    <div className={`sky-0 p-5 sm:p-10 ${corners}`}>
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
    </div>,
  );
}
