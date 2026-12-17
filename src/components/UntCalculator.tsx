"use client";

import { addScore, type Score } from "@/lib/student";
import { useStudent, primary } from "./Student";
import { PlanGate } from "./PlanGate";
import { OPEN_ROADMAP_FOR_JUDGING } from "@/lib/judging";
import { studentText } from "@/i18n/student";
import dynamic from "next/dynamic";
import type { Dictionary } from "@/i18n";
import { planText } from "@/i18n/plan";
import Link from "next/link";
import { useState } from "react";
import { calculator } from "@/i18n/calculator";
import { assess, evaluateScores, formatSource, readScore, rulesSource } from "@/lib/unt";
import { CompareButton, Comparison, nameOf, useCatalogue, Value, type Catalogue } from "./ProgrammeTools";

const ProgrammePlan = dynamic(() => import("./ProgrammePlan"), { ssr: false });

const filters = ["all", "grant", "paid", "need", "unknown"] as const;
type Filter = typeof filters[number];
type Gap = ReturnType<typeof assess>;

function matches(gap: Gap, filter: Filter) {
  switch (filter) {
    case "all": return true;
    case "grant": return gap.grant === 0;
    case "paid": return gap.paid === 0;
    case "need": return Object.values(gap).some(n => n !== null && n > 0);
    case "unknown": return gap.grant === null || gap.paid === null;
  }
}

function rank(gap: Gap) {
  // Prioritise a met grant threshold, then paid options, then the closest known minimum.
  if (gap.grant === 0) return -2;
  if (gap.paid === 0) return -1;
  return Math.min(gap.grant ?? Infinity, gap.paid ?? Infinity, gap.threshold ?? Infinity);
}

const inputStyle = "mt-1.5 block min-h-12 w-full min-w-0 rounded-xl border border-line bg-white px-3 text-base font-semibold text-ink aria-invalid:border-exam";

export function UntCalculator(catalogue: Catalogue & { roadmapLabels: Dictionary["roadmap"] }) {
  const state = useCatalogue(catalogue);
  const { data, loading } = useStudent();
  const restored = data.plans.find(p => p.id === state.resume)?.score ??
    data.scores.find(s => String(s.at) === state.resume);
  const initial = restored?.profile === state.profile ? restored : undefined;
  if (state.resume && loading) return <p>{studentText[state.lang].loading}</p>;
  return <ScoreForm key={(state.resume ?? "") + (initial?.profile ?? "")}
    catalogue={catalogue} state={state} initial={initial} />;
}

