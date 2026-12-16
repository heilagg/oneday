/**
 * Rules that turn a list of roadmap tasks into a month-by-month plan.
 * Pure functions with no data imports, so they run in the browser instantly.
 */
export const GRADES = [9, 10, 11] as const;
export const GOALS = ["grant", "paid", "abroad"] as const;
export type Grade = (typeof GRADES)[number];
export type Goal = (typeof GOALS)[number];
export type TaskType = "study" | "exam" | "documents";

/**
 * Calendar months of a school year, 1-12. Grade 12 means the autumn after school.
 * days - the first and the last day. null means "only the last day matters" or "no closing date yet".
 * year - the calendar year the organiser announced the dates for. Days without a year repeat every year by law.
 */
export type Period = {
  grade: number;
  from: number;
  to: number;
  days?: [number | null, number | null];
  year?: number;
};

/**
 * How far the dates of a period can be trusted:
 * confirmed - announced for this very year, annual - set by rules for every year,
 * unknown - nothing is announced yet, so the months are only a guide.
 */
export type Certainty = "confirmed" | "annual" | "unknown";

/**
 * What to do when the period is already over:
 * skip - hide the task, now - catch up this month, late - show that the date is over.
 */
export type IfMissed = "skip" | "now" | "late";

export type Task = {
  id: string;
  type: TaskType;
  when: Period[];
  ifMissed: IfMissed;
  /** The organiser sets the dates, so the plan has to say whether they are known. */
  dated?: boolean;
  goals?: Goal[];
  countries?: string[];
};

export type Choice = { grade: Grade; goal: Goal; country?: string };
export type Entry<T> = {
  task: T;
  period: Period;
  /** The calendar year in which the period ends. */
  year: number;
  /** Missing for advice that has no official dates. */
  certainty?: Certainty;
  status: "planned" | "catch-up" | "late";
  /** The same task already appears earlier in the plan. */
  repeated: boolean;
};
export type Month<T> = { year: number; month: number; grade: number; entries: Entry<T>[] };

/** Months since September of grade 9. The school year starts in September. */
const position = (grade: number, month: number) => (grade - 9) * 12 + ((month + 3) % 12);

/** From June of grade 11 it is too late for slow preparation tasks. */
const FINAL_SUMMER = position(11, 6);

/** The last moment of a period as a number that can be compared. Without days it is the end of the month. */
const endOf = ({ grade, to, days }: Period) => position(grade, to) * 100 + (days?.[1] ?? 31);

/** Missed deadlines first, then what ends soonest, then tasks to catch up on. */
const urgency = ({ status, period }: Entry<Task>) =>
  status === "late" ? -1 : status === "catch-up" ? Infinity : endOf(period);

export function matchesChoice(item: Pick<Task, "goals" | "countries">, { goal, country }: Choice) {
  return (
    (!item.goals || item.goals.includes(goal)) &&
    (!item.countries || (goal === "abroad" && country !== undefined && item.countries.includes(country)))
  );
}

/** Announced dates belong to one year. For any other year only the months stay, and the date is unknown. */
function resolve(task: Task, period: Period, yearAt: (position: number) => number) {
  const { grade, from, to, days, year: announced } = period;
  const year = yearAt(position(grade, to));
  if (announced !== undefined && announced !== year) {
    return { period: { grade, from, to }, year, certainty: "unknown" as const };
  }
  const certainty: Certainty | undefined =
    announced !== undefined ? "confirmed" : days ? "annual" : task.dated ? "unknown" : undefined;
  return { period, year, certainty };
}

/** Builds the plan from today to enrolment. Months without tasks are left out. */
export function buildTimeline<T extends Task>(
  tasks: T[],
  choice: Choice,
  today: { year: number; month: number; day: number },
): Month<T>[] {
  const now = position(choice.grade, today.month);
  const monthsFromJanuary = (at: number) => today.month - 1 + (at - now);
  const yearAt = (at: number) => today.year + Math.floor(monthsFromJanuary(at) / 12);
  const byPosition = new Map<number, Entry<T>[]>([[now, []]]);
  const add = (at: number, entry: Entry<T>) => byPosition.set(at, [...(byPosition.get(at) ?? []), entry]);

  for (const task of tasks) {
    if (!matchesChoice(task, choice)) continue;
    const periods = task.when.map((period) => resolve(task, period, yearAt));
    const upcoming = periods.filter(({ period }) => endOf(period) >= now * 100 + today.day);

    upcoming.forEach((resolved, i) =>
      add(Math.max(now, position(resolved.period.grade, resolved.period.from)), {
        task,
        ...resolved,
        status: "planned",
        repeated: i > 0,
      }),
    );
    if (upcoming.length > 0 || task.ifMissed === "skip") continue;
    const status = task.ifMissed === "now" ? "catch-up" : "late";
    if (status === "catch-up" && now >= FINAL_SUMMER) continue;
    add(now, { task, ...periods[periods.length - 1], status, repeated: false });
  }

  return [...byPosition.entries()]
    .sort(([a], [b]) => a - b)
    .map(([at, entries]) => ({
      year: yearAt(at),
      month: (monthsFromJanuary(at) % 12) + 1,
      grade: 9 + Math.floor(at / 12),
      // Infinity - Infinity is NaN, so equal urgencies are compared first.
      entries: entries.sort((a, b) => (urgency(a) === urgency(b) ? 0 : urgency(a) - urgency(b))),
    }));
}
