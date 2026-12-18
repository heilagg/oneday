import type { Lang } from "@/i18n/langs";

/** A text for the voice. `at[i]` is the place of its letter `i` in the text on the screen. */
export type Spoken = { text: string; at: number[] };

const WORDS: Record<Lang, { tenge: string; times: string; by: string; minus: string; plus: string; equals: string; to: string | null }> = {
  en: { tenge: "tenge", times: "times", by: "divided by", minus: "minus", plus: "plus", equals: "equals", to: "to" },
  ru: { tenge: "тенге", times: "умножить на", by: "разделить на", minus: "минус", plus: "плюс", equals: "равно", to: null },
  kk: { tenge: "теңге", times: "көбейту", by: "бөлу", minus: "минус", plus: "қосу", equals: "тең", to: null },
};

function replace({ text, at }: Spoken, pattern: RegExp, by: string): Spoken {
  const out: Spoken = { text: "", at: [] };
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    out.text += text.slice(last, match.index) + by;
    out.at.push(...at.slice(last, match.index), ...Array<number>(by.length).fill(at[match.index]));
    last = match.index + match[0].length;
  }
  out.text += text.slice(last);
  out.at.push(...at.slice(last));
  return out;
}

/** Voices skip or misread signs, so signs become words. Pictures and arrows are left out. */
export function toSpoken(text: string, lang: Lang): Spoken {
  const w = WORDS[lang];
  const rules: [RegExp, string][] = [
    [/[\p{Extended_Pictographic}\u{FE0F}\u{200D}→←↗↑↓▸✓✗✕]/gu, " "],
    // Groups of digits are kept apart by a space that voices take for the end of the number.
    [/(?<=\d)[\u00a0\u202f ](?=\d{3}(?!\d))/g, ""],
    [/\s?₸/g, ` ${w.tenge}`],
    [/ × |(?<=\d)·(?=\d)/g, ` ${w.times} `],
    [/(?<=[\d)%]) : (?=[\d(])/g, ` ${w.by} `],
    [/ − /g, ` ${w.minus} `],
    [/(?<=[\d)%]) [–-] (?=[\d(])/g, ` ${w.minus} `],
    [/−(?=\d)/g, `${w.minus} `],
    [/(?<=[\d)%]) \+ (?=[\d(])/g, ` ${w.plus} `],
    [/ = /g, ` ${w.equals} `],
    ...(w.to ? [[/(?<=\d)–(?=\d)/g, ` ${w.to} `] as [RegExp, string]] : []),
  ];
  return rules.reduce<Spoken>((spoken, [pattern, by]) => replace(spoken, pattern, by), { text, at: [...Array(text.length).keys()] });
}

/**
 * Splits a text into sentences as [start, end). Some browsers stop in the middle of long texts,
 * so a very long sentence is also split at a comma or a space.
 */
export function splitSentences(text: string, max = 220): [number, number][] {
  const parts: [number, number][] = [];
  for (const match of text.matchAll(/[^\n]+?(?:[.!?…]+[»”"’)]*(?=\s|$)|(?=\n)|$)/g)) {
    let start = match.index;
    const end = start + match[0].length;
    while (end - start > max) {
      const piece = text.slice(start, start + max);
      const cut = Math.max(piece.lastIndexOf(", "), piece.lastIndexOf("; "), piece.lastIndexOf(": "));
      const length = cut > max / 3 ? cut + 1 : piece.lastIndexOf(" ") > 0 ? piece.lastIndexOf(" ") : max;
      parts.push([start, start + length]);
      start += length;
    }
    parts.push([start, end]);
  }
  return parts.filter(([start, end]) => /[\p{L}\d]/u.test(text.slice(start, end)));
}
