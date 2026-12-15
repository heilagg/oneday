import { existsSync } from "node:fs";
import { join } from "node:path";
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
import { DAY_TIMES, isTask, type CareerStories, type Condition, type Scene, type Story, type TraitTexts } from "./simulator";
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

/** Short stories have one scene at the start of every part of the day. Only the scenes between them need a time. */
function addTimes({ stories, ...rest }: CareerStories): CareerStories {
  return {
    ...rest,
    stories: stories.map((story) => {
      const starts = DAY_TIMES.values();
      return { ...story, scenes: story.scenes.map((scene) => ({ ...scene, time: scene.time ?? starts.next().value })) };
    }),
  };
}

/**
 * A flag must be set before it is checked. Scenes with a condition come in pairs
 * ("if" and "unless" of the same flag), so the day has the same length for every player.
 */
function checkConditions(id: string, scenes: Scene[], assert: (condition: unknown, message: string) => void) {
  const flags = new Set<string>();
  const checkFlag = ({ if: flag, unless }: Condition) => {
    for (const name of [flag, unless]) assert(!name || flags.has(name), `"${id}" checks the flag "${name}" too early`);
  };
  scenes.forEach((scene, i) => {
    [scene, ...(scene.echoes ?? [])].forEach(checkFlag);
    if (scene.if) assert(scenes[i + 1]?.unless === scene.if, `"${scene.title}" has no pair`);
    if (scene.unless) assert(scenes[i - 1]?.if === scene.unless, `"${scene.title}" has no pair`);
    assert(i === 0 || scenes[i - 1].time <= scene.time, `"${scene.title}" goes back in time`);
    for (const { sets } of scene.options) if (sets) flags.add(sets);
  });
}

/** A typo in a picture or trait id must stop the build, not break the game. */
function check(careerId: string, { keyTraits, stories }: CareerStories) {
  const stage = getStage(careerId);
  const assert = (condition: unknown, message: string) => {
    if (!condition) throw new Error(`Stories of "${careerId}": ${message}`);
  };
  const checkTraits = (traits: string[]) => {
    for (const trait of traits) assert(trait in traitsJson, `unknown trait "${trait}"`);
  };

  checkTraits(keyTraits);
  for (const { id, scenes } of stories) {
    assert(scenes.every(({ time }) => time), `"${id}" has a scene without a time`);
    checkConditions(id, scenes, assert);
    for (const scene of scenes) {
      const { place, visitor, options, card } = scene;
      assert(stage?.places.some((item) => item.id === place), `unknown place "${place}"`);
      assert(!visitor || stage?.visitors.includes(visitor.id), `unknown visitor "${visitor?.id}"`);
      assert(options.length >= 2 && options.length <= 3, `"${id}" has a scene without 2-3 options`);
      assert(options.filter(({ right }) => right).length <= 1, `"${scene.title}" has several right answers`);
      for (const { face } of card?.items ?? []) {
        const [faceCareer, faceId] = face?.split("/") ?? [];
        assert(!face || getStage(faceCareer)?.visitors.includes(faceId), `unknown face "${face}"`);
      }
      const linked = options.flatMap(({ items }) => items ?? []).sort();
      assert(!card || linked.join() === card.items.map((_, i) => i).join(), `"${scene.title}" has a card item without an option`);
      for (const { text, traits, fact, right, reply } of options) {
        assert(Boolean(reply) === Boolean(visitor), `"${text}" needs a reply only when there is a visitor`);
        checkTraits(traits);
        const isWrong = isTask(scene) && !right;
        assert(isWrong || (traits.length > 0 && fact), `"${text}" needs traits and a fact`);
      }
    }
  }
}

/** A story is shown only when all its places and people are drawn. This runs at build time, so new pictures need a new build. */
function isDrawn(careerId: string, { scenes }: Story) {
  const ids = new Set(scenes.flatMap(({ place, visitor }) => (visitor ? [place, visitor.id] : [place])));
  return [...ids].every((id) => existsSync(join(process.cwd(), "public", "stage", careerId, `${id}.webp`)));
}

export const hasStories = (careerId: string) => careerId in files;

export function getStories(careerId: string, lang: Lang): CareerStories | null {
  if (!hasStories(careerId)) return null;
  const stories = addTimes(localize(files[careerId], lang) as CareerStories);
  check(careerId, stories);
  return { ...stories, stories: stories.stories.filter((story) => isDrawn(careerId, story)) };
}

export const getTraitTexts = (lang: Lang) => localize(traitsJson, lang) as TraitTexts;