function ScoreForm({ catalogue, state, initial }: {
  catalogue: Catalogue & { roadmapLabels: Dictionary["roadmap"] };
  state: ReturnType<typeof useCatalogue>; initial?: Score;
}) {
  const { lang, t, plan, profile, visible, options, update } = state;
  const { data, save, busy, loading, account } = useStudent();
  const student = studentText[lang];
  const copy = calculator[lang];
  const [values, setValues] = useState<Record<string, string>>(initial?.values ?? {});
  const [detailed, setDetailed] = useState(initial?.detailed ?? false);
  const [filter, setFilter] = useState<Filter>("all");
  const creative = profile === "creative";
  const active = !!profile && profile !== "separate";
  const scores = evaluateScores(creative, detailed, values);
  const { maximum, gaps, total, subjectGap } = scores;
  const text = planText[lang];
  const pair = catalogue.pairs.find(p => p.id === profile);
  const ready = active && total !== null;
  function snapshot(at = 0): Score {
    const ids = detailed ? gaps.map(s => s.id) : ["total"];
    return { profile, detailed, at, values: Object.fromEntries(ids.map(id => [id, String(Number(values[id]))])) };
  }
  const saved = ready && addScore(data, snapshot()) === data;
  const rows = ready ? visible.map(choice => ({
    choice, gap: assess(choice.p, total, subjectGap),
  })).sort((a, b) => rank(a.gap) - rank(b.gap)) : [];
  const shown = rows.filter(r => matches(r.gap, filter));

  function sectionName(id: typeof gaps[number]["id"]) {
    if (id !== "first" && id !== "second") return copy[id];
    return pair?.subjects[id === "first" ? 0 : 1] ?? (creative ? copy[id] : t.subjects + (id === "first" ? " 1" : " 2"));
  }

  function showPlan(key: string) {
    update("plan", key);
    requestAnimationFrame(() => {
      const results = document.getElementById("calculator-results");
      results?.focus({ preventScroll: true });
      results?.scrollIntoView({ block: "start" });
    });
  }

  function select(next: string) {
    if (creative !== (next === "creative")) setValues({});
    else setValues({ history: values.history ?? "", reading: values.reading ?? "", numeracy: values.numeracy ?? "", total: values.total ?? "" });
    setFilter("all");
    update("profile", next);
  }

  function scoreInput(id: string, label: string, max: number, min?: number, gap?: number) {
    const value = values[id] ?? "";
    const invalid = value !== "" && readScore(value, max) === null;
    return (
      <label key={id} className="flex min-w-0 flex-col text-sm font-semibold">
        <span className="grow">{label}</span>
        <input inputMode="numeric" autoComplete="off" placeholder={`0 – ${max}`} value={value}
          aria-label={label} aria-invalid={invalid} aria-describedby={`help-${id}`} className={inputStyle}
          onChange={event => {
            setValues({ ...values, [id]: event.target.value.trim() });
            setFilter("all");
          }} />
        <span id={`help-${id}`} className={`mt-1 text-xs ${invalid || gap ? "text-exam" : "text-muted"}`}>
          {invalid ? `${copy.invalid} ${max}` : gap ? `${copy.short} · +${gap}` : min ? `${copy.min} · ${min} / ${max}` : ""}
        </span>
      </label>
    );
  }

  return (
    <>
      <section className="rounded-3xl bg-mist p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-bold text-brand-dark">{copy.nav} · 2027/28</p>
          <button className="min-h-10 cursor-pointer text-sm font-semibold text-brand-dark underline" onClick={() => {
            select(""); setValues({}); setDetailed(false);
          }}>{copy.clear}</button>
        </div>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{copy.title}</h1>
        <p className="mt-2 max-w-2xl text-muted">{copy.lead}</p>
        <div className="mt-6 grid items-end gap-4 md:grid-cols-2">
          <label className="min-w-0 text-sm font-bold">
            {t.subjects}
            <select className={inputStyle} value={active ? profile : ""} onChange={event => select(event.target.value)}>
              <option value="">{copy.select}</option>
              {options.filter(o => o.id !== "separate").map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
          </label>
          <div className="flex rounded-xl border border-line bg-white p-1">
            {[false, true].map(mode => (
              <button key={String(mode)} aria-pressed={detailed === mode}
                className="min-h-10 flex-1 cursor-pointer rounded-lg px-2 text-sm font-bold aria-pressed:bg-ink aria-pressed:text-white"
                onClick={() => { setDetailed(mode); setFilter("all"); }}>
                {mode ? copy.detailed : copy.total}
              </button>
            ))}
          </div>
        </div>
        {creative && <p className="mt-4 text-sm">{copy.creativeHelp}</p>}
        <div className="mt-4 flex flex-wrap items-start gap-4">
          <div className={detailed ? "grid w-full grid-cols-2 gap-3 md:flex md:*:flex-1" : "min-w-0 grow basis-56"}>
            {detailed ? gaps.map(s => scoreInput(s.id, sectionName(s.id), s.max, s.min, s.gap)) : scoreInput("total", creative ? copy.creative : copy.total, maximum)}
          </div>
          <div className="grow basis-56 self-center" aria-live="polite">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-semibold">{copy.totalLabel}</span>
              <strong className="text-2xl tabular-nums">{total ?? "—"} / {maximum}</strong>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
              <div className="h-full rounded-full bg-brand" style={{ width: `${100 * (total ?? 0) / maximum}%` }} />
            </div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-5 text-sm font-semibold text-brand-dark underline">
          <a className="py-2" href={formatSource} target="_blank" rel="noreferrer">{copy.format} ↗</a>
          <a className="py-2" href={rulesSource} target="_blank" rel="noreferrer">{copy.rules} ↗</a>
        </div>
        {ready && <button className={primary + " mt-3"} disabled={busy || loading || saved}
          onClick={() => save(addScore(data, snapshot(Date.now())))}>{saved ? "✓ " + student.saved : student.saveScore}</button>}
      </section>

      <div id="calculator-results" tabIndex={-1} className="scroll-mt-5 outline-none">
      {plan && active ? (
        <section key={plan.school.id + plan.p.id} className="mt-6">
          <button className="min-h-11 cursor-pointer font-bold text-brand-dark underline" onClick={() => showPlan("")}>← {text.back}</button>
          <h2 className="mt-2 text-2xl font-bold">{text.title}</h2>
          <Link className="mt-2 mb-4 block font-semibold text-brand-dark hover:underline"
            href={`${plan.school.href}?programme=${plan.p.id}&profile=${profile}#admissions`}>
            {plan.school.name} · {plan.p.code} {nameOf(plan.p, lang)} ↗
          </Link>
          {!ready ? <p className="my-6 text-muted">{copy.prompt}</p> : loading ? null : !account && !OPEN_ROADMAP_FOR_JUDGING ? <PlanGate /> :
            <ProgrammePlan snapshot={snapshot} choice={plan} lang={lang} scores={scores} detailed={detailed}
              t={catalogue.roadmapLabels} sectionName={sectionName} />}
        </section>
      ) : !ready ? <p className="my-8 text-center text-muted">{copy.prompt}</p> : (
        <section className="mt-7">
          <h2 className="text-2xl font-bold">{copy.results}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{copy.warning}</p>
          {(!detailed || subjectGap > 0) && <p className="mt-3 rounded-xl bg-sun-soft p-3 text-sm font-semibold">
            {detailed ? copy.detailWarning : copy.unchecked}
          </p>}
          <div className="my-5 flex flex-wrap gap-2" aria-live="polite">
            {filters.map(key => (
              <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}
                className="min-h-11 cursor-pointer rounded-full bg-mist px-4 text-sm font-semibold aria-pressed:bg-ink aria-pressed:text-white">
                {copy[key]} · {rows.filter(r => matches(r.gap, key)).length}
              </button>
            ))}
          </div>
          {!shown.length && <p className="rounded-xl bg-mist p-5">{copy.noResults}</p>}
          <ul className="space-y-4">
            {shown.map(({ choice, gap }) => {
              const { school, p } = choice;
              const href = `${school.href}?programme=${p.id}&profile=${profile}#admissions`;
              return (
                <li key={school.id + "/" + p.id} className="rounded-2xl border border-line p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link href={href} className="min-w-0 grow basis-64 hover:underline">
                      <p className="text-sm font-semibold text-brand-dark">{school.name} · {school.city}</p>
                      <h3 className="mt-1 text-lg font-bold">{p.code} {nameOf(p, lang)} →</h3>
                    </Link>
                    <CompareButton state={state} choice={choice} />
                  </div>
                  <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                    {(["grant", "paid", "threshold"] as const).map(key => {
                      const diff = gap[key];
                      if (key === "threshold" && diff === null) return null;
                      return (
                        <div key={key} className={`rounded-xl p-3 ${diff === null ? "bg-mist" : diff ? "bg-sun-soft" : "bg-documents-soft"}`}>
                          <dt className="text-sm font-semibold">{t[key]} {diff !== null && <Value choice={choice} field={key} lang={lang} />}</dt>
                          <dd className="mt-1 font-bold">{diff === null ? copy.missing : diff ? `${copy.deficit} · +${diff}` : detailed ? copy.reached : copy.enough}</dd>
                        </div>
                      );
                    })}
                  </dl>
                  {p.threshold && <p className="mt-2 text-sm text-muted">{copy.common}</p>}
                  {p.result && <p className="mt-2 text-sm">{copy.reference} · <Value choice={choice} field="result" lang={lang} />
                    {p.result > total && ` · ${copy.historyGap} +${p.result - total}`}</p>}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-sm text-muted">{t.fee} · <Value choice={choice} field="fee" lang={lang} /></div>
                    <button className="min-h-11 cursor-pointer rounded-xl bg-ink px-4 py-2 font-bold text-white hover:bg-brand-dark"
                      onClick={() => showPlan(school.id + "/" + p.id)}>{text.open} →</button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      </div>
      <p className="mt-8 text-sm text-muted">{copy.scope} <Link className="font-bold text-brand-dark underline" href={`/${lang}/universities`}>{copy.back} →</Link></p>
      <Comparison state={state} />
    </>
  );
}
