"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { z } from "zod";
import {
  achievements, activities, areaNames, conditions, experiences, helpRequests, interestScale, marks, skillNames, subjects,
  tasks, types, TYPES, valueNames, valuePairs, values, VALUES, type Conditions,
} from "@/data/compass";
import type { Lang } from "@/i18n";
import { compassSources, compassText } from "@/i18n/compass";
import { answersSchema, completion, emptyAnswers, scoreCareers, WEIGHTS, type Answers, type CareerResult } from "@/lib/compass";
import { primary, secondary } from "./Student";

const KEY = "oneday-compass-v1";
const stored = z.object({ answers: answersSchema, step: z.number().int().min(0).max(7) });
type Saved = z.infer<typeof stored>;

function load(): Saved {
  try {
    const parsed = stored.safeParse(JSON.parse(localStorage.getItem(KEY) ?? "null"));
    if (parsed.success) return parsed.data;
  } catch { /* storage is blocked or damaged */ }
  return { answers: emptyAnswers(), step: 0 };
}

function persist(state: Saved | null) {
  try {
    if (state) localStorage.setItem(KEY, JSON.stringify(state));
    else localStorage.removeItem(KEY);
  } catch { /* storage is blocked: answers live until the page is closed */ }
}

const subscribe = () => () => {};
/** The test reads the browser storage, so it renders only in the browser. */
export function Compass(props: Props) {
  const browser = useSyncExternalStore(subscribe, () => true, () => false);
  return browser ? <Test {...props} /> : <div className="min-h-96" />;
}

type Props = { lang: Lang; careers: { id: string; icon: string; title: string }[] };

// A stable order of options per task, so the correct answer is not always first.
function order(id: string) {
  const hash = (s: string) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  return [0, 1, 2, 3].sort((a, b) => hash(id + a) - hash(id + b));
}

