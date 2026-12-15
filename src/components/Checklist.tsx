"use client";

import { useState } from "react";

type Props = { storageKey: string; items: { id: string; text: string }[]; readyLabel: string };

function load(key: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "[]");
  } catch {
    return []; // storage is blocked or damaged: start with an empty list
  }
}

/** Document checklist saved in the browser. Render it only on the client. */
export function Checklist({ storageKey, items, readyLabel }: Props) {
  const [done, setDone] = useState(() => load(storageKey));

  function toggle(id: string) {
    const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id];
    setDone(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Storage is blocked: the list still works until the page is closed.
    }
  }

  return (
    <>
      <p className="mt-3 font-semibold" aria-live="polite">
        {readyLabel}: {items.filter((item) => done.includes(item.id)).length} / {items.length}
      </p>
      <ul className="mt-2 grid gap-x-8 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.id} className="border-b border-line">
            <label className="flex min-h-12 cursor-pointer items-center gap-3 py-2">
              <input
                type="checkbox"
                checked={done.includes(item.id)}
                onChange={() => toggle(item.id)}
                className="size-5 shrink-0 accent-brand"
              />
              <span className={done.includes(item.id) ? "text-muted line-through" : ""}>{item.text}</span>
            </label>
          </li>
        ))}
      </ul>
    </>
  );
}
