import { z } from "zod";

const id = z.string().regex(/^[a-zA-Z0-9_-]{1,100}$/);
const key = z.string().regex(/^[a-zA-Z0-9_./:-]{1,240}$/);
const score = z.object({
  profile: id, detailed: z.boolean(), at: z.number().int().positive().max(8640000000000000),
  values: z.record(id, z.string().regex(/^\d{1,3}$/)),
});
const plan = z.object({
  id: key, career: id.optional(), school: id.optional(), programme: id.optional(),
  grade: z.union([z.literal(9), z.literal(10), z.literal(11)]),
  goal: z.enum(["paid", "grant", "abroad"]), country: id.optional(),
  steps: z.array(key).max(200), done: z.array(key).max(200),
  score: score.optional(), year: z.number().int().min(2020).max(2200),
});
export const studentSchema = z.object({
  schools: z.array(id).max(100), programmes: z.array(key).max(300),
  scores: z.array(score).max(100), plans: z.array(plan).max(60),
});
export type Student = z.infer<typeof studentSchema>;
export type Score = Student["scores"][number];
export type SavedPlan = Student["plans"][number];
export const emptyStudent: Student = { schools: [], programmes: [], scores: [], plans: [] };
export function toggle(list: string[], item: string) {
  return list.includes(item) ? list.filter(x => x !== item) : [...list, item];
}
export function progress(plan: SavedPlan) {
  const done = plan.steps.filter(s => plan.done.includes(s)).length;
  return { done, total: plan.steps.length, percent: Math.round(100 * done / (plan.steps.length || 1)) };
}
export function addScore(data: Student, score: Score) {
  const previous = data.scores.find(s => s.profile === score.profile);
  if (previous && previous.detailed === score.detailed && Object.keys(score.values).every(k => score.values[k] === previous.values[k])) return data;
  return { ...data, scores: [score, ...data.scores].slice(0, 100) };
}
export function savePlan(data: Student, plan: SavedPlan) {
  const record = plan.score && !plan.score.at ? { ...plan, score: { ...plan.score, at: Date.now() } } : plan;
  const next = { ...data, plans: [record, ...data.plans.filter(p => p.id !== plan.id)] };
  return record.score && record !== plan ? addScore(next, record.score) : next;
}
