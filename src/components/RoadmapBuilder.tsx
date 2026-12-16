"use client";

import { useSearchParams } from "next/navigation";
import type { Dictionary, Lang } from "@/i18n";
import { careers, getCareer } from "@/lib/data";
import { getRoadmap } from "@/lib/roadmap";
import { Roadmap } from "./Roadmap";

type Props = { lang: Lang; t: Dictionary["roadmap"]; countryNames: Record<string, string> };

export function RoadmapBuilder({ lang, t, countryNames }: Props) {
  const params = useSearchParams();
  const selected = getCareer(params.get("career") ?? "");

  function select(id: string) {
    const query = new URLSearchParams(params);
    query.set("career", id);
    query.delete("country");
    window.history.replaceState(null, "", "?" + query);
    if (window.matchMedia("(max-width: 639px)").matches) {
      requestAnimationFrame(() => document.getElementById("roadmap-options")?.scrollIntoView());
    }
  }

  return (
    <>
      <fieldset className="mb-6">
        <legend className="text-lg font-bold">{t.career}</legend>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {careers.map(career => (
            <button type="button" key={career.id} aria-pressed={selected?.id === career.id}
              onClick={() => { if (selected !== career) select(career.id); }}
              className="flex min-h-20 cursor-pointer flex-col items-start gap-1 rounded-2xl border border-line p-3 text-left text-sm font-semibold hover:border-brand aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white">
              <span aria-hidden className="text-2xl">{career.icon}</span>
              {career.title[lang]}
            </button>
          ))}
        </div>
      </fieldset>
      <div id="roadmap-options" className="scroll-mt-4">
        {selected && (
          <Roadmap key={selected.id} careerId={selected.id} t={t}
            countryNames={countryNames} {...getRoadmap(selected, lang)} />
        )}
      </div>
    </>
  );
}
