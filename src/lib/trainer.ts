import { z } from "zod";
import type { Localized } from "@/i18n";
import { contextQuestions, historyContexts, historyQuestions, historyTopics, type Context, type Item } from "../data/history.ts";
import { passages, readingQuestions, readingTopics } from "../data/reading.ts";
import { buildNumeracy, generators, numeracyTopics, rng, type Figure } from "./numeracy.ts";

/** Compulsory UNT subjects in the 2026 format: questions, points, minimum and minutes (2 per question). */
export const SUBJECTS = {
  numeracy: { questions: 10, min: 3, minutes: 20 },
  reading: { questions: 10, min: 3, minutes: 20 },
  history: { questions: 20, min: 5, minutes: 40 },
} as const;
export type Subject = keyof typeof SUBJECTS;
export const subjectIds = Object.keys(SUBJECTS) as Subject[];

export const topics: Record<Subject, Record<string, Localized>> = {
  numeracy: numeracyTopics, reading: readingTopics, history: historyTopics,
};

export type Question = {
  key: string; subject: Subject; topic: string; level: "A" | "B" | "C";
  prompt: Localized; options: Localized[]; why: Localized; context?: Context; figure?: Figure;
};

const allHistory = [...historyQuestions, ...contextQuestions];
const fromItem = (subject: Subject, prefix: string, item: Item, contexts: Context[]): Question => ({
  key: prefix + item.id, subject, topic: item.topic, level: item.level, prompt: item.prompt, options: item.options, why: item.why,
  context: item.context ? contexts.find((c) => c.id === item.context) : undefined,
});

/**
 * Keys: "h:<id>" history, "r:<id>" reading, "n:<generator>:<seed>" mathematical literacy.
 * Options come back in the stored order: the correct one is always index 0. Screens shuffle with `order`.
 */
export function getQuestion(key: string): Question | null {
  const [kind, id, seed] = key.split(":");
  if (kind === "h" && seed === undefined) {
    const item = allHistory.find((x) => x.id === id);
    return item ? fromItem("history", "h:", item, historyContexts) : null;
  }
  if (kind === "r" && seed === undefined) {
    const item = readingQuestions.find((x) => x.id === id);
    return item ? fromItem("reading", "r:", item, passages) : null;
  }
  if (kind === "n" && /^\d{1,9}$/.test(seed ?? "")) {
    const built = buildNumeracy(id, Number(seed));
    return built ? { key, subject: "numeracy", ...built } : null;
  }
  return null;
}

/** A stable shuffled order of the four options for one question. */
export function order(key: string) {
  let h = 2166136261;
  for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const r = rng(h);
  const list = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
}

const seedOf = (r: () => number) => 1 + Math.floor(r() * 999_999_999);
function shuffle<T>(list: T[], r: () => number) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

/** Practice keys for a subject, optionally for one topic. */
export function practiceKeys(subject: Subject, topic: string | null, seed: number): string[] {
  const r = rng(seed);
  if (subject === "numeracy") {
    const list = generators.filter((g) => !topic || g.topic === topic);
    return Array.from({ length: 30 }, () => `n:${list[Math.floor(r() * list.length)].id}:${seedOf(r)}`);
  }
  if (subject === "reading") {
    // Keep questions on one text together, in the order of the text.
    const texts = shuffle(passages, r).map((p) => readingQuestions.filter((x) => x.context === p.id && (!topic || x.topic === topic)));
    return texts.flat().map((x) => "r:" + x.id);
  }
  const single = shuffle(historyQuestions.filter((x) => !topic || x.topic === topic), r).map((x) => "h:" + x.id);
  if (topic && topic !== "context") return single;
  const contexts = shuffle(historyContexts, r).flatMap((c) => contextQuestions.filter((x) => x.context === c.id).map((x) => "h:" + x.id));
  return topic === "context" ? contexts : [...single, ...contexts];
}

