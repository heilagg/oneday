import type { Localized } from "@/i18n";
import stagesJson from "@/data/stages.json";

/** `hint` explains the picture to the LLM, `name` is shown to the player. */
export type Place = { id: string; hint: string; name: Localized; desk?: boolean; outdoors?: boolean };
export type Stage = { places: Place[]; visitors: { id: string; hint: string }[] };

const stages: Record<string, Stage> = stagesJson;

/** Animated pictures exist only for some careers. The others play the same day as text. */
export const getStage = (careerId: string): Stage | undefined => stages[careerId];
