import type { Localized } from "@/i18n";
import stagesJson from "@/data/stages.json";

/** Ids are the names of the pictures in public/stage/<career>. */
export type Place = { id: string; name: Localized; desk?: boolean; outdoors?: boolean; details: Detail[] };
/** Something in the picture that the player can look at. `x` and `y` are its position in 1536 x 1024. */
export type Detail = { x: number; y: number; text: Localized };
export type Stage = { places: Place[]; visitors: string[] };

const stages: Record<string, Stage> = stagesJson;

/** Animated pictures exist only for some careers. The others play the same day as text. */
export const getStage = (careerId: string): Stage | undefined => stages[careerId];
