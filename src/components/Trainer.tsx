"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import type { Lang } from "@/i18n";
import { comfortText } from "@/i18n/comfort";
import { trainerResources, trainerText } from "@/i18n/trainer";
import { setComfort, useComfort } from "@/lib/comfort";
import type { Figure } from "@/lib/numeracy";
import {
  dueMistakes, emptyProgress, getQuestion, mockKeys, newSeed, order, practiceKeys, progressSchema, record,
  SUBJECTS, subjectIds, topics, weakTopics, type Progress, type Question, type Subject,
} from "@/lib/trainer";
import { Switch } from "./Comfort";
import { Listen, useAutoRead } from "./Listen";
import { primary, secondary } from "./Student";

const KEY = "oneday-trainer-v1";
function load(): Progress {
  try {
    const parsed = progressSchema.safeParse(JSON.parse(localStorage.getItem(KEY) ?? "null"));
    if (parsed.success) return parsed.data;
  } catch { /* storage is blocked or damaged */ }
  return emptyProgress();
}
function save(p: Progress | null) {
  try {
    if (p) localStorage.setItem(KEY, JSON.stringify(p));
    else localStorage.removeItem(KEY);
  } catch { /* storage is blocked: progress lives until the page is closed */ }
}

type View =
  | { kind: "home" }
  | { kind: "practice"; subject: Subject | null; topic: string | null; keys: string[]; i: number; picked: number | null; review: boolean }
  | { kind: "mock"; subject: Subject; keys: string[]; answers: (number | null)[]; i: number; deadline: number }
  | { kind: "result"; subject: Subject; keys: string[]; answers: (number | null)[]; timeUp: boolean };

const subscribe = () => () => {};
export function Trainer({ lang }: { lang: Lang }) {
  const browser = useSyncExternalStore(subscribe, () => true, () => false);
  return browser ? <Main lang={lang} /> : <div className="min-h-96" />;
}

const fill = (s: string, values: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ""));

