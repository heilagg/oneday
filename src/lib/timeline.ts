/**
 * Rules that turn a list of roadmap tasks into a month-by-month plan.
 * Pure functions with no data imports, so they run in the browser instantly.
 */
export const GRADES = [9, 10, 11] as const;
export const GOALS = ["grant", "paid", "abroad"] as const;
export type Grade = (typeof GRADES)[number];
export type Goal = (typeof GOALS)[number];
export type TaskType = "study" | "exam" | "documents";

/** Calendar months of a school year, 1-12. Grade 12 means the autumn after school. */
export type Period = { grade: number; from: number; to: number };

/**
 * What to do when the period is already over:
 * skip - hide the task, now - catch up this month, late - show a warning about the missed deadline.
 */
export type IfMissed = "skip" | "now" | "late";

export type Task = {
  id: string;
  type: TaskType;
  when: Period[];
  ifMissed: IfMissed;
  goals?: Goal[];
  countries?: string[];
};

export type Choice = { grade: Grade; goal: Goal; country?: string };
export type Entry<T> = {
  task: T;
  period: Period;
  status: "planned" | "catch-up" | "late";
  /** The same task already appears earlier in the plan. */
  repeated: boolean;
};
export type Month<T> = { year: number; month: number; grade: number; entries: Entry<T>[] };

/** Months since September of grade 9. The school year starts in September. */
const position = (grade: number, month: number) => (grade - 9) * 12 + ((month + 3) % 12);

/** From June of grade 11 it is too late for slow preparation tasks. */
const FINAL_SUMMER = position(11, 6);

/** Missed deadlines first, then what ends soonest, then tasks to catch up on. */
const urgency = ({ status, period }: Entry<Task>) =>
  status === "late" ? -1 : status === "catch-up" ? Infinity : position(period.grade, period.to);

export function matchesChoice(item: Pick<Task, "goals" | "countries">, { goal, country }: Choice) {
  return (
    (!item.goals || item.goals.includes(goal)) &&
    (!item.countries || (goal === "abroad" && country !== undefined && item.countries.includes(country)))
  );
}

/** Builds the plan from the current month to enrolment. Months without tasks are left out. */
export function buildTimeline<T extends Task>(
  tasks: T[],
  choice: Choice,
  today: { year: number; month: number },
): Month<T>[] {
  const now = position(choice.grade, today.month);
  const byPosition = new Map<number, Entry<T>[]>([[now, []]]);
  const add = (at: number, entry: Entry<T>) => byPosition.set(at, [...(byPosition.get(at) ?? []), entry]);

  for (const task of tasks) {
    if (!matchesChoice(task, choice)) continue;
    const upcoming = task.when.filter((p) => position(p.grade, p.to) >= now);

    upcoming.forEach((period, i) =>
      add(Math.max(now, position(period.grade, period.from)), { task, period, status: "planned", repeated: i > 0 }),
    );
    if (upcoming.length > 0 || task.ifMissed === "skip") continue;
    const status = task.ifMissed === "now" ? "catch-up" : "late";
    if (status === "catch-up" && now >= FINAL_SUMMER) continue;
    add(now, { task, period: task.when[task.when.length - 1], status, repeated: false });
  }

  return [...byPosition.entries()]
    .sort(([a], [b]) => a - b)
    .map(([at, entries]) => {
      const monthIndex = today.month - 1 + (at - now);
      return {
        year: today.year + Math.floor(monthIndex / 12),
        month: (monthIndex % 12) + 1,
        grade: 9 + Math.floor(at / 12),
        // Infinity - Infinity is NaN, so equal urgencies are compared first.
        entries: entries.sort((a, b) => (urgency(a) === urgency(b) ? 0 : urgency(a) - urgency(b))),
      };
    });
}
