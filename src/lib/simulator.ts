import { z } from "zod";
import { LANGS } from "@/i18n/langs";
import type { Stage } from "./stages";

/** One scene per moment of the day. */
export const DAY_TIMES = ["08:00", "10:30", "13:00", "15:30", "18:00"] as const;

// Keep these schemas simple: strict JSON mode rejects some keywords, e.g. minLength.
const optionSchema = z.object({
  text: z.string(),
  feedback: z.string(),
  /** How well the action matches what a good professional would do: 0-2. */
  fit: z.literal([0, 1, 2]),
});

export const sceneDetailsSchema = z.object({
  situation: z.string(),
  options: z.array(optionSchema).min(2).max(3),
});

/** A scene where a visitor comes to the player and speaks. */
export const visitorSceneSchema = sceneDetailsSchema.extend({
  visitorName: z.string(),
  visitorLine: z.string(),
});

/** The short plot of the day. It keeps scenes connected while they are written in parallel. */
export const outlineSchema = z.object({
  setting: z.string(),
  scenes: z.array(z.object({ title: z.string(), event: z.string() })).length(DAY_TIMES.length),
});

export const NO_VISITOR = "none";

/** The same plot, but the LLM also picks the place and the visitor from the pictures we have. */
export const stagedOutlineSchema = ({ places, visitors }: Stage) =>
  outlineSchema.extend({
    scenes: z
      .array(
        z.object({
          title: z.string(),
          place: z.enum(places.map(({ id }) => id)),
          visitor: z.enum([...visitors.map(({ id }) => id), NO_VISITOR]),
          event: z.string(),
        }),
      )
      .length(DAY_TIMES.length),
  });

export const verdictSchema = z.object({
  explanation: z.string(),
  strengths: z.array(z.string()).min(2).max(3),
  consider: z.string(),
  next: z.string(),
});

export const FEELINGS = ["liked", "neutral", "disliked"] as const;
export const LEVELS = ["strong", "partial", "weak"] as const;

const choiceSchema = z.object({
  title: z.string().max(200),
  choice: z.string().max(500),
  fit: z.number().int().min(0).max(2),
  feeling: z.enum(FEELINGS),
});

export const requestSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("day"), careerId: z.string().max(50), lang: z.enum(LANGS) }),
  z.object({
    action: z.literal("verdict"),
    careerId: z.string().max(50),
    lang: z.enum(LANGS),
    choices: z.array(choiceSchema).length(DAY_TIMES.length),
  }),
]);

export type Scene = z.infer<typeof sceneDetailsSchema> & {
  title: string;
  /** Picture ids from stages.json. Missing for careers without pictures. */
  place?: string;
  visitor?: { id: string; name: string; line: string };
};
export type Day = { scenes: Scene[] };
type OutlineScene = { title: string; event: string; place?: string; visitor?: string };
export type Outline = { setting: string; scenes: OutlineScene[] };
export type Verdict = z.infer<typeof verdictSchema>;
export type Feeling = (typeof FEELINGS)[number];
export type Level = (typeof LEVELS)[number];
export type Choice = z.infer<typeof choiceSchema>;
export type SimulatorRequest = z.infer<typeof requestSchema>;
export type SimulatorError = "not_configured" | "rate_limited" | "failed";

/**
 * The level is computed in code, so it is always consistent with the answers;
 * the LLM only explains it. Enjoying the work counts twice as much as
 * choosing like a professional, because skills can be learned.
 */
export function getLevel(choices: Choice[]): Level {
  const enjoyment = { liked: 2, neutral: 1, disliked: 0 };
  const points = choices.reduce((sum, c) => sum + enjoyment[c.feeling] * 2 + c.fit, 0);
  const share = points / (choices.length * 6);
  if (share >= 0.7) return "strong";
  return share >= 0.4 ? "partial" : "weak";
}
