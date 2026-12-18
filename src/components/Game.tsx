"use client";

import { useCallback, useRef, useState, type SyntheticEvent } from "react";
import type { Dictionary, Lang } from "@/i18n";
import { comfortText } from "@/i18n/comfort";
import { useComfort } from "@/lib/comfort";
import { splitPages } from "@/lib/pages";
import { DAY_TIMES, FEELINGS, getPath, holds, isTask, type Feeling, type Option, type Scene, type Story } from "@/lib/simulator";
import type { Detail, Stage as StageInfo } from "@/lib/stages";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Listen, useAutoRead } from "./Listen";
import { SpeechBubble } from "./SpeechBubble";
import { atX, atY, Stage } from "./Stage";
import { StoryCard } from "./StoryCard";
import { TypedText } from "./TypedText";

type Props = {
  lang: Lang;
  t: Dictionary["sim"];
  careerId: string;
  stage: StageInfo;
  story: Story;
  choices: Option[];
  /** Called when the player leaves a scene, with the choice that counts. */
  onChoice: (option: Option) => void;
  onFeeling: (feeling: Feeling) => void;
  onExit: () => void;
};

/** One step of a scene: a few sentences that are typed and then wait for the player. */
type Beat = { who: "narrator" | "visitor"; text: string; label?: string; isFact?: boolean };

/** Where the player is inside the current scene. */
type Progress = {
  /** The number of the beat, counted separately before and after the choice. */
  beat: number;
  typed: boolean;
  /** The player did not want to wait for the letters. */
  skipped: boolean;
  picked: number | null;
  /** Wrong answers in a task. Only the first answer counts for the result. */
  tried: number[];
  side: number;
  detail: Detail | null;
};

const START: Progress = { beat: 0, typed: false, skipped: false, picked: null, tried: [], side: 0, detail: null };

const PAGE = { narrator: 190, visitor: 130 };
const FEELING_ICONS: Record<Feeling, string> = { liked: "😍", neutral: "🙂", disliked: "😴" };

const toBeats = (who: Beat["who"], text: string, extra?: Partial<Beat>): Beat[] =>
  splitPages(text, PAGE[who]).map((page) => ({ who, text: page, ...extra }));

const beatsBefore = (scene: Scene, choices: Option[], t: Props["t"]): Beat[] => [
  ...(scene.echoes ?? []).filter((echo) => holds(echo, choices)).flatMap(({ text }) => toBeats("narrator", text, { label: t.echo })),
  ...toBeats("narrator", scene.situation),
  ...(scene.visitor ? toBeats("visitor", scene.visitor.line) : []),
];

const beatsAfter = ({ reply, feedback, fact }: Option, t: Props["t"]): Beat[] => [
  ...(reply ? toBeats("visitor", reply) : []),
  ...toBeats("narrator", feedback),
  ...(fact ? toBeats("narrator", fact, { label: t.fact, isFact: true }) : []),
];

const focusOnMount = (element: HTMLElement | null) => element?.focus({ preventScroll: true });
const openOnMount = (element: HTMLDialogElement | null) => {
  if (element && !element.open) element.showModal();
};

