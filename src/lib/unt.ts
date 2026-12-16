import type { Programme } from "@/data/admissions";

export const formatSource = "https://new.testcenter.kz/?lang=ru&page_id=15074";
export const rulesSource = "https://adilet.zan.kz/rus/docs/V1800017650";

// Full-time school leavers. Creative routes replace both electives and omit mathematical literacy.
export function examSections(creative: boolean) {
  return [
    { id: "history", min: 5, max: 20 },
    { id: "reading", min: 3, max: 10 },
    ...(creative ? [] : [{ id: "numeracy", min: 3, max: 10 } as const]),
    { id: "first", min: 5, max: 50 },
    { id: "second", min: 5, max: 50 },
  ] as const;
}

export function readScore(value: string, maximum: number) {
  return /^\d+$/.test(value) && Number(value) <= maximum ? Number(value) : null;
}

export function evaluateScores(creative: boolean, detailed: boolean, values: Record<string, string>) {
  const sections = examSections(creative);
  const maximum = sections.reduce((sum, s) => sum + s.max, 0);
  const gaps = sections.map(s => {
    const points = readScore(values[s.id] ?? "", s.max);
    return { ...s, points, gap: points == null ? 0 : Math.max(0, s.min - points) };
  });
  const total = detailed
    ? gaps.every(s => s.points !== null) ? gaps.reduce((sum, s) => sum + (s.points ?? 0), 0) : null
    : readScore(values.total ?? "", maximum);
  const subjectGap = detailed ? gaps.reduce((sum, s) => sum + s.gap, 0) : 0;
  return { maximum, gaps, total, subjectGap };
}

// Gains in a weak subject also raise the total. Adding both deficits would double-count them.
export function assess(p: Pick<Programme, "grant" | "paid" | "threshold">, total: number, subjectGap: number) {
  const gap = (minimum?: number) => minimum == null ? null : Math.max(0, minimum - total, subjectGap);
  return { grant: gap(p.grant), paid: gap(p.paid), threshold: gap(p.threshold) };
}

// One possible practice plan. Cover compulsory minima first, then raise the lowest
// relative scores. Each point contributes to both the section and the overall goal.
export function practiceTargets(scores: ReturnType<typeof evaluateScores>, deficit: number | null) {
  const sections = scores.gaps.flatMap(s => s.points === null ? [] : [{
    ...s, points: s.points, target: s.points + s.gap,
  }]);
  if (scores.total === null || sections.length !== scores.gaps.length) return [];
  for (let left = (deficit ?? 0) - scores.subjectGap; left > 0; left--) {
    const weakest = sections.filter(s => s.target < s.max)
      .sort((a, b) => a.target / a.max - b.target / b.max)[0];
    if (!weakest) break;
    weakest.target++;
  }
  return sections.filter(s => s.target > s.points).sort((a, b) => b.gap - a.gap);
}
