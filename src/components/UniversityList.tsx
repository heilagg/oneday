"use client";

import { Favorite } from "./Student";

import Link from "next/link";
import {
  CompareButton, Comparison, Filters, Value, nameOf, useCatalogue, type Catalogue,
} from "./ProgrammeTools";

type Props = Catalogue & {
  descriptions: Record<string, { place: string; about: string }>;
  labels: Record<"all" | "kz" | "abroad", string>;
};

export function UniversityList({ descriptions, labels, ...catalogue }: Props) {
  const state = useCatalogue(catalogue);
  const { t, lang, profile, visible, update, region } = state;
  return (
    <>
      <div className="mb-5 flex flex-wrap gap-2">
        {(["all", "kz", "abroad"] as const).map(value => (
          <button
            key={value}
            onClick={() => update("region", value === "all" ? "" : value)}
            aria-pressed={region === value}
            className="min-h-11 cursor-pointer rounded-full bg-mist px-5 font-semibold aria-pressed:bg-ink aria-pressed:text-white"
          >
            {labels[value]}
          </button>
        ))}
      </div>
      <Filters state={state} />
      <ul className="grid items-start gap-4 md:grid-cols-2">
        {catalogue.schools.map(school => {
          const matches = visible.filter(c => c.school.id === school.id);
          if (!matches.length) return null;
          const href = school.href + (profile ? "?profile=" + profile + "#admissions" : "");
          return (
            <li key={school.id} className="min-w-0 rounded-2xl border border-line p-5 hover:border-brand">
              <Link href={href} className="group block">
                <span className="text-sm font-semibold text-brand-dark">{descriptions[school.id].place}</span>
                <span className="mt-1 block text-lg font-bold group-hover:underline">{school.name} →</span>
                {!profile && <span className="mt-2 block text-muted">{descriptions[school.id].about}</span>}
              </Link>
              <Favorite id={school.id} label={school.name} />
              <details key={profile} open={!!profile} className="mt-3 border-t border-line">
                <summary className="cursor-pointer pt-3 font-semibold text-brand-dark">{t.show} ({matches.length})</summary>
                <ul className="divide-y divide-line">
                  {matches.map(choice => (
                    <li key={choice.p.id} className="py-4 last:pb-0">
                      <Link href={`${school.href}?programme=${choice.p.id}${profile ? "&profile=" + profile : ""}#admissions`} className="font-bold hover:underline">
                        {choice.p.code} {nameOf(choice.p, lang)}
                      </Link>
                      <p className="my-1 text-sm text-muted">{state.subjects(choice.p)}</p>
                      <div className="mb-2 text-sm"><Value choice={choice} field="fee" lang={lang} /></div>
                      <CompareButton state={state} choice={choice} />
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          );
        })}
      </ul>
      <Comparison state={state} />
    </>
  );
}
