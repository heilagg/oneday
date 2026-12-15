import type traitsJson from "@/data/traits.json";

/** When the scenes of a short story start, unless a scene names its own time. */
export const DAY_TIMES = ["08:00", "10:30", "13:00", "15:30", "18:00"] as const;

export const FEELINGS = ["liked", "neutral", "disliked"] as const;
export const LEVELS = ["strong", "partial", "weak"] as const;

export type Trait = keyof typeof traitsJson;
export type Feeling = (typeof FEELINGS)[number];
export type Level = (typeof LEVELS)[number];

/** Lets earlier choices change the story: true when the player has (or has not) set a flag. */
export type Condition = { if?: string; unless?: string };

export type Option = {
  text: string;
  /** What the visitor answers. */
  reply?: string;
  /** What happened next. */
  feedback: string;
  /** An honest detail about the profession. Only wrong answers in tasks have none. */
  fact?: string;
  /** What this choice says about the player. */
  traits: Trait[];
  /** A flag that later scenes can check. */
  sets?: string;
  /** Marks the answer of a small task. In ordinary scenes there are no right answers. */
  right?: boolean;
  /** Tapping any of these items of the card (their numbers) chooses this option. */
  items?: number[];
};

/** Something to pick up and read on the stage: separate cards, or one page with lines. */
export type Card = {
  look: "cards" | "page";
  title?: string;
  items: {
    /** In cards, the part before the colon is the name on the card. */
    text: string;
    /** A character from stages.json, for example "doctor/driver". */
    face?: string;
    icon?: string;
  }[];
};

/** A scene with a condition is skipped when the condition does not hold. */
export type Scene = Condition & {
  time: string;
  title: string;
  /** What an earlier choice has led to. */
  echoes?: (Condition & { text: string })[];
  situation: string;
  card?: Card;
  options: Option[];
  /** Picture ids from stages.json. */
  place: string;
  visitor?: { id: string; name: string; line: string };
};

export type Story = {
  id: string;
  title: string;
  summary: string;
  /** About how long the story takes. */
  minutes: number;
  scenes: Scene[];
};

/** Everything the simulator needs for one career, in one language. */
export type CareerStories = {
  /** The traits that matter most in this career. */
  keyTraits: Trait[];
  match: Record<Level, string>;
  explore: string[];
  stories: Story[];
};

export type TraitTexts = Record<Trait, { icon: string; name: string; strength: string; grow: string }>;

export type Result = { level: Level; strengths: Trait[]; grow?: Trait };

export const isTask = (scene: Scene) => scene.options.some(({ right }) => right);

export function holds({ if: flag, unless }: Condition, choices: Option[]): boolean {
  const has = (name: string) => choices.some(({ sets }) => sets === name);
  return (!flag || has(flag)) && (!unless || !has(unless));
}

/** The scenes this player sees. A flag is always set before it is used, so past scenes never change. */
export const getPath = (story: Story, choices: Option[]) => story.scenes.filter((scene) => holds(scene, choices));

const ENJOYMENT: Record<Feeling, number> = { liked: 1, neutral: 0.5, disliked: 0 };

/**
 * Turns the choices of one day into a result. Half of the match is how many key traits
 * of the career the player showed, compared with the best possible day in this story.
 * The other half is how much they liked the whole day, because skills can be learned.
 */
export function getResult(keyTraits: Trait[], story: Story, choices: Option[], feeling: Feeling): Result {
  const countKey = (traits: Trait[]) => traits.filter((trait) => keyTraits.includes(trait)).length;
  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

  const shown = sum(choices.map(({ traits }) => countKey(traits)));
  const best = sum(getPath(story, choices).map(({ options }) => Math.max(...options.map(({ traits }) => countKey(traits)))));
  const score = (shown / best + ENJOYMENT[feeling]) / 2;

  const counts = new Map<Trait, number>();
  for (const trait of choices.flatMap(({ traits }) => traits)) counts.set(trait, (counts.get(trait) ?? 0) + 1);

  // The most frequent traits first; among equal ones, those that matter in this career.
  const strengths = [...counts.keys()]
    .sort((a, b) => counts.get(b)! - counts.get(a)! || countKey([b]) - countKey([a]))
    .slice(0, 3);
  const grow = keyTraits
    .filter((trait) => !strengths.includes(trait))
    .sort((a, b) => (counts.get(a) ?? 0) - (counts.get(b) ?? 0))[0];

  return { level: score >= 0.7 ? "strong" : score >= 0.4 ? "partial" : "weak", strengths, grow };
}