/** The whole day on one screen: people talk in bubbles, and everything can be tapped. Nothing scrolls. */
export function Game({ lang, t, careerId, stage, story, choices, onChoice, onFeeling, onExit }: Props) {
  const [progress, setProgress] = useState(START);
  const [found, setFound] = useState<Detail[]>([]);
  const clockRef = useRef<HTMLParagraphElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { auto } = useComfort();
  const reducedMotion = useReducedMotion();

  const { beat: beatIndex, typed, skipped, picked, tried, side, detail } = progress;
  const update = (change: Partial<Progress>) => setProgress((now) => ({ ...now, ...change }));
  const finishTyping = useCallback(() => setProgress((now) => (now.typed ? now : { ...now, typed: true })), []);

  const path = getPath(story, choices);
  const sceneIndex = choices.length;
  const scene = path.at(sceneIndex);
  const places = stage.places.filter(({ id }) => path.some(({ place }) => place === id));
  const place = stage.places.find(({ id }) => id === scene?.place) ?? stage.places[0];
  const details = places.flatMap((item) => item.details);

  const option = picked === null ? null : (scene?.options[picked] ?? null);
  const before = scene ? beatsBefore(scene, choices, t) : [];
  const beats = option ? beatsAfter(option, t) : before;
  // The answers appear next to the last words of the visitor. After a story they need one more tap.
  const asksNow = typed && beatIndex === before.length - 1 && before[beatIndex].who === "visitor";
  const choosing = Boolean(scene) && !option && (beatIndex >= before.length || asksNow);
  const beat = beats.at(Math.min(beatIndex, beats.length - 1));
  const task = scene ? isTask(scene) : false;
  const isWrong = task && option !== null && !option.right;
  const isLast = option !== null && beatIndex === beats.length - 1;
  const visitorSpeaks = beat?.who === "visitor";
  const showsCard = choosing && Boolean(scene?.card);

  function advance() {
    if (!scene || choosing || detail) return;
    if (!typed) return update({ skipped: true });
    if (!isLast) return update({ beat: beatIndex + 1, typed: false, skipped: false, side: 0 });
    if (isWrong) return setProgress({ ...START, beat: before.length, tried: [...tried, picked!] });
    setProgress(START);
    onChoice(tried.length > 0 ? scene.options[tried[0]] : option!);
  }

  // What can be heard now: the note, or the words of this step and then the answers.
  const toRead = () => {
    const find = (name: string) => dialogRef.current?.querySelector(`[data-read="${name}"]`);
    return detail ? [find("detail")] : [visitorSpeaks || !choosing ? dialogRef.current?.querySelector("[data-spoken]") : null, find("answers"), find("card")];
  };
  useAutoRead(lang, `${sceneIndex} ${picked} ${tried.length} ${beatIndex} ${choosing} ${detail?.text.en ?? ""}`, toRead);

  const choose = (index: number) => setProgress({ ...START, picked: index, tried });

  function chooseItem(item: number) {
    choose(scene!.options.findIndex(({ items }) => items?.includes(item)));
  }

  function openDetail(item: Detail) {
    update({ detail: item });
    if (!found.includes(item)) setFound([...found, item]);
  }

  /** Escape closes the note first, and only then the game. The day is saved. */
  function cancel(event: SyntheticEvent) {
    event.preventDefault();
    if (detail) update({ detail: null });
    else onExit();
  }

  let talking: "hero" | "visitor" | null = null;
  if (!typed && visitorSpeaks) talking = "visitor";
  else if (!typed && option && beatIndex === 0) talking = "hero";

  const typedText = beat && (
    <TypedText
      key={`${sceneIndex} ${picked} ${tried.length} ${beatIndex}`}
      text={beat.text}
      instant={reducedMotion || skipped || choosing || auto}
      onDone={finishTyping}
    />
  );
  // While the visitor speaks, the panel keeps what the player has read or chosen before.
  const lastStory = before.findLast(({ who, label }) => who === "narrator" && !label);

  const hudButton = "grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-white/15 font-bold hover:bg-white/30";
  const lookButton =
    "absolute bottom-2 grid size-11 cursor-pointer place-items-center rounded-full border-3 border-ink bg-white text-xl font-bold disabled:hidden landscape:hidden";

  return (
    <dialog
      ref={(element) => { dialogRef.current = element; openOnMount(element); }}
      onCancel={cancel}
      onClose={onExit}
      aria-label={story.title}
      className="fixed inset-0 m-0 flex h-dvh max-h-none w-full max-w-none flex-col overflow-clip bg-ink text-ink"
    >
      <header className="relative flex h-12 shrink-0 items-center gap-3 px-3 text-white sm:gap-4">
        <button onClick={onExit} aria-label={t.exit} title={t.exit} className={hudButton}>
          ✕
        </button>
        <Listen lang={lang} icon label={comfortText[lang].listen} read={toRead} prepare={() => update({ skipped: true })} className={hudButton} />
        <p ref={clockRef} className="bg-sun px-2 font-mono text-lg font-bold tabular-nums text-ink">
          {scene?.time ?? path.at(-1)?.time}
        </p>
        <p className="line-clamp-2 min-w-0 flex-1 font-semibold leading-tight max-sm:text-sm">{place.name[lang]}</p>
        <p aria-label={`${t.found}: ${found.length} ${t.of} ${details.length}`} className="shrink-0 tabular-nums">
          <span className="mr-1.5">🔎</span>
          {found.length}/{details.length}
        </p>
        <p aria-label={`${t.situation} ${sceneIndex + 1} ${t.of} ${path.length}`} className="shrink-0 font-semibold tabular-nums">
          {Math.min(sceneIndex + 1, path.length)}/{path.length}
        </p>
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-white/15">
          <span className="block h-full bg-sun transition-[width]" style={{ width: `${(sceneIndex / path.length) * 100}%` }} />
        </span>
      </header>

      <Stage
        careerId={careerId}
        place={place}
        scene={scene}
        time={(scene ?? path.at(-1))?.time ?? DAY_TIMES[0]}
        talking={talking}
        // Visitors are happy when they feel heard.
        cheering={Boolean(option?.traits.includes("empathy"))}
        hurrying={Boolean(scene) && visitorSpeaks}
        side={side}
        clockRef={clockRef}
        onClick={advance}
        className="min-h-0 w-full flex-1 landscape:mx-auto landscape:max-w-[200dvh]"
      >
        {scene && !showsCard && (
          <div onClick={(event) => event.stopPropagation()}>
            {place.details.map((item, i) => (
              <button
                key={item.text.en}
                onClick={() => openDetail(item)}
                aria-label={`${t.look}: ${i + 1} ${t.of} ${place.details.length}`}
                className="group absolute grid size-11 -translate-1/2 cursor-pointer place-items-center"
                style={{ left: atX(item.x), top: atY(item.y) }}
              >
                <span
                  className={`grid size-7 place-items-center rounded-full border-3 border-ink text-sm font-extrabold group-hover:scale-125 ${
                    found.includes(item) ? "bg-white/70" : "beacon bg-sun"
                  }`}
                >
                  {found.includes(item) ? "✓" : "?"}
                </span>
              </button>
            ))}
            <button disabled={side < 0} onClick={() => update({ side: side - 1 })} aria-label={t.lookLeft} className={`${lookButton} left-2`}>
              ‹
            </button>
            <button disabled={side > 0} onClick={() => update({ side: side + 1 })} aria-label={t.lookRight} className={`${lookButton} right-2`}>
              ›
            </button>
          </div>
        )}

        {scene?.visitor && visitorSpeaks && (
          <SpeechBubble key={`${sceneIndex} ${picked} ${beatIndex}`} who="visitor" name={scene.visitor.name}>
            {typedText}
          </SpeechBubble>
        )}
        {option && !visitorSpeaks && (
          <SpeechBubble who="hero" thought={!/^[«“"]/.test(option.text)}>
            {option.text}
          </SpeechBubble>
        )}

        {scene?.card && showsCard && (
          <div data-read="card" className="pointer-events-none absolute inset-0 grid place-items-center p-3 landscape:pb-32 landscape:short:pb-14">
            <StoryCard
              key={`${sceneIndex} ${tried.length}`}
              t={t}
              card={scene.card}
              crossed={tried.flatMap((index) => scene.options[index].items ?? [])}
              onChoose={chooseItem}
            />
          </div>
        )}

        {detail && (
          <div
            onClick={(event) => {
              event.stopPropagation();
              update({ detail: null });
            }}
            className="absolute inset-0 grid place-items-center bg-ink/40 p-4 landscape:pb-32 landscape:short:pb-14"
          >
            <div className="deal w-full max-w-sm rounded-2xl border-3 border-ink bg-sun-soft p-4 text-center sm:text-lg">
              <p ref={focusOnMount} tabIndex={-1} data-read="detail" className="leading-snug outline-none">
                <span aria-hidden className="mb-1 block text-3xl">🔎</span>
                {detail.text[lang]}
              </p>
              <button className="mt-3 cursor-pointer rounded-full bg-ink px-6 py-2 font-bold text-white hover:bg-brand-dark">
                {t.close}
              </button>
            </div>
          </div>
        )}
      </Stage>

      <section
        aria-live="polite"
        // On phones the panel keeps its height, so the picture does not jump. Only a card needs more room.
        className={`shrink-0 overflow-y-auto border-t-3 border-ink p-4 max-sm:p-3 landscape:absolute landscape:inset-x-4 landscape:bottom-3 landscape:mx-auto landscape:h-auto landscape:min-h-0 landscape:max-h-[60dvh] landscape:max-w-5xl landscape:rounded-2xl landscape:border-3 landscape:px-5 landscape:py-3.5 landscape:short:bottom-1.5 landscape:short:px-4 landscape:short:py-2 ${
          showsCard ? "max-h-[42dvh]" : "h-[42dvh] min-h-64"
        } ${beat?.isFact ? "bg-sun-soft" : "bg-white"}`}
      >
        {!scene && (
          <div data-read="answers" className="text-center">
            <p>{t.dayOver}</p>
            <h2 ref={focusOnMount} tabIndex={-1} className="text-xl font-extrabold outline-none sm:text-2xl">
              {t.feel}
            </h2>
            <div className="mx-auto mt-3 grid max-w-xl grid-cols-3 gap-2 sm:gap-3">
              {FEELINGS.map((item) => (
                <button key={item} onClick={() => onFeeling(item)} className="cursor-pointer rounded-2xl border-2 border-ink py-3 text-sm font-semibold hover:bg-sun sm:text-base">
                  <span aria-hidden className="mb-1 block text-4xl">{FEELING_ICONS[item]}</span>
                  {t[item]}
                </button>
              ))}
            </div>
          </div>
        )}

        {scene && choosing && (
          <div key={`choose ${sceneIndex} ${tried.length}`} data-read="answers" className="rise">
            <div className="flex items-center justify-between gap-3">
              <h2 ref={focusOnMount} tabIndex={-1} className="font-bold outline-none sm:text-lg">
                {scene.card ? t[scene.card.look === "page" ? "tapLine" : "tapCard"] : task ? t.task : t.choose}
              </h2>
              <button onClick={() => setProgress({ ...START, tried })} data-silent className="-my-3 shrink-0 cursor-pointer py-3 text-sm font-semibold text-brand underline">
                {t.remind}
              </button>
            </div>
            {scene.card ? (
              <p className="mt-2 leading-snug text-muted landscape:mt-1 landscape:short:sr-only">{lastStory?.text}</p>
            ) : (
              <div className="mt-2.5 grid gap-2 max-sm:mt-1.5 max-sm:gap-1.5 landscape:grid-flow-col landscape:auto-cols-fr landscape:gap-3">
                {scene.options.map((item, i) => (
                  <button
                    key={item.text}
                    onClick={() => choose(i)}
                    disabled={tried.includes(i)}
                    className="min-h-11 cursor-pointer rounded-xl border-2 border-ink bg-white px-3.5 py-2 text-left font-medium leading-snug hover:bg-sun disabled:cursor-default disabled:line-through disabled:opacity-50 max-sm:px-3 max-sm:py-1.5 max-sm:text-[0.94rem] max-sm:leading-tight landscape:short:py-1.5 landscape:short:text-sm"
                  >
                    {item.text}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {scene && beat && !choosing && (
          <div className="flex h-full flex-col gap-2 landscape:flex-row landscape:items-end landscape:gap-6">
            <div className="flex-1 leading-relaxed sm:text-lg sm:leading-relaxed landscape:leading-normal">
              <h2 className="text-sm font-bold text-brand-dark sm:text-base">
                {beat.label ?? (option ? (task ? (isWrong ? t.wrong : t.right) : t.yourChoice) : scene.title)}
              </h2>
              {visitorSpeaks ? <p className="text-muted">{option ? option.text : lastStory?.text}</p> : <p>{typedText}</p>}
            </div>
            <button
              ref={focusOnMount}
              onClick={advance}
              className="w-full shrink-0 cursor-pointer rounded-full bg-ink px-6 py-3 font-bold text-white hover:bg-brand-dark landscape:w-auto"
            >
              {!isLast ? t.next : isWrong ? t.tryAgain : sceneIndex + 1 < path.length ? t.nextScene : t.finish} ▸
            </button>
          </div>
        )}
      </section>
    </dialog>
  );
}
