"use client";

import { Favorite } from "./Student";

import { createContext, useContext, type ReactNode } from "react";
import { admissions, reviewedOn } from "@/data/admissions";
import {
  CompareButton, Comparison, Filters, Reference, Value, metrics, nameOf,
  useCatalogue, type Catalogue,
} from "./ProgrammeTools";

const SelectedProgramme = createContext("");

export function ForProgrammes({ ids, children }: { ids?: string[]; children: ReactNode }) {
  const current = useContext(SelectedProgramme);
  return current && ids && !ids.includes(current) ? null : children;
}

export function Admissions({ id, children, ...catalogue }: Catalogue & { id: string; children: ReactNode }) {
  const state = useCatalogue(catalogue, id);
  const { t, lang, subjects, visible } = state;
  const data = admissions[id];
  const notes = data.notes.filter(note =>
    !note.programmeIds || visible.some(({ p }) => note.programmeIds?.includes(p.id))
  );
  const fields = metrics.filter(key => data.programmes.some(p => p[key] !== undefined));

  return (
    <SelectedProgramme.Provider value={state.programme}>
      <section className="mt-8 scroll-mt-4" id="admissions">
        <p className="text-sm font-semibold text-brand-dark">2027/28 · {t.check} {(admissions[id].reviewed ?? reviewedOn).split("-").reverse().join(".")}</p>
        <h2 className="mt-1 text-2xl font-bold">{t.heading}</h2>
        <p className="mt-2 mb-4 max-w-3xl text-muted">{t.intro}</p>
        <Favorite id={id} label={catalogue.schools.find(s => s.id === id)!.name} />
        <Filters state={state} detail />
        {notes.length > 0 && (
          <ul className="mb-4 space-y-2 rounded-2xl bg-mist p-4">
            {notes.map(note => (
              <li key={note.source}>{note.text[lang]} <Reference item={note} lang={lang} /></li>
            ))}
          </ul>
        )}
        <p className="text-sm text-muted">{fields.length ? t.scores : t.other} {t.legend}</p>
        <ul className="mt-4 divide-y divide-line rounded-2xl border border-line">
          {visible.map(choice => {
            const { p } = choice;
            return (
              <li key={p.id} className="p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 grow basis-56">
                    <h3 className="font-bold">{p.code && <span className="text-brand-dark">{p.code} </span>}{nameOf(p, lang)}</h3>
                    <p className="mt-1 text-sm text-muted">{subjects(p)}</p>
                  </div>
                  <CompareButton choice={choice} state={state} />
                </div>
                <dl className="mt-3 flex flex-wrap gap-x-7 gap-y-2">
                  {(["fee", ...fields] as const).map(key => (
                    <div key={key}>
                      <dt className="text-sm text-muted">{t[key]}</dt>
                      <dd className="font-semibold"><Value choice={choice} field={key} lang={lang} /></dd>
                    </div>
                  ))}
                </dl>
              </li>
            );
          })}
        </ul>
      </section>
      {children}
      <Comparison state={state} detail />
    </SelectedProgramme.Provider>
  );
}
