import type { Localized } from "@/i18n";
import type { Certainty } from "./timeline";
import careersJson from "@/data/careers.json";
import subjectsJson from "@/data/subjects.json";
import admissionRulesJson from "@/data/admission-rules.json";
import universitiesJson from "@/data/universities.json";

export type SubjectId = keyof typeof subjectsJson;
export type Country = "KZ" | "TR" | "KR" | "CZ" | "CN" | "HU";
export type StepType = "language" | "documents" | "funding" | "apply" | "visa";

export type Career = {
  id: string;
  icon: string;
  title: Localized;
  summary: Localized;
  description: Localized;
  tasks: Localized[];
  /** UNT profile subjects. Empty for creative programmes. */
  entSubjects: SubjectId[];
  entNote?: Localized;
  universityIds: string[];
};

export type AdmissionStep = {
  type: StepType;
  text: Localized;
  /** Example value. Missing when the step has an entry in the deadlines. */
  demoTiming?: Localized;
};

export type Deadline = {
  label: Localized;
  certainty: Certainty;
  /** Missing when the date is unknown. */
  date?: Localized;
  /** The admission step this deadline belongs to. */
  step?: StepType;
  source: string;
  /** The day we compared the date with the source, YYYY-MM-DD. */
  checked?: string;
};

export type University = {
  id: string;
  country: Country;
  website: string;
  scholarshipUrl?: string;
  name: Localized;
  city: Localized;
  about: Localized;
  /** Example values only. Always shown with a "demo" label. */
  demo: { tuition: Localized; score: Localized };
  /** Missing for universities that only follow the general rules of Kazakhstan. */
  deadlines?: Deadline[];
  admissionSteps?: AdmissionStep[];
};

export const subjects: Record<SubjectId, Localized> = subjectsJson;
export const careers = careersJson as Career[];
export const universities = universitiesJson as University[];

/** Annual dates for every university in Kazakhstan that has not announced its own. */
const admissionRules = admissionRulesJson as Deadline[];
const ownDeadline: Omit<Deadline, "source"> = {
  label: { en: "The university's own dates for 2027", ru: "Собственные сроки вуза на 2027 год", kk: "Университеттің 2027 жылға арналған өз мерзімдері" },
  certainty: "unknown",
};

export const getCareer = (id: string) => careers.find((c) => c.id === id);
export const getUniversity = (id: string) => universities.find((u) => u.id === id);

export const universitiesFor = (career: Career) =>
  universities.filter((u) => career.universityIds.includes(u.id));
export const careersAt = (university: University) =>
  careers.filter((c) => c.universityIds.includes(university.id));

/** Every card lists dates. Without its own ones a university gets the general rules and an honest "no date yet". */
export const deadlinesOf = ({ deadlines, website }: University): Deadline[] =>
  deadlines ?? [...admissionRules, { ...ownDeadline, source: website }];
