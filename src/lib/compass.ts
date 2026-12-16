import { z } from "zod";
import {
  achievements, activities, AREAS, conditions, experiences, helpRequests, marks, profiles, SKILLS, subjects, tasks,
  TYPES, valuePairs, VALUES, type Area, type CareerProfile, type Skill, type TypeId, type Value,
} from "../data/compass.ts";

const ids = (list: { id: string }[]) => list.map((x) => x.id) as [string, ...string[]];
const keys = <T extends object>(o: T) => Object.keys(o) as [string, ...string[]];

/** Answers kept in the browser. Validated again whenever they are read back. */
export const answersSchema = z.object({
  interests: z.partialRecord(z.enum(ids(activities)), z.number().int().min(0).max(3)),
  experiences: z.array(z.enum(ids(experiences))).max(experiences.length),
  marks: z.partialRecord(z.enum(ids(subjects)), z.enum(ids(marks))),
  achievements: z.array(z.enum(ids(achievements))).max(achievements.length),
  help: z.array(z.enum(ids(helpRequests))).max(3),
  tasks: z.partialRecord(z.enum(ids(tasks)), z.number().int().min(0).max(3)),
  values: z.array(z.union([z.literal(0), z.literal(1), z.null()])).length(valuePairs.length),
  conditions: z.object({
    study: z.enum(keys(conditions.study.options)).optional(),
    shifts: z.enum(keys(conditions.shifts.options)).optional(),
    people: z.enum(keys(conditions.people.options)).optional(),
    place: z.enum(keys(conditions.place.options)).optional(),
    subjects: z.enum(keys(conditions.subjects.options)).optional(),
  }),
});
export type Answers = z.infer<typeof answersSchema>;

export const emptyAnswers = (): Answers => ({
  interests: {}, experiences: [], marks: {}, achievements: [], help: [], tasks: {},
  values: valuePairs.map(() => null), conditions: {},
});

export const WEIGHTS = { interest: 0.35, evidence: 0.25, skills: 0.15, values: 0.15, conditions: 0.1 } as const;

export type Reason =
  | { kind: "types"; types: TypeId[] }
  | { kind: "areas"; areas: Area[] }
  | { kind: "skills"; skills: Skill[] }
  | { kind: "values"; values: Value[] }
  | { kind: "subjects" };
export type Concern =
  | { kind: "study" | "shifts" | "people" | "place" | "subjects" | "quiet" }
  | { kind: "evidence"; areas: Area[] }
  | { kind: "values"; values: Value[] };
export type Match = "strong" | "try" | "able" | "explore";

export type CareerResult = {
  id: string; total: number; match: Match;
  parts: Record<keyof typeof WEIGHTS, number>;
  reasons: Reason[]; concerns: Concern[];
};

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const round = (x: number) => Math.round(x * 100) / 100;
function weighted<K extends string>(weights: Partial<Record<K, number>>, scores: Record<K, number>) {
  let sum = 0, total = 0;
  for (const [k, w] of Object.entries(weights) as [K, number][]) { sum += w * scores[k]; total += w; }
  return total ? sum / total : 0;
}

/** Interest per RIASEC type: 75% stated interest in activities, 25% things actually done. */
export function typeScores(a: Answers): Record<TypeId, number> {
  return Object.fromEntries(TYPES.map((t) => {
    const items = activities.filter((x) => x.type === t);
    const stated = items.reduce((s, x) => s + (a.interests[x.id] ?? 0), 0) / (items.length * 3);
    const done = experiences.filter((x) => x.type === t && a.experiences.includes(x.id)).length;
    return [t, round(0.75 * stated + 0.25 * Math.min(done, 2) / 2)];
  })) as Record<TypeId, number>;
}

/** Evidence of success per area: marks 60%, a real achievement 25%, classmates asking for help 15%. */
export function areaScores(a: Answers): Record<Area, number> {
  return Object.fromEntries(AREAS.map((area) => {
    const values = subjects.filter((s) => s.area === area)
      .map((s) => marks.find((m) => m.id === a.marks[s.id])?.value)
      .filter((v): v is number => typeof v === "number");
    // Without marks for the area we neither reward nor punish: 0.4 is the middle of the scale.
    const mark = values.length ? values.reduce((s, v) => s + v, 0) / values.length : 0.4;
    const achieved = achievements.some((x) => x.areas.includes(area) && a.achievements.includes(x.id));
    const done = experiences.some((x) => x.area === area && a.experiences.includes(x.id));
    const asked = helpRequests.some((x) => x.area === area && a.help.includes(x.id));
    return [area, round(0.6 * mark + 0.25 * (achieved ? 1 : done ? 0.5 : 0) + 0.15 * (asked ? 1 : 0))];
  })) as Record<Area, number>;
}

/** Share of correct answers per skill. The first option in the data is the correct one. */
export function skillScores(a: Answers): Record<Skill, number> {
  return Object.fromEntries(SKILLS.map((skill) => {
    const list = tasks.filter((t) => t.skill === skill);
    return [skill, round(list.filter((t) => a.tasks[t.id] === 0).length / list.length)];
  })) as Record<Skill, number>;
}

