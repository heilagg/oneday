"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { admissions } from "@/data/admissions";
import type { Dictionary } from "@/i18n";
import { calculator } from "@/i18n/calculator";
import { studentText } from "@/i18n/student";
import { labels } from "@/i18n/programmes";
import { emptyStudent, progress, type Score } from "@/lib/student";
import { evaluateScores } from "@/lib/unt";
import { AuthForm, announceAuth, authRequest, primary, secondary, useStudent } from "./Student";
import { nameOf, type Catalogue } from "./ProgrammeTools";

const panel = "rounded-3xl border border-line p-5 sm:p-6";
const heading = "text-xl font-bold";
const link = "font-bold text-brand-dark hover:underline";

export function Account({ schools, lang, careers, pairs, roadmap }: Catalogue & {
  careers: { id: string; title: string }[]; roadmap: Dictionary["roadmap"];
}) {
  const { account, loading, data, save, busy, refresh } = useStudent();
  const [failed, setFailed] = useState(false);
  const params = useSearchParams();
  const token = params.get("token");
  const t = studentText[lang];
  const c = calculator[lang];
  const base = "/" + lang;
  const calc = base + "/calculator";
  if (loading) return <p>{t.loading}</p>;
  if (!account || token) return <div className="grid gap-5 md:grid-cols-2">
    <section className="sky-day rounded-3xl p-7 sm:p-10">
      <h1 className="text-3xl font-extrabold">{t.title}</h1>
      <p className="mt-4 text-lg">{t.welcome}</p>
    </section>
    <section className={panel}>
      <AuthForm token={token ?? undefined} message={params.has("error") ? t.error : params.has("verified") ? t.verify : undefined} />
    </section>
  </div>;

  function programme(key: string) {
    const [schoolId, id] = key.split("/");
    const school = schools.find(s => s.id === schoolId);
    const p = school && admissions[school.id].programmes.find(p => p.id === id);
    if (!school || !p) return;
    return { name: school.name + " · " + nameOf(p, lang), href: school.href + "?programme=" + p.id + "#admissions" };
  }
  function result(score: Score) {
    return evaluateScores(score.profile === "creative", score.detailed, score.values);
  }
  function remove(action: () => void) {
    return <button className={secondary + " text-exam"} disabled={busy} onClick={() => { if (confirm(t.confirm)) action(); }}>{t.remove}</button>;
  }
  const favorites = (["schools","programmes"] as const).map(field =>
    <section key={field} className={panel}>
      <h2 className={heading}>{t[field]} · {data[field].length}</h2>
      <ul className="mt-3 divide-y divide-line">
        {data[field].map(id => {
          const item = field === "schools" ? schools.find(s => s.id === id) : programme(id);
          return <li key={id} className="flex flex-wrap items-center justify-between gap-x-3 py-2">
            {item && <Link className={link} href={item.href}>{item.name} →</Link>}
            {remove(() => save({ ...data, [field]: data[field].filter(k => k !== id) }))}
          </li>;
        })}
      </ul>
      {!data[field].length && <p className="mb-3 text-muted">{t.empty}</p>}
      <Link href={base + "/universities"} className={secondary}>{c.back} →</Link>
    </section>
  );
  const totals = data.plans.map(progress);
  const done = totals.reduce((n,p) => n + p.done, 0);
  const total = totals.reduce((n,p) => n + p.total, 0);
  return <div className="space-y-6">
    <section className="rounded-3xl bg-mist p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-3xl font-extrabold">{t.title}</h1>
        <button className={secondary} disabled={busy} onClick={async () => {
          try {
            if (!(await authRequest("sign-out", {})).ok) throw Error();
            announceAuth(); await refresh(); location.replace(base + "/account");
          } catch { setFailed(true); }
        }}>{t.logout} ↗</button>
      </div>
      {failed && <p role="alert">{t.error}</p>}
      <p className="mt-2 break-all text-muted">{account.name} · {account.email}</p>
      <div className="mt-6 flex flex-wrap justify-between gap-3 font-bold">
        <span>{t.progress} · {done} / {total}</span><span>{Math.round(100 * done / (total || 1))}%</span>
      </div>
      <progress className="mt-2 block h-3 w-full accent-brand" max={total || 1} value={done} />
    </section>
    <section className={panel}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={heading}>{t.plans} · {data.plans.length}</h2>
        <div className="flex flex-wrap items-center gap-4">
          <Link className={link} href={calc}>{c.nav} →</Link>
          <Link className={primary} href={base + "/roadmap"}>{roadmap.title} →</Link>
        </div>
      </div>
      {!data.plans.length && <p className="mt-3 text-muted">{t.start}</p>}
      {data.plans.map(plan => {
        const stats = progress(plan);
        const title = plan.career ? careers.find(x => x.id === plan.career)?.title : programme(plan.school + "/" + plan.programme)?.name;
        const now = new Date();
        const grade = Math.min(11, Math.max(9, 11 + now.getFullYear() + Number(now.getMonth() >= 8) - plan.year));
        const query = new URLSearchParams({ grade: String(grade), goal: plan.goal, resume: plan.id });
        if (plan.country) query.set("country", plan.country);
        if (plan.score) {
          query.set("profile", plan.score.profile);
          query.set("plan", plan.school + "/" + plan.programme);
        }
        const href = (plan.career ? base + "/careers/" + plan.career + "/roadmap" : calc) + "?" + query;
        return <article key={plan.id} className="mt-5 border-t border-line pt-4">
          <h3 className="text-lg font-bold">{title}</h3>
          <p className="my-1 text-sm text-muted">{roadmap.gradeOption.replace("{n}", String(grade))} · {plan.year} · {roadmap.goals[plan.goal]} {plan.country}
            {plan.score && " · " + result(plan.score).total + " / " + result(plan.score).maximum}</p>
          <div className="mt-3 flex items-center gap-4">
            <progress className="h-3 min-w-0 flex-1 accent-documents" max={100} value={stats.percent}/>
            <strong>{stats.done} / {stats.total} · {stats.percent}%</strong>
          </div>
          <div className="flex items-center justify-between">
            <Link href={href} className={link}>{t.resume} →</Link>
            {remove(() => save({ ...data, plans: data.plans.filter(p => p.id !== plan.id) }))}
          </div>
        </article>;
      })}
    </section>
    <section className={panel}>
      <h2 className={heading}>{t.scores}</h2>
      {!data.scores.length && <p className="mt-3 text-muted">{t.empty}</p>}
      <ul className="mt-2 max-h-96 divide-y divide-line overflow-auto">
        {data.scores.map((s,i) => {
          const { total, maximum } = result(s);
          const previous = data.scores.slice(i+1).find(item => item.profile === s.profile);
          const delta = previous ? Number(total) - Number(result(previous).total) : 0;
          const pair = pairs.find(p => p.id === s.profile);
          return <li key={s.at} className="flex flex-wrap items-center justify-between gap-x-4 py-3">
            <Link href={calc + "?profile=" + s.profile + "&resume=" + s.at} className={link}>
              {pair?.name || labels[lang].creative} →
              <span className="block text-sm font-normal text-muted">{new Date(s.at).toLocaleDateString(lang)} · {s.detailed ? c.detailed : c.total}</span>
            </Link>
            <strong className="ml-auto">{total} / {maximum} {delta !== 0 && <span className={delta > 0 ? "text-documents" : "text-exam"}>{delta > 0 ? "+" : ""}{delta}</span>}</strong>
            {remove(() => save({ ...data, scores: data.scores.filter(x => x.at !== s.at) }))}
          </li>;
        })}
      </ul>
    </section>
    <div className="grid gap-5 md:grid-cols-2">{favorites}</div>
    <button className={secondary + " text-exam"} disabled={busy} onClick={() => { if (confirm(t.sure)) save(emptyStudent); }}>{t.clear}</button>
  </div>;
}
