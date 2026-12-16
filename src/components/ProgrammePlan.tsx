"use client";

import { admissions, profiles, type Programme } from "@/data/admissions";
import type { Dictionary, Lang } from "@/i18n";
import { calculator } from "@/i18n/calculator";
import { planText } from "@/i18n/plan";
import { labels } from "@/i18n/programmes";
import { getMaterials } from "@/lib/roadmap";
import { assess, practiceTargets, type evaluateScores } from "@/lib/unt";
import { Roadmap } from "./Roadmap";
import { Reference, Value, type Choice } from "./ProgrammeTools";

// Only use occupation-specific tasks where the programme identifies the field.
function track(p: Programme) {
  if (p.code === "B073") return "architect";
  if (p.code === "B042") return "journalist";
  if (p.code === "B009") return "teacher";
  if (p.profile === "health" && !["clinical-psychology", "pharmaceutical-manufacturing"].includes(p.id)) {
    return p.code === "B084" || p.id === "nursing" ? "nurse" : "doctor";
  }
  return "";
}

type Props = {
  snapshot: () => import("@/lib/student").Score;
  choice: Choice;
  lang: Lang;
  t: Dictionary["roadmap"];
  scores: ReturnType<typeof evaluateScores>;
  detailed: boolean;
  sectionName: (id: ReturnType<typeof evaluateScores>["gaps"][number]["id"]) => string;
};

export default function ProgrammePlan({ snapshot, choice, lang, t, scores, detailed, sectionName }: Props) {
  const { school, p } = choice;
  const { total, subjectGap } = scores;
  if (total === null) return null;
  const c = calculator[lang];
  const text = planText[lang];
  const l = labels[lang];
  const materials = getMaterials({
    id: track(p), universityIds: [school.id], entSubjects: [...profiles[p.profile]],
  }, lang);
  const gap = assess(p, total, subjectGap);
  const notes = admissions[school.id].notes.filter(n => !n.programmeIds || n.programmeIds.includes(p.id));

  return (
    <Roadmap targetProgramme={{ school: school.id, programme: p.id, snapshot }} {...materials} t={t} universities={[]} countryNames={{}}
      careerId={`programme-${school.id}-${p.id}`}
      programmeIntro={({ grade, goal }, today) => {
        if (goal === "abroad") return null;
        const year = today.getFullYear() + Number(today.getMonth() >= 8) + 11 - grade;
        const diff = gap[goal];
        const targets = detailed ? practiceTargets(scores, diff) : [];
        return (
          <section className="mt-5 space-y-4">
            <div className="rounded-2xl border border-line p-5">
              <p className="text-sm font-bold text-brand-dark">{text.year} · {year}</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3" aria-live="polite">
                <div>{c.totalLabel}<p className="text-xl font-bold">{total} / {scores.maximum}</p></div>
                <div>{l[goal]}<div className="text-xl font-bold">{diff === null ? c.missing : <Value choice={choice} field={goal} lang={lang} />}</div></div>
                <p className={`self-center rounded-xl p-3 font-bold ${diff === 0 ? "bg-documents-soft" : "bg-sun-soft"}`}>
                  {diff === null ? c.unknown : diff ? `${c.deficit} · +${diff}` : detailed ? c.reached : c.enough}
                </p>
              </div>
              {p.threshold && <p className="mt-3">{l.threshold} · <Value choice={choice} field="threshold" lang={lang} /> {c.common}</p>}
              {goal === "paid" && <div className="mt-3">{l.fee} · <Value choice={choice} field="fee" lang={lang} /></div>}
              {goal === "grant" && p.result && <p className="mt-3">{c.reference} · <Value choice={choice} field="result" lang={lang} />
                {p.result > total && ` · ${c.historyGap} +${p.result - total}`}</p>}
              <p className="mt-3 text-sm text-muted">{text.guide}</p>
              {notes.map(n => <p className="mt-2 text-sm" key={n.source}>{n.text[lang]} <Reference item={n} lang={lang} /></p>)}
            </div>
            <div className="rounded-2xl bg-mist p-5">
              <h3 className="text-xl font-bold">{text.start}</h3>
              {diff !== null && diff > 0 && (
                <p className="mt-3 font-bold text-brand-dark">{text.target} · {total + diff} / {scores.maximum}</p>
              )}
              {targets.length > 0 && <>
                <p className="mt-3 font-semibold">{text.targets}</p>
                <ul className="mt-2 space-y-2">
                  {targets.map(s => <li key={s.id} className="flex flex-wrap justify-between gap-2 rounded-xl bg-white p-3">
                    <span>{sectionName(s.id)} {s.gap > 0 && <strong className="text-exam">· {c.min} {s.min}</strong>}</span>
                    <strong>{s.points} → {s.target} / {s.max} (+{s.target - s.points})</strong>
                  </li>)}
                </ul>
              </>}
              <ol className="mt-3 list-decimal space-y-2 pl-5 marker:font-bold">
                {diff === null && <li>{text.check}</li>}
                {!detailed && <li>{c.unchecked}</li>}
                <li>{text[grade]}</li>
                <li>{p.profile === "creative" ? text.creative : diff === 0 ? text.keep : text.practice}</li>
                <li>{text.repeat}</li>
              </ol>
            </div>
          </section>
        );
      }}
    />
  );
}