function Test({ lang, careers }: Props) {
  const t = compassText[lang];
  const [state, setState] = useState(load);
  const [warn, setWarn] = useState(false);
  const { answers: a, step } = state;
  function update(next: Partial<Answers>) {
    const value = { ...state, answers: { ...a, ...next } };
    setState(value); persist(value);
  }
  function go(next: number) {
    const value = { ...state, step: next };
    setState(value); persist(value); setWarn(false);
    requestAnimationFrame(() => document.getElementById("compass")?.focus());
  }
  const done = completion(a);
  const required = [true, done.interests, true, true, done.tasks, done.values, done.conditions, true];
  const started = Object.keys(a.interests).length > 0;

  if (step === 7) return <Result lang={lang} careers={careers} answers={a} edit={() => go(1)}
    clear={() => { if (confirm(t.sure)) { persist(null); setState({ answers: emptyAnswers(), step: 0 }); } }} />;

  if (step === 0) return (
    <section className="max-w-3xl">
      <ul className="space-y-2">
        {t.measures.map((m, i) => <li key={m} className="flex gap-3 rounded-xl bg-mist p-3"><strong className="text-brand-dark">{i + 1}</strong>{m}</li>)}
      </ul>
      <p className="mt-5">{t.time}</p>
      <p className="mt-3 rounded-xl bg-sun-soft p-3 text-sm">{t.honest}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button className={primary} onClick={() => go(1)}>{started ? t.resume : t.start}</button>
        {started && <button className={secondary} onClick={() => { persist(null); setState({ answers: emptyAnswers(), step: 1 }); }}>{t.restart}</button>}
      </div>
    </section>
  );

  const part = t.parts[step - 1];
  const show = warn && !required[step];
  return (
    <section className="max-w-3xl">
      <p className="text-sm font-bold text-brand-dark">{t.part.replace("{n}", String(step))}</p>
      <progress className="mt-2 block h-2 w-full accent-brand" max={6} value={step} />
      <h2 id="compass" tabIndex={-1} className="mt-5 text-2xl font-bold">{part.title}</h2>
      <p className="mt-1 text-muted">{part.lead}</p>

      <div className="mt-6 space-y-4">
        {step === 1 && activities.map((x) => (
          <Choice key={x.id} legend={x.text[lang]} missing={show && a.interests[x.id] === undefined}
            options={interestScale.map((o) => o[lang])} value={a.interests[x.id]}
            onChange={(v) => update({ interests: { ...a.interests, [x.id]: v } })} />
        ))}
        {step === 2 && <>
          <p className="text-sm text-muted">{t.optional}</p>
          <Checks items={experiences.map((x) => ({ id: x.id, text: x.text[lang] }))} value={a.experiences}
            onChange={(v) => update({ experiences: v })} />
        </>}
        {step === 3 && <>
          <h3 className="text-lg font-bold">{t.marks}</h3>
          {subjects.map((s) => (
            <Choice key={s.id} legend={s.name[lang]} options={marks.map((m) => m.text[lang])}
              value={marks.findIndex((m) => m.id === a.marks[s.id])}
              onChange={(v) => update({ marks: { ...a.marks, [s.id]: marks[v].id } })} />
          ))}
          <h3 className="pt-4 text-lg font-bold">{t.achievements}</h3>
          <Checks items={achievements.map((x) => ({ id: x.id, text: x.text[lang] }))} value={a.achievements}
            onChange={(v) => update({ achievements: v })} />
          <h3 className="pt-4 text-lg font-bold">{t.help}</h3>
          <Checks max={3} items={helpRequests.map((x) => ({ id: x.id, text: x.text[lang] }))} value={a.help}
            onChange={(v) => update({ help: v })} />
        </>}
        {step === 4 && tasks.map((task, n) => (
          <Choice key={task.id} legend={`${n + 1}. ${task.question[lang]}`} missing={show && a.tasks[task.id] === undefined}
            options={order(task.id).map((i) => task.options[i][lang])} vertical
            value={a.tasks[task.id] === undefined ? undefined : order(task.id).indexOf(a.tasks[task.id]!)}
            onChange={(v) => update({ tasks: { ...a.tasks, [task.id]: order(task.id)[v] } })} />
        ))}
        {step === 5 && valuePairs.map(([x, y], i) => (
          <Choice key={x + y} legend={`${i + 1} / ${valuePairs.length}`} missing={show && a.values[i] === null}
            options={[values[x][lang], values[y][lang]].map(capitalize)} value={a.values[i] ?? undefined}
            onChange={(v) => update({ values: a.values.map((old, j) => (j === i ? (v as 0 | 1) : old)) })} />
        ))}
        {step === 6 && (Object.keys(conditions) as (keyof typeof conditions)[]).map((k) => {
          const keys = Object.keys(conditions[k].options) as Conditions[typeof k][];
          const options = conditions[k].options as Record<string, { [L in Lang]: string }>;
          return <Choice key={k} legend={conditions[k].question[lang]} missing={show && a.conditions[k] === undefined}
            vertical={k === "subjects" || k === "place"} options={keys.map((o) => options[o][lang])}
            value={a.conditions[k] === undefined ? undefined : keys.indexOf(a.conditions[k] as never)}
            onChange={(v) => update({ conditions: { ...a.conditions, [k]: keys[v] } })} />;
        })}
      </div>

      {show && <p role="alert" className="mt-5 rounded-xl bg-exam-soft p-3 font-semibold">{t.missing}</p>}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button className={secondary} onClick={() => go(step - 1)}>← {t.back}</button>
        <button className={primary} onClick={() => {
          if (!required[step]) {
            setWarn(true);
            requestAnimationFrame(() => document.querySelector("[data-missing]")?.scrollIntoView({ block: "center" }));
            return;
          }
          go(step + 1);
        }}>{step === 6 ? t.finish : t.next} →</button>
      </div>
    </section>
  );
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function Choice({ legend, options, value, onChange, missing, vertical }: {
  legend: string; options: string[]; value?: number; onChange: (v: number) => void; missing?: boolean; vertical?: boolean;
}) {
  return (
    <fieldset data-missing={missing || undefined}
      className={`rounded-2xl border p-4 ${missing ? "border-exam bg-exam-soft" : "border-line"}`}>
      <legend className="float-left mb-3 w-full font-semibold">{legend}</legend>
      <div className={`clear-left grid gap-2 ${vertical ? "" : options.length === 2 ? "sm:grid-cols-2" : "grid-cols-2 sm:grid-cols-4"}`}>
        {options.map((o, i) => (
          <label key={o} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-sm has-checked:border-brand has-checked:bg-study-soft has-checked:font-bold">
            <input type="radio" className="size-4 shrink-0 accent-brand" checked={value === i} onChange={() => onChange(i)} />
            {o}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Checks({ items, value, onChange, max }: {
  items: { id: string; text: string }[]; value: string[]; onChange: (v: string[]) => void; max?: number;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {items.map((x) => {
        const on = value.includes(x.id);
        return (
          <label key={x.id} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-line p-3 has-checked:border-brand has-checked:bg-study-soft has-disabled:opacity-50">
            <input type="checkbox" className="size-5 shrink-0 accent-brand" checked={on}
              disabled={!on && max !== undefined && value.length >= max}
              onChange={() => onChange(on ? value.filter((v) => v !== x.id) : [...value, x.id])} />
            {x.text}
          </label>
        );
      })}
    </div>
  );
}

function Bar({ value, label }: { value: number; label: ReactNode }) {
  return (
    <div>
      <div className="flex justify-between gap-2 text-sm">{label}<strong>{Math.round(value * 100)}%</strong></div>
      <div className="mt-1 h-2 rounded-full bg-mist"><div className="h-2 rounded-full bg-brand" style={{ width: `${value * 100}%` }} /></div>
    </div>
  );
}

function Result({ lang, careers, answers, edit, clear }: Props & { answers: Answers; edit: () => void; clear: () => void }) {
  const t = compassText[lang];
  const r = scoreCareers(answers);
  const byId = Object.fromEntries(careers.map((c) => [c.id, c]));
  const join = (list: string[]) => list.join(", ");
  const reason = (x: CareerResult["reasons"][number]) =>
    x.kind === "subjects" ? t.reason.subjects : t.reason[x.kind].replace("{list}", join(
      x.kind === "types" ? x.types.map((k) => types[k].name[lang]) :
      x.kind === "areas" ? x.areas.map((k) => areaNames[k][lang]) :
      x.kind === "skills" ? x.skills.map((k) => skillNames[k][lang]) : x.values.map((k) => valueNames[k][lang])));
  const concern = (x: CareerResult["concerns"][number]) =>
    x.kind === "evidence" ? t.concern.evidence.replace("{list}", join(x.areas.map((k) => areaNames[k][lang]))) :
    x.kind === "values" ? t.concern.values.replace("{list}", join(x.values.map((k) => valueNames[k][lang]))) : t.concern[x.kind];
  const topValues = [...VALUES].sort((x, y) => r.values[y] - r.values[x]).slice(0, 3);

  return (
    <div className="rise space-y-10">
      <section>
        <h2 id="compass" tabIndex={-1} className="text-2xl font-bold">{t.top}</h2>
        <ol className="mt-4 space-y-4">
          {r.careers.slice(0, 3).map((c, i) => (
            <li key={c.id} className={`rounded-3xl border p-5 ${i === 0 ? "border-brand bg-study-soft" : "border-line"}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-bold"><span aria-hidden>{byId[c.id].icon}</span> {byId[c.id].title}</h3>
                <strong className="rounded-full bg-sun px-3 py-1">{c.total}% {t.fit}</strong>
              </div>
              <p className="mt-2 font-semibold">{t.match[c.match]}</p>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <div>
                  {c.reasons.length > 0 && <><p className="font-bold text-documents">✓ {t.matched}</p>
                    <ul className="mt-1 list-disc space-y-1 pl-5">{c.reasons.map((x) => <li key={x.kind}>{reason(x)}</li>)}</ul></>}
                  {c.concerns.length > 0 && <><p className="mt-3 font-bold text-exam">! {t.worry}</p>
                    <ul className="mt-1 list-disc space-y-1 pl-5">{c.concerns.map((x) => <li key={x.kind}>{concern(x)}</li>)}</ul></>}
                </div>
                <div className="space-y-2">
                  {(Object.keys(WEIGHTS) as (keyof typeof WEIGHTS)[]).map((k) =>
                    <Bar key={k} value={c.parts[k]} label={<span>{t.partNames[k]} · {WEIGHTS[k] * 100}%</span>} />)}
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                <Link href={`/${lang}/simulator/${c.id}`} className={primary}>🎮 {t.play}</Link>
                <Link href={`/${lang}/careers/${c.id}`} className="py-3 font-bold text-brand-dark hover:underline">{t.about} →</Link>
                <Link href={`/${lang}/careers/${c.id}/roadmap`} className="py-3 font-bold text-brand-dark hover:underline">{t.plan} →</Link>
              </div>
            </li>
          ))}
        </ol>
        <h3 className="mt-6 font-bold">{t.others}</h3>
        <ul className="mt-2 grid gap-2 sm:grid-cols-2">
          {r.careers.slice(3).map((c) => (
            <li key={c.id}><Link href={`/${lang}/careers/${c.id}`} className="flex justify-between rounded-xl border border-line p-3 hover:border-brand">
              <span><span aria-hidden>{byId[c.id].icon}</span> {byId[c.id].title}</span><strong>{c.total}%</strong>
            </Link></li>
          ))}
        </ul>
      </section>

      <section className="grid gap-8 sm:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold">{t.profile}</h2>
          <p className="mt-1 font-semibold">{r.code.map((k) => types[k].name[lang]).join(" · ")}</p>
          <div className="mt-3 space-y-2">
            {TYPES.map((k) => <Bar key={k} value={r.types[k]} label={<span><span aria-hidden>{types[k].icon}</span> {types[k].name[lang]}</span>} />)}
          </div>
          {r.flat && <p className="mt-3 rounded-xl bg-sun-soft p-3">{t.flat}</p>}
        </div>
        <div>
          <h2 className="text-2xl font-bold">{t.fields}</h2>
          <ul className="mt-3 space-y-3">
            {r.code.slice(0, 2).map((k) => <li key={k} className="rounded-xl bg-mist p-3">
              <strong>{types[k].icon} {types[k].name[lang]}.</strong> {types[k].about[lang]}
              <span className="mt-1 block text-muted">{types[k].fields[lang]}</span>
            </li>)}
          </ul>
          <h2 className="mt-6 text-xl font-bold">{t.values}</h2>
          <ol className="mt-2 list-decimal pl-5">{topValues.map((v) => <li key={v}>{valueNames[v][lang]}</li>)}</ol>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold">{t.skills}</h2>
        <ul className="mt-3 space-y-2">
          {tasks.map((task, n) => {
            const ok = answers.tasks[task.id] === 0;
            return <li key={task.id}>
              <details className="rounded-xl border border-line p-3">
                <summary className="cursor-pointer font-semibold">
                  {ok ? "✓" : "✗"} {n + 1}. {skillNames[task.skill][lang]} · <span className={ok ? "text-documents" : "text-exam"}>{ok ? t.correct : t.wrong}</span>
                </summary>
                <p className="mt-2">{task.question[lang]}</p>
                <p className="mt-2"><strong>{t.answer}:</strong> {task.options[0][lang]}. {task.why[lang]}</p>
              </details>
            </li>;
          })}
        </ul>
      </section>

      <section className="sky-day rounded-3xl p-6">
        <h2 className="text-2xl font-bold">{t.nextTitle}</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 marker:font-bold">{t.nextSteps.map((s) => <li key={s}>{s}</li>)}</ol>
        <Link href={`/${lang}/trainer`} className="mt-4 inline-block font-bold text-brand-dark hover:underline">{t.trainer} →</Link>
      </section>

      <section>
        <h2 className="text-xl font-bold">{t.howTitle}</h2>
        <p className="mt-2 max-w-3xl">{t.how}</p>
        <p className="mt-2 max-w-3xl text-sm text-muted">{t.honest}</p>
        <p className="mt-3 font-bold">{t.sources}</p>
        <ul className="mt-1 space-y-1 text-sm">
          {compassSources.map((s) => <li key={s.href}><a href={s.href} target="_blank" rel="noreferrer" className="text-brand-dark underline">{s.label} ↗</a></li>)}
        </ul>
      </section>

      <div className="flex flex-wrap gap-4">
        <button className={primary} onClick={edit}>{t.edit}</button>
        <button className={secondary} onClick={clear}>{t.clear}</button>
      </div>
    </div>
  );
}