function Main({ lang }: { lang: Lang }) {
  const t = trainerText[lang];
  const { extraTime } = useComfort();
  const [progress, setProgress] = useState(load);
  const [view, setView] = useState<View>({ kind: "home" });
  const [now, setNow] = useState(() => Date.now());
  const [topic, setTopic] = useState<Record<Subject, string>>({ numeracy: "", reading: "", history: "" });

  function update(p: Progress) { setProgress(p); save(p); }
  function show(next: View) {
    setView(next);
    setNow(Date.now());
    requestAnimationFrame(() => { document.getElementById("trainer")?.focus(); window.scrollTo({ top: 0 }); });
  }

  if (view.kind === "practice") {
    const q = getQuestion(view.keys[view.i]);
    if (!q) return null;
    return <section className="max-w-3xl">
      <button className={secondary} onClick={() => show({ kind: "home" })}>{t.back}</button>
      <p id="trainer" tabIndex={-1} className="mt-2 text-sm font-bold text-brand-dark">
        {view.review ? t.mistakes : t.subjects[q.subject]} · {topics[q.subject][q.topic][lang]} · {view.i + 1} / {view.keys.length}
      </p>
      <Card q={q} lang={lang} picked={view.picked} reveal={view.picked !== null}
        onPick={(i) => {
          if (view.picked !== null) return;
          update(record(progress, q, order(q.key)[i] === 0, Date.now()));
          setView({ ...view, picked: i });
        }} />
      <div className="mt-5 flex flex-wrap justify-between gap-3">
        <button className={secondary} onClick={() => show({ kind: "home" })}>{t.stop}</button>
        {view.picked !== null && (view.i + 1 < view.keys.length
          ? <button className={primary} onClick={() => show({ ...view, i: view.i + 1, picked: null })}>{t.next} →</button>
          : !view.review && view.subject && <button className={primary} onClick={() =>
            show({ ...view, keys: practiceKeys(view.subject!, view.topic, newSeed()), i: 0, picked: null })}>{t.next} →</button>)}
      </div>
    </section>;
  }

  if (view.kind === "mock") return <Mock lang={lang} view={view} setView={setView} finish={(timeUp) => {
    let p = progress;
    const now = Date.now();
    view.keys.forEach((k, i) => {
      const q = getQuestion(k)!;
      p = record(p, q, view.answers[i] !== null && order(k)[view.answers[i]!] === 0, now);
    });
    const score = view.keys.filter((k, i) => view.answers[i] !== null && order(k)[view.answers[i]!] === 0).length;
    update({ ...p, mocks: [...p.mocks, { subject: view.subject, score, max: view.keys.length, at: now }].slice(-30) });
    show({ kind: "result", subject: view.subject, keys: view.keys, answers: view.answers, timeUp });
  }} />;

  if (view.kind === "result") {
    const spec = SUBJECTS[view.subject];
    const score = view.keys.filter((k, i) => view.answers[i] !== null && order(k)[view.answers[i]!] === 0).length;
    return <section className="max-w-3xl">
      <button className={secondary} onClick={() => show({ kind: "home" })}>{t.back}</button>
      <h2 id="trainer" tabIndex={-1} className="mt-3 text-2xl font-bold">{t.subjects[view.subject]}</h2>
      {view.timeUp && <p className="mt-2 font-semibold text-exam">{t.timeUp}</p>}
      <p className="mt-3 text-5xl font-extrabold">{fill(t.result, { score, max: view.keys.length })}</p>
      <p className={`mt-3 inline-block rounded-xl p-3 font-bold ${score >= spec.min ? "bg-documents-soft" : "bg-exam-soft"}`}>
        {score >= spec.min ? fill(t.passed, { min: spec.min }) : fill(t.failed, { min: spec.min, gap: spec.min - score })}
      </p>
      <Link href={`/${lang}/calculator`} className="ml-4 font-bold text-brand-dark hover:underline">{t.calculator}</Link>
      <h3 className="mt-8 text-xl font-bold">{t.review}</h3>
      <ol className="mt-3 space-y-6">
        {view.keys.map((k, i) => <li key={k}>
          <p className="text-sm font-bold text-muted">{fill(t.question, { n: i + 1, total: view.keys.length })}</p>
          <Card q={getQuestion(k)!} lang={lang} picked={view.answers[i]} reveal compact={i > 0 && getQuestion(view.keys[i - 1])?.context?.id === getQuestion(k)?.context?.id} />
        </li>)}
      </ol>
      <button className={primary + " mt-6"} onClick={() => show({ kind: "home" })}>{t.back}</button>
    </section>;
  }

  const due = dueMistakes(progress, now);
  const weak = weakTopics(progress);
  return <div className="space-y-10">
    <section id="trainer" tabIndex={-1} className="grid gap-4 lg:grid-cols-3">
      {subjectIds.map((s) => {
        const spec = SUBJECTS[s];
        const stats = Object.entries(progress.topics).filter(([k]) => k.startsWith(s + "/")).map(([, v]) => v);
        const right = stats.reduce((a, x) => a + x.right, 0), total = stats.reduce((a, x) => a + x.total, 0);
        const last = progress.mocks.filter((m) => m.subject === s).at(-1);
        return <article key={s} className="flex flex-col rounded-3xl border border-line p-5">
          <h2 className="text-xl font-bold">{t.subjects[s]}</h2>
          <p className="mt-1 text-sm text-muted">{fill(t.format, { q: spec.questions, min: spec.min, m: spec.minutes })}</p>
          <p className="mt-3 text-sm font-semibold">{total ? fill(t.accuracy, { right, total }) : t.notYet}
            {last && <> · {t.mock}: {last.score}/{last.max}</>}</p>
          <label className="mt-4 block text-sm font-semibold">{t.topic}
            <select className="mt-1 block min-h-11 w-full rounded-xl border border-line bg-white px-2 text-base" value={topic[s]}
              onChange={(e) => setTopic({ ...topic, [s]: e.target.value })}>
              <option value="">{t.allTopics}</option>
              {Object.entries(topics[s]).map(([id, name]) => <option key={id} value={id}>{name[lang]}</option>)}
            </select>
          </label>
          <div className="mt-4 flex flex-wrap gap-2">
            <button className={primary} onClick={() => show({ kind: "practice", subject: s, topic: topic[s] || null,
              keys: practiceKeys(s, topic[s] || null, newSeed()), i: 0, picked: null, review: false })}>{t.practice}</button>
            <button className="inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-brand px-4 font-bold text-brand-dark hover:bg-study-soft"
              onClick={() => { const keys = mockKeys(s, newSeed()); show({ kind: "mock", subject: s, keys, answers: keys.map(() => null), i: 0, deadline: Date.now() + spec.minutes * (extraTime ? 1.5 : 1) * 60_000 }); }}>
              ⏱ {t.mock}
            </button>
          </div>
        </article>;
      })}
    </section>
    <Switch checked={extraTime} onChange={(value) => setComfort({ extraTime: value })} text={comfortText[lang].extraTimeText}>{comfortText[lang].extraTime}</Switch>
    {lang === "en" && <p className="rounded-xl bg-sun-soft p-3 text-sm">{t.langNote}</p>}

    <section className="grid gap-6 sm:grid-cols-2">
      <div className="rounded-3xl bg-mist p-5">
        <h2 className="text-xl font-bold">{t.mistakes}</h2>
        {due.length ? <>
          <p className="mt-2 font-semibold">{fill(t.due, { n: due.length })}</p>
          <button className={primary + " mt-3"} onClick={() => show({ kind: "practice", subject: null, topic: null, keys: due, i: 0, picked: null, review: true })}>{t.repeat}</button>
        </> : <p className="mt-2 text-muted">{t.noneDue}</p>}
      </div>
      <div className="rounded-3xl bg-mist p-5">
        <h2 className="text-xl font-bold">{t.weak}</h2>
        {weak.length ? <ul className="mt-2 space-y-1">
          {weak.slice(0, 5).map((w) => <li key={w.subject + w.topic}>
            <button className="cursor-pointer text-left font-semibold text-brand-dark hover:underline" onClick={() => show({
              kind: "practice", subject: w.subject, topic: w.topic, keys: practiceKeys(w.subject, w.topic, newSeed()), i: 0, picked: null, review: false,
            })}>{topics[w.subject][w.topic][lang]}</button> · {w.right}/{w.total}
          </li>)}
        </ul> : <p className="mt-2 text-muted">{t.weakEmpty}</p>}
      </div>
    </section>

    {progress.mocks.length > 0 && <section>
      <h2 className="text-xl font-bold">{t.history}</h2>
      <ul className="mt-2 flex flex-wrap gap-2">
        {progress.mocks.slice(-10).reverse().map((m) => <li key={m.at} className="rounded-xl border border-line px-3 py-2 text-sm">
          {t.subjects[m.subject]} · <strong>{m.score}/{m.max}</strong> · {new Date(m.at).toLocaleDateString(lang === "kk" ? "kk-KZ" : lang)}
        </li>)}
      </ul>
    </section>}

    <section>
      <h2 className="text-xl font-bold">{t.resources}</h2>
      <p className="text-sm text-muted">{t.checked}</p>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {trainerResources.map((r) => <li key={r.href} className="rounded-2xl border border-line p-4">
          <a href={r.href} target="_blank" rel="noreferrer" className="font-bold text-brand-dark underline">{r.title[lang]} ↗</a>
          <p className="mt-1 text-sm">{r.text[lang]}</p>
        </li>)}
      </ul>
    </section>

    <section className="max-w-3xl space-y-2 text-sm text-muted">
      <p>{t.note}</p><p>{t.calc}</p><p>{t.why2}</p><p>{t.storage}</p>
      <button className={secondary} onClick={() => { if (confirm(t.resetSure)) update(emptyProgress()); }}>{t.reset}</button>
    </section>
  </div>;
}

