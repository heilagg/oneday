import { useSyncExternalStore } from "react";
import { z } from "zod";

const KEY = "oneday-comfort-v1";
export const SIZES = [100, 115, 130, 150] as const;
export const THEMES = ["white", "cream", "dark"] as const;
export const RATES = [0.8, 1, 1.25] as const;

/** How the student likes to read and listen. Damaged or unknown values fall back to the defaults one by one. */
const schema = z.object({
  size: z.literal(SIZES).catch(100),
  /** More space between letters, words and lines. */
  wide: z.boolean().catch(false),
  theme: z.enum(THEMES).catch("white"),
  ruler: z.boolean().catch(false),
  rate: z.literal(RATES).catch(1),
  /** Reads every new question and every new step of a career day aloud. */
  auto: z.boolean().catch(false),
  /** Half as much time again in mock tests. */
  extraTime: z.boolean().catch(false),
});
export type Comfort = z.output<typeof schema>;
export const DEFAULTS: Comfort = schema.parse({});

export function parseComfort(stored: string | null): Comfort {
  try {
    return schema.parse(JSON.parse(stored ?? "{}") ?? {});
  } catch {
    return DEFAULTS;
  }
}

let current: Comfort | null = null;
const listeners = new Set<() => void>();

export function getComfort(): Comfort {
  if (!current) {
    try { current = parseComfort(localStorage.getItem(KEY)); }
    catch { current = DEFAULTS; /* storage is blocked */ }
  }
  return current;
}

/** The look is set by attributes of <html>, see globals.css. */
export function applyComfort({ size, wide, theme } = getComfort()) {
  const { dataset } = document.documentElement;
  if (size === 100) delete dataset.size; else dataset.size = String(size);
  if (wide) dataset.wide = ""; else delete dataset.wide;
  if (theme === "white") delete dataset.theme; else dataset.theme = theme;
}

export function setComfort(change: Partial<Comfort>) {
  current = { ...getComfort(), ...change };
  try { localStorage.setItem(KEY, JSON.stringify(current)); } catch { /* works until the page is closed */ }
  applyComfort(current);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    current = null;
    applyComfort();
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const useComfort = () => useSyncExternalStore(subscribe, getComfort, () => DEFAULTS);

/** Runs before the first paint, so the page does not flash in the default look. Does the same as `applyComfort`. */
export const BOOT = `try{var s=JSON.parse(localStorage.getItem("${KEY}"))||{},d=document.documentElement.dataset;if([${SIZES.slice(1)}].includes(s.size))d.size=s.size;if(s.wide===true)d.wide="";if(["cream","dark"].includes(s.theme))d.theme=s.theme}catch(e){}`;
