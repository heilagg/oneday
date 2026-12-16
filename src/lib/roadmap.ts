import type { Lang, Localized } from "@/i18n";
import roadmapJson from "@/data/roadmap.json";
import { subjects, universitiesFor, type Career, type Country, type SubjectId } from "./data";
import type { Goal, Task } from "./timeline";

/** Who an item is for. Every listed condition has to match, a missing one means "everyone". */
type Conditions = {
  goals?: Goal[];
  countries?: Country[];
  careers?: string[];
  subjects?: SubjectId[];
  universities?: string[];
  creative?: boolean;
};

/** Where the days in "when" come from. Shown only when the days are confirmed or set by rules. */
type Dates<Text> = {
  source: string;
  /** The day we compared the dates with the source, YYYY-MM-DD. */
  checked: string;
  /** Closing time in Astana. */
  time?: string;
  details?: Text;
};

type RoadmapData = {
  tasks: (Pick<Task, "id" | "type" | "when" | "ifMissed" | "dated"> & {
    for?: Conditions;
    title: Localized;
    text: Localized;
    dates?: Dates<Localized>;
    link?: string;
    show?: "subjects" | "contests" | "minScore";
    /** Example value only. Always shown with an "example" label. */
    demo?: Localized;
  })[];
  checklist: { id: string; for?: Conditions; text: Localized }[];
  subjects: Record<SubjectId, { tip: Localized }>;
  contests: { for?: Conditions; text: Localized }[];
  minScores: { careers: string[]; demo: Localized }[];
  bolashak: { link: string; title: Localized; text: Localized };
};

const data = roadmapJson as unknown as RoadmapData;

/** A task with texts in one language, ready to be sent to the browser. */
export type RoadmapTask = Task & {
  title: string;
  text: string;
  list?: string[];
  dates?: Dates<string>;
  link?: string;
  demo?: string;
  minScore?: string;
};
export type ChecklistItem = Pick<Task, "id" | "goals" | "countries"> & { text: string };

function fitsCareer(career: Career, conditions: Conditions = {}) {
  const { careers, subjects: needed, universities, creative } = conditions;
  return (
    (!careers || careers.includes(career.id)) &&
    (!needed || needed.some((id) => career.entSubjects.includes(id))) &&
    (!universities || universities.some((id) => career.universityIds.includes(id))) &&
    (creative === undefined || creative === (career.entSubjects.length === 0))
  );
}

/** Everything the roadmap page needs for one career. Goal, grade and country are applied in the browser. */
export function getRoadmap(career: Career, lang: Lang) {
  const lists = {
    subjects: career.entSubjects.map((id) => `${subjects[id][lang]}: ${data.subjects[id].tip[lang]}`),
    contests: data.contests.filter((c) => fitsCareer(career, c.for)).map((c) => c.text[lang]),
    minScore: undefined,
  };
  const minScore = data.minScores.find((s) => s.careers.includes(career.id))?.demo[lang];

  const tasks: RoadmapTask[] = data.tasks
    .filter((task) => fitsCareer(career, task.for))
    .map((task) => ({
      id: task.id,
      type: task.type,
      when: task.when,
      ifMissed: task.ifMissed,
      goals: task.for?.goals,
      countries: task.for?.countries,
      title: task.title[lang],
      text: task.text[lang],
      dated: task.dated,
      dates: task.dates && { ...task.dates, details: task.dates.details?.[lang] },
      link: task.link,
      demo: task.demo?.[lang],
      list: task.show && lists[task.show],
      minScore: task.show === "minScore" ? minScore : undefined,
    }));

  const checklist: ChecklistItem[] = data.checklist
    .filter((item) => fitsCareer(career, item.for))
    .map((item) => ({
      id: item.id,
      goals: item.for?.goals,
      countries: item.for?.countries,
      text: item.text[lang],
    }));

  const { link, title, text } = data.bolashak;
  return {
    tasks,
    checklist,
    bolashak: { link, title: title[lang], text: text[lang] },
    universities: universitiesFor(career).map((u) => ({
      href: `/${lang}/universities/${u.id}`,
      name: u.name[lang],
      country: u.country,
    })),
  };
}