function Mock({ lang, view, setView, finish }: {
  lang: Lang; view: Extract<View, { kind: "mock" }>; setView: (v: View) => void; finish: (timeUp: boolean) => void;
}) {
  const t = trainerText[lang];
  const [now, setNow] = useState(() => Date.now());
  const left = Math.max(0, view.deadline - now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const done = useRef(false);
  useEffect(() => { if (left === 0 && !done.current) { done.current = true; finish(true); } }, [left, finish]);
  const q = getQuestion(view.keys[view.i])!;
  const go = (i: number) => { setView({ ...view, i }); requestAnimationFrame(() => document.getElementById("trainer")?.focus()); };
  const open = view.answers.filter((a) => a === null).length;
  const mm = Math.floor(left / 60000), ss = Math.floor((left % 60000) / 1000);

  return <section className="max-w-3xl">
    <div className="sticky top-0 z-10 -mx-4 flex flex-wrap items-center justify-between gap-2 border-b border-line bg-white/95 px-4 py-2">
      <strong>{t.subjects[view.subject]}</strong>
      <span role="timer" aria-live="off" className={`rounded-full px-3 py-1 font-bold tabular-nums ${left < 120_000 ? "bg-exam-soft text-exam" : "bg-mist"}`}>
        ⏱ {t.left} {mm}:{String(ss).padStart(2, "0")}
      </span>
    </div>
    <nav className="mt-3 flex flex-wrap gap-1" aria-label={t.mock}>
      {view.keys.map((k, i) => <button key={k} onClick={() => go(i)} aria-current={i === view.i || undefined}
        aria-label={fill(t.question, { n: i + 1, total: view.keys.length }) + (view.answers[i] === null ? `, ${t.none}` : "")}
        className={`size-9 cursor-pointer rounded-lg border text-sm font-bold aria-current:ring-2 aria-current:ring-ink ${view.answers[i] !== null ? "border-brand bg-study-soft" : "border-line"}`}>{i + 1}</button>)}
    </nav>
    <p id="trainer" tabIndex={-1} className="mt-4 text-sm font-bold text-muted">{fill(t.question, { n: view.i + 1, total: view.keys.length })}</p>
    <Card q={q} lang={lang} picked={view.answers[view.i]} reveal={false}
      onPick={(i) => setView({ ...view, answers: view.answers.map((a, j) => (j === view.i ? i : a)) })} />
    <div className="mt-5 flex flex-wrap justify-between gap-3">
      <button className={secondary} disabled={view.i === 0} onClick={() => go(view.i - 1)}>← {t.prev}</button>
      {view.i + 1 < view.keys.length
        ? <button className={primary} onClick={() => go(view.i + 1)}>{t.next} →</button>
        : <button className={primary} onClick={() => { if (!open || confirm(fill(t.sure, { n: open }))) finish(false); }}>{t.finish}</button>}
    </div>
    {view.i + 1 < view.keys.length && <button className={secondary + " mt-4"} onClick={() => { if (confirm(fill(t.sure, { n: open }))) finish(false); }}>{t.finish}</button>}
  </section>;
}

function Card({ q, lang, picked, reveal, onPick, compact }: {
  q: Question; lang: Lang; picked: number | null; reveal: boolean; onPick?: (i: number) => void; compact?: boolean;
}) {
  const t = trainerText[lang];
  const shown = order(q.key);
  const [open, setOpen] = useState(true);
  const c = comfortText[lang];
  const promptId = useId();
  const textRef = useRef<HTMLParagraphElement>(null);
  const questionRef = useRef<HTMLDivElement>(null);
  const whyRef = useRef<HTMLDivElement>(null);

  // Read at once: a new text with its question, the next question on the same text, then the explanation.
  const textRead = useRef<string | null>(null);
  useAutoRead(lang, onPick ? `${q.key} ${reveal}` : null, () => {
    if (reveal) return [whyRef.current];
    const isNew = q.context && textRead.current !== q.context.id;
    textRead.current = q.context?.id ?? null;
    return [isNew ? textRef.current : null, questionRef.current];
  });

  /** The arrows move between the answers, and the letters A to D or the numbers 1 to 4 choose one. */
  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const buttons = [...event.currentTarget.querySelectorAll("button")];
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    const named = /^(Key|Digit)(.)$/.exec(event.code)?.[2] ?? "";
    const index = Math.max("ABCD".indexOf(named || "-"), "1234".indexOf(named || "-"));
    if (step) buttons[(buttons.indexOf(document.activeElement as HTMLButtonElement) + step + buttons.length) % buttons.length].focus();
    else if (index >= 0) { buttons[index].focus(); pick(index); }
    else return;
    event.preventDefault();
  }
  function pick(i: number) { if (onPick && !reveal) onPick(i); }

  return <div className="mt-3">
    {q.context && !compact && <div className="mb-4 rounded-2xl bg-mist p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="font-bold">{t.text}: {q.context.title[lang]}</p>
        <button className={secondary} onClick={() => setOpen(!open)}>{open ? t.hide : t.show}</button>
      </div>
      <div hidden={!open}>
        <p ref={textRef} className="mt-2 leading-relaxed whitespace-pre-line">{q.context.text[lang]}</p>
        <Listen lang={lang} label={c.listenText} read={() => [textRef.current]} className="mt-3 bg-white" />
      </div>
    </div>}
    <div ref={questionRef}>
    {q.figure && <FigureView figure={q.figure} lang={lang} />}
    <p id={promptId} className="text-lg font-semibold">{q.prompt[lang]}</p>
    <div className="mt-3 grid gap-2" role="group" aria-labelledby={promptId} onKeyDown={onKey}>
      {shown.map((original, i) => {
        const right = original === 0, chosen = picked === i;
        const tone = reveal && right ? "border-documents bg-documents-soft" : reveal && chosen ? "border-exam bg-exam-soft" : chosen ? "border-brand bg-study-soft" : "border-line";
        // Not `disabled`: a button that switches itself off would throw keyboard users back to the top of the page.
        return <button key={i} aria-pressed={chosen} aria-disabled={!onPick || reveal} onClick={() => pick(i)}
          className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border-2 px-3 py-2 text-left aria-disabled:cursor-default ${tone}`}>
          <span className="font-bold text-muted">{"ABCD"[i]})</span> {q.options[original][lang]}
          {reveal && right && <span className="ml-auto font-bold text-documents"><span aria-hidden>✓</span><span className="sr-only">{t.answer}</span></span>}
          {reveal && chosen && !right && <span className="ml-auto font-bold text-exam"><span aria-hidden>✗</span><span className="sr-only">{t.wrong}</span></span>}
        </button>;
      })}
    </div>
    </div>
    {!reveal && <Listen lang={lang} label={c.listenQuestion} read={() => [questionRef.current]} className="mt-3" />}
    {/* Always on the page, because screen readers only announce what changes inside a live region. */}
    <div aria-live={onPick ? "polite" : undefined}>{reveal && <div ref={whyRef} className="mt-4 rounded-2xl border border-line p-4">
      <p className="font-bold">{picked === null ? `${t.yours}: ${t.none}` : shown[picked] === 0 ? t.correct : t.wrong}
        {picked !== null && shown[picked] !== 0 && <> {t.answer}: {q.options[0][lang]}</>}</p>
      <p className="mt-1"><strong>{t.why}:</strong> {q.why[lang]}</p>
    </div>}</div>
    {reveal && <Listen lang={lang} label={c.listenWhy} read={() => [whyRef.current]} className="mt-3" />}
  </div>;
}

function FigureView({ figure, lang }: { figure: Figure; lang: Lang }) {
  if (figure.kind === "list") return <p className="mb-3 rounded-xl bg-mist p-3 font-mono text-lg tracking-wide">{figure.values.join("; ")}</p>;
  const max = Math.max(...figure.items.map((x) => x.value));
  return <figure className="mb-4 rounded-2xl bg-mist p-4">
    <figcaption className="mb-2 font-bold">{figure.title[lang]}</figcaption>
    <ul className="space-y-2">
      {figure.items.map((x) => <li key={x.label.en} className="grid grid-cols-[7rem_1fr] items-center gap-2 text-sm sm:grid-cols-[9rem_1fr]">
        <span>{x.label[lang]}</span>
        <span className="flex items-center gap-2"><span className="h-5 rounded bg-brand" style={{ width: `${(x.value / max) * 80}%` }} /><strong>{x.value}</strong></span>
      </li>)}
    </ul>
  </figure>;
}
