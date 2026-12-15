/** Splits a text into short pages of whole sentences, so it fits on the game screen. */
export function splitPages(text: string, limit: number): string[] {
  const sentences = text.split(/(?<=[.!?…][»"”]?)\s+(?=[\p{Lu}\p{N}«“"])/u);
  const pages: string[] = [];
  for (const sentence of sentences) {
    const last = pages.at(-1);
    if (last && last.length + sentence.length < limit) pages[pages.length - 1] = `${last} ${sentence}`;
    else pages.push(sentence);
  }
  return pages;
}