/** How often each value won in its pairs, from 0 to 1. */
export function valueScores(a: Answers): Record<Value, number> {
  const wins = Object.fromEntries(VALUES.map((v) => [v, 0])) as Record<Value, number>;
  const seen = { ...wins };
  valuePairs.forEach((pair, i) => {
    const pick = a.values[i];
    if (pick === null || pick === undefined) return;
    seen[pair[0]]++; seen[pair[1]]++;
    wins[pair[pick]]++;
  });
  return Object.fromEntries(VALUES.map((v) => [v, seen[v] ? round(wins[v] / seen[v]) : 0.5])) as Record<Value, number>;
}

function conditionFit(p: CareerProfile, c: Answers["conditions"], concerns: Concern[], reasons: Reason[]) {
  let fit = 1;
  const add = (penalty: number, kind: Exclude<Concern["kind"], "evidence" | "values">) => { fit -= penalty; concerns.push({ kind }); };
  if (p.study === "long" && c.study === "short") add(0.5, "study");
  else if (p.study === "long" && c.study === "medium") add(0.2, "study");
  else if (p.study === "medium" && c.study === "short") add(0.25, "study");
  if (p.shifts && c.shifts === "no") add(0.5, "shifts");
  else if (p.shifts && c.shifts === "unsure") add(0.15, "shifts");
  if (p.people === "yes" && c.people === "quiet") add(0.4, "people");
  if (p.people === "quiet" && c.people === "yes") add(0.15, "quiet");
  if (c.place && c.place !== "any" && c.place !== p.place) add(0.15, "place");
  if (c.subjects && c.subjects !== "unknown") {
    if (c.subjects === p.subjects) reasons.push({ kind: "subjects" });
    else add(0.4, "subjects");
  }
  return clamp(fit);
}

const top = <K extends string>(scores: Record<K, number>, list: K[], min: number) =>
  list.filter((k) => scores[k] >= min).sort((x, y) => scores[y] - scores[x]);

export function scoreCareers(a: Answers) {
  const typesScore = typeScores(a), areas = areaScores(a), skills = skillScores(a), vals = valueScores(a);
  const careers: CareerResult[] = Object.entries(profiles).map(([id, p]) => {
    const reasons: Reason[] = [], concerns: Concern[] = [];
    const parts = {
      interest: round(weighted(p.types, typesScore)),
      evidence: round(weighted(p.areas, areas)),
      skills: round(p.skills.reduce((s, k) => s + skills[k], 0) / p.skills.length),
      values: round(p.values.reduce((s, v) => s + vals[v], 0) / p.values.length),
      conditions: 0,
    };
    parts.conditions = round(conditionFit(p, a.conditions, concerns, reasons));
    const strongTypes = top(typesScore, Object.keys(p.types) as TypeId[], 0.6);
    if (strongTypes.length) reasons.unshift({ kind: "types", types: strongTypes });
    const strongAreas = top(areas, Object.keys(p.areas) as Area[], 0.6);
    if (strongAreas.length) reasons.push({ kind: "areas", areas: strongAreas });
    const weakAreas = (Object.keys(p.areas) as Area[]).filter((k) => (p.areas[k] ?? 0) >= 2 && areas[k] < 0.4);
    if (weakAreas.length) concerns.unshift({ kind: "evidence", areas: weakAreas });
    const solved = p.skills.filter((k) => skills[k] === 1);
    if (solved.length) reasons.push({ kind: "skills", skills: solved });
    const liked = p.values.filter((v) => vals[v] >= 0.67);
    if (liked.length) reasons.push({ kind: "values", values: liked });
    const disliked = p.values.filter((v) => vals[v] <= 0.34);
    if (disliked.length >= 2) concerns.push({ kind: "values", values: disliked });

    const total = Math.round(100 * (Object.keys(WEIGHTS) as (keyof typeof WEIGHTS)[])
      .reduce((s, k) => s + WEIGHTS[k] * parts[k], 0));
    const match: Match = parts.interest >= 0.6
      ? (parts.evidence >= 0.55 ? "strong" : "try")
      : (parts.evidence >= 0.55 ? "able" : "explore");
    return { id, total, match, parts, reasons, concerns };
  }).sort((x, y) => y.total - x.total);

  const code = [...TYPES].sort((x, y) => typesScore[y] - typesScore[x]).slice(0, 3);
  const flat = Math.max(...Object.values(typesScore)) - Math.min(...Object.values(typesScore)) < 0.2;
  return { types: typesScore, code, flat, areas, skills, values: vals, careers };
}

/** Which parts still have unanswered questions. The result needs at least part 1 and part 5 complete. */
export function completion(a: Answers) {
  return {
    interests: activities.every((x) => a.interests[x.id] !== undefined),
    tasks: tasks.every((t) => a.tasks[t.id] !== undefined),
    values: a.values.every((v) => v !== null),
    conditions: (Object.keys(conditions) as (keyof typeof conditions)[]).every((k) => a.conditions[k] !== undefined),
  };
}
