"use client";

import { useEffect, useState } from "react";

const LETTER_MS = 22;

type Props = { text: string; /** Shows the whole text at once. */ instant: boolean; onDone?: () => void };

/**
 * Prints the text letter by letter. The hidden rest of the text keeps its place,
 * so nothing jumps, and screen readers get the whole text at once.
 */
export function TypedText({ text, instant, onDone }: Props) {
  const [length, setLength] = useState(0);
  const isDone = instant || length >= text.length;

  useEffect(() => {
    if (isDone) {
      onDone?.();
      return;
    }
    const timer = setTimeout(() => setLength(length + 1), LETTER_MS);
    return () => clearTimeout(timer);
  }, [isDone, length, onDone]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden data-spoken>
        {isDone ? text : text.slice(0, length)}
        {!isDone && <span className="invisible">{text.slice(length)}</span>}
      </span>
    </>
  );
}