/** A test in the real format: the same number of questions and the same structure as the UNT. */
export function mockKeys(subject: Subject, seed: number): string[] {
  const r = rng(seed);
  if (subject === "numeracy") {
    return Object.keys(numeracyTopics).map((t) => {
      const list = generators.filter((g) => g.topic === t);
      return `n:${list[Math.floor(r() * list.length)].id}:${seedOf(r)}`;
    });
  }
  if (subject === "reading") {
    const set = 1 + Math.floor(r() * 2);
    return passages.filter((p) => p.set === set).sort((a, b) => a.size - b.size)
      .flatMap((p) => readingQuestions.filter((x) => x.context === p.id).map((x) => "r:" + x.id));
  }
  // 10 single questions spread over the periods, then 2 contexts of 5 questions.
  const periods = ["ancient", "medieval", "modern", "early20", "late20", "culture"];
  const byPeriod = periods.map((p) => shuffle(historyQuestions.filter((x) => x.topic === p), r));
  const single: string[] = [];
  for (let i = 0; single.length < 10; i++) {
    const next = byPeriod[i % periods.length].shift();
    if (next) single.push("h:" + next.id);
  }
  const contexts = shuffle(historyContexts, r).slice(0, 2)
    .flatMap((c) => contextQuestions.filter((x) => x.context === c.id).map((x) => "h:" + x.id));
  return [...single, ...contexts];
}

export const newSeed = () => seedOf(Math.random);

// ---- Progress kept in the browser ----

const key = z.string().max(40).refine((k) => getQuestion(k) !== null);
const DAY = 86_400_000;
/** Spaced repetition: a mistake comes back today, then after 1 and 3 days; three correct answers remove it. */
export const INTERVALS = [0, DAY, 3 * DAY];

export const progressSchema = z.object({
  topics: z.record(z.string().max(30), z.object({ right: z.number().int().min(0), total: z.number().int().min(0) })),
  mistakes: z.record(z.string().max(40), z.object({ box: z.number().int().min(0).max(2), due: z.number() })),
  mocks: z.array(z.object({ subject: z.enum(subjectIds), score: z.number().int().min(0), max: z.number().int().min(1), at: z.number() })).max(30),
}).transform((p) => ({
  ...p,
  // Drop anything that no longer exists, for example after questions change.
  mistakes: Object.fromEntries(Object.entries(p.mistakes).filter(([k]) => key.safeParse(k).success)),
  topics: Object.fromEntries(Object.entries(p.topics).filter(([k]) => {
    const [s, t] = k.split("/");
    return Object.hasOwn(topics, s) && Object.hasOwn(topics[s as Subject], t);
  })),
}));
export type Progress = z.output<typeof progressSchema>;
export const emptyProgress = (): Progress => ({ topics: {}, mistakes: {}, mocks: [] });

/** Records one answer. `review` means the question came from the list of mistakes. */
export function record(p: Progress, q: Question, ok: boolean, now: number): Progress {
  const id = q.subject + "/" + q.topic;
  const t = p.topics[id] ?? { right: 0, total: 0 };
  const mistakes = { ...p.mistakes };
  const old = mistakes[q.key];
  if (!ok) mistakes[q.key] = { box: 0, due: now };
  else if (old) {
    if (old.box >= 2) delete mistakes[q.key];
    else mistakes[q.key] = { box: old.box + 1, due: now + INTERVALS[old.box + 1] };
  }
  return { ...p, mistakes, topics: { ...p.topics, [id]: { right: t.right + Number(ok), total: t.total + 1 } } };
}

export const dueMistakes = (p: Progress, now: number) =>
  Object.entries(p.mistakes).filter(([, m]) => m.due <= now).sort((a, b) => a[1].due - b[1].due).map(([k]) => k);

/** Topics with at least 3 answers and under 70% correct, weakest first. */
export function weakTopics(p: Progress) {
  return Object.entries(p.topics)
    .filter(([, t]) => t.total >= 3 && t.right / t.total < 0.7)
    .sort((a, b) => a[1].right / a[1].total - b[1].right / b[1].total)
    .map(([id, t]) => ({ subject: id.split("/")[0] as Subject, topic: id.split("/")[1], ...t }));
}
