import { useSyncExternalStore } from "react";
import type { Lang } from "@/i18n/langs";
import { getComfort } from "./comfort";
import { splitSentences, toSpoken } from "./spoken";

/** What is being read now, and who asked for a voice that the device does not have. */
type State = { id: string | null; missing: string | null };
const IDLE: State = { id: null, missing: null };

/** A piece of the page that is read without a pause, and the text nodes it consists of. */
type Block = { text: string; nodes: { node: Text; start: number }[] };

let state = IDLE;
let ticket = 0;
// Chrome forgets a voice in the middle of a sentence when nothing refers to it.
let utterance: SpeechSynthesisUtterance | null = null;
const listeners = new Set<() => void>();

function setState(next: State) {
  state = next;
  listeners.forEach((listener) => listener());
}
export const useSpeech = () => useSyncExternalStore(
  (listener) => { listeners.add(listener); return () => listeners.delete(listener); },
  () => state,
  () => IDLE,
);

const SKIP = "script, style, select, input, textarea, canvas, svg, .sr-only, [data-silent], [aria-hidden=true]:not([data-spoken])";

/** Collects what is written inside the element. Every paragraph, button or list item becomes a block. */
function collect(root: Element): Block[] {
  const blocks: Block[] = [{ text: "", nodes: [] }];
  const cut = () => { if (blocks.at(-1)!.text.trim()) blocks.push({ text: "", nodes: [] }); };
  const walk = (element: Element) => {
    if (element.matches(SKIP)) return;
    const { display, visibility } = getComputedStyle(element);
    if (display === "none" || visibility === "hidden") return;
    // Parts of a button or of a row belong to one sentence, even when CSS lays them out as boxes.
    const inline = display.startsWith("inline") || display === "contents" || (element.tagName === "SPAN" && element.parentElement?.closest("button"));
    if (inline) blocks.at(-1)!.text += " ";
    else cut();
    for (const child of element.childNodes) {
      if (child instanceof Text) {
        const block = blocks.at(-1)!;
        block.nodes.push({ node: child, start: block.text.length });
        block.text += child.data;
      } else if (child instanceof Element) walk(child);
    }
    if (!inline) cut();
  };
  walk(root);
  return blocks.filter(({ text }) => text.trim());
}

function rangeOf({ nodes }: Block, start: number, end: number): Range | null {
  const first = nodes.findLast((item) => item.start <= start) ?? nodes[0];
  const last = nodes.findLast((item) => item.start < end) ?? first;
  if (!first?.node.isConnected || !last.node.isConnected) return null;
  const range = document.createRange();
  range.setStart(first.node, Math.min(Math.max(start - first.start, 0), first.node.length));
  range.setEnd(last.node, Math.min(Math.max(end - last.start, 0), last.node.length));
  return range;
}

/** Colours the text without changing the page. Older browsers read aloud without it. */
function mark(name: "spoken-sentence" | "spoken-word", range: Range | null) {
  if (typeof Highlight === "undefined" || !CSS.highlights) return;
  if (range) CSS.highlights.set(name, new Highlight(range));
  else CSS.highlights.delete(name);
}

/**
 * Novelty voices come first in the list of some systems, so well-known ones are preferred. On a Russian
 * system their names are in Russian. Voices of the device also tell which word they read, and work offline.
 */
const GOOD = /samantha|daniel|karen|moira|aria|jenny|milena|katya|yuri|svetlana|dmitry|aru|aigul|daulet|google|саманта|дэниэл|карен|мойра|милена|катя|юрий/i;
const rank = (voice: SpeechSynthesisVoice) =>
  (voice.localService ? 3 : navigator.onLine ? 0 : -10) + (GOOD.test(voice.name) ? 4 : 0) + (/enhanced|premium|natural/i.test(voice.name) ? 1 : 0);

async function findVoice(lang: Lang): Promise<SpeechSynthesisVoice | null> {
  if (!("speechSynthesis" in window)) return null;
  if (!speechSynthesis.getVoices().length) {
    await new Promise<void>((resolve) => {
      speechSynthesis.addEventListener("voiceschanged", () => resolve(), { once: true });
      setTimeout(resolve, 1000);
    });
  }
  // Another language is never used instead: a Russian voice cannot read Kazakh.
  const voices = speechSynthesis.getVoices().filter((voice) => voice.lang.toLowerCase().split(/[-_]/)[0] === lang);
  return voices.sort((a, b) => rank(b) - rank(a))[0] ?? null;
}

export function stopSpeech() {
  ticket++;
  utterance = null;
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  mark("spoken-sentence", null);
  mark("spoken-word", null);
  if (state !== IDLE) setState(IDLE);
}

/** Reads the elements one after another and marks the sentence and the word being read. */
export async function speak(id: string, elements: (Element | null | undefined)[], lang: Lang, follow = false) {
  stopSpeech();
  const mine = ticket;
  const voice = await findVoice(lang);
  if (mine !== ticket) return;
  if (!voice) return setState({ id: null, missing: id });

  const queue = elements.flatMap((element) => (element ? collect(element) : []))
    .flatMap((block) => splitSentences(block.text).map(([start, end]) => ({ block, start, end })));
  if (!queue.length) return;
  setState({ id, missing: null });

  const next = (index: number) => {
    if (mine !== ticket) return;
    const item = queue[index];
    if (!item) return stopSpeech();
    const { block, start, end } = item;
    const { text, at } = toSpoken(block.text.slice(start, end), lang);
    const sentence = rangeOf(block, start, end);
    mark("spoken-sentence", sentence);
    mark("spoken-word", null);
    if (follow && sentence) keepVisible(sentence);

    utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = getComfort().rate;
    utterance.onboundary = ({ charIndex, name }) => {
      if (mine !== ticket || name === "sentence") return;
      const length = /^[\p{L}\p{N}\p{M}'’-]+/u.exec(text.slice(charIndex))?.[0].length;
      if (!length) return;
      mark("spoken-word", rangeOf(block, start + at[charIndex], start + at[charIndex + length - 1] + 1));
    };
    utterance.onend = () => next(index + 1);
    utterance.onerror = () => { if (mine === ticket) stopSpeech(); };
    speechSynthesis.speak(utterance);
  };
  // Some browsers lose a sentence that comes right after `cancel`.
  setTimeout(next, 60, 0);
}

function keepVisible(range: Range) {
  const { top, bottom } = range.getBoundingClientRect();
  if (top > 80 && bottom < window.innerHeight - 120) return;
  const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  window.scrollBy({ top: top - window.innerHeight / 3, behavior });
}
