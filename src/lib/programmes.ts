import { admissions, profiles } from "@/data/admissions";
import type { Lang } from "@/i18n";
import { deadlinesOf, subjects, universities } from "./data";

// Project application dates into the active language, preserving programme restrictions.
export function getSchools(lang: Lang) {
  checkProgrammes();
  return universities.map(u => ({
    id: u.id,
    href: `/${lang}/universities/${u.id}`,
    name: u.name[lang],
    city: u.city[lang],
    abroad: u.country !== "KZ",
    deadlines: deadlinesOf(u).map(d => ({
      ids: d.programmeIds, title: d.label[lang], date: d.date?.[lang],
      source: d.source, annual: d.certainty === "annual",
    })),
  }));
}

export function getPairs(lang: Lang) {
  return Object.entries(profiles).map(([id, ids]) => ({
    id,
    subjects: ids.map(key => subjects[key][lang]),
    name: ids.map(key => subjects[key][lang]).join(" + "),
  }));
}

export type School = ReturnType<typeof getSchools>[number];
export type Pair = ReturnType<typeof getPairs>[number];

function checkProgrammes() {
  for (const school of universities) {
    const programmes = admissions[school.id]?.programmes;
    const scoped = [...(school.deadlines ?? []), ...admissions[school.id].notes];
    for (const event of scoped) {
      if (event.programmeIds?.some(id => !programmes.some(p => p.id === id))) {
        throw new Error(`Unknown programme in dates or notes at ${school.id}`);
      }
    }
    if (!programmes?.length || new Set(programmes.map(p => p.id)).size !== programmes.length) {
      throw new Error(`Missing programmes or duplicate IDs at ${school.id}`);
    }
  }
}
