import type { Localized } from "@/i18n";
import careersJson from "@/data/careers.json";
import subjectsJson from "@/data/subjects.json";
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

export type AdmissionStep = { type: StepType; text: Localized; demoTiming: Localized };

export type University = {
  id: string;
  country: Country;
  website: string;
  scholarshipUrl?: string;
  name: Localized;
  city: Localized;
  about: Localized;
  /** Example values only. Always shown with a "demo" label. */
  demo: { tuition: Localized; score: Localized; deadline: Localized };
  admissionSteps?: AdmissionStep[];
};

export const subjects: Record<SubjectId, Localized> = subjectsJson;
export const careers = careersJson as Career[];
export const universities = universitiesJson as University[];

export const getCareer = (id: string) => careers.find((c) => c.id === id);
export const getUniversity = (id: string) => universities.find((u) => u.id === id);

export const universitiesFor = (career: Career) =>
  universities.filter((u) => career.universityIds.includes(u.id));
export const careersAt = (university: University) =>
  careers.filter((c) => c.universityIds.includes(university.id));
