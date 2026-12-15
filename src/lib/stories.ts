import type { Lang } from "@/i18n";
import architect from "@/data/stories/architect.json";
import civilEngineer from "@/data/stories/civil-engineer.json";
import doctor from "@/data/stories/doctor.json";
import economist from "@/data/stories/economist.json";
import journalist from "@/data/stories/journalist.json";
import lawyer from "@/data/stories/lawyer.json";
import nurse from "@/data/stories/nurse.json";
import programmer from "@/data/stories/programmer.json";
import psychologist from "@/data/stories/psychologist.json";
import teacher from "@/data/stories/teacher.json";
import traitsJson from "@/data/traits.json";
import { DAY_TIMES, type CareerStories, type TraitTexts } from "./simulator";
import { getStage } from "./stages";

/** All stories are written in advance. To add a career, add its file here. */
const files: Record<string, unknown> = {
  doctor,
  programmer,
  "civil-engineer": civilEngineer,
  teacher,
  lawyer,
  economist,
  nurse,
  psychologist,
  architect,
  journalist,
};

/** Replaces every { en, ru, kk } object with the text in one language. */
function localize(value: unknown, lang: Lang): unknown {
  if (Array.isArray(value)) return value.map((item) => localize(item, lang));
  if (typeof value !== "object" || value === null) return value;
  if ("en" in value) {
    const text = (value as Partial<Record<Lang, string>>)[lang];
    if (!text) throw new Error(`No ${lang} translation for: ${value.en}`);
    return text;
  }
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, localize(item, lang)]));
}

/** A typo in a picture or trait id must stop the build, not break the game. */
function check(careerId: string, { keyTraits, stories }: CareerStories) {
  const stage = getStage(careerId);
  const assert = (condition: unknown, message: string) => {
    if (!condition) throw new Error(`Stories of "${careerId}": ${message}`);
  };
  const checkTraits = (traits: string[]) => {
    assert(traits.length > 0, "an empty list of traits");
    for (const trait of traits) assert(trait in traitsJson, `unknown trait "${trait}"`);
  };

  checkTraits(keyTraits);
  for (const { id, scenes } of stories) {
    assert(scenes.length === DAY_TIMES.length, `"${id}" must have ${DAY_TIMES.length} scenes`);
    for (const { place, visitor, options } of scenes) {
      assert(stage?.places.some((item) => item.id === place), `unknown place "${place}"`);
      assert(!visitor || stage?.visitors.includes(visitor.id), `unknown visitor "${visitor?.id}"`);
      assert(options.length >= 2 && options.length <= 3, `"${id}" has a scene without 2-3 options`);
      options.forEach(({ traits }) => checkTraits(traits));
    }
  }
}

export const hasStories = (careerId: string) => careerId in files;

export function getStories(careerId: string, lang: Lang): CareerStories | null {
  if (!hasStories(careerId)) return null;
  const stories = localize(files[careerId], lang) as CareerStories;
  check(careerId, stories);
  return stories;
}

export const getTraitTexts = (lang: Lang) => localize(traitsJson, lang) as TraitTexts;
