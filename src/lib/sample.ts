import type { Lang, Localized } from "@/i18n";
import sample from "@/data/sample-day.json";
import type { Day, Level, Verdict } from "./simulator";

export type Sample = { day: Day; verdicts: Record<Level, Verdict> };

/** The pre-written programmer day in one language, used when the AI is unavailable. */
export function getSample(lang: Lang): Sample {
  const pick = (text: Localized) => text[lang];
  const verdict = (level: Level): Verdict => {
    const source = sample.verdicts[level];
    return {
      explanation: pick(source.explanation),
      strengths: source.strengths.map(pick),
      consider: pick(source.consider),
      next: pick(source.next),
    };
  };

  return {
    day: {
      scenes: sample.scenes.map((scene) => ({
        title: pick(scene.title),
        situation: pick(scene.situation),
        place: scene.place,
        visitor: scene.visitor && {
          id: scene.visitor.id,
          name: pick(scene.visitor.name),
          line: pick(scene.visitor.line),
        },
        options: scene.options.map((option) => ({
          text: pick(option.text),
          feedback: pick(option.feedback),
          fit: option.fit as 0 | 1 | 2,
        })),
      })),
    },
    verdicts: { strong: verdict("strong"), partial: verdict("partial"), weak: verdict("weak") },
  };
}
