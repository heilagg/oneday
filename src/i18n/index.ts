import { notFound } from "next/navigation";
import en from "./en.json";
import ru from "./ru.json";
import kk from "./kk.json";

export const LANGS = ["en", "ru", "kk"] as const;
export type Lang = (typeof LANGS)[number];
export type Dictionary = typeof en;

/** A text stored in all three languages inside the JSON data files. */
export type Localized = Record<Lang, string>;

// Typing every language as Dictionary makes a missing key a build error.
const dictionaries: Record<Lang, Dictionary> = { en, ru, kk };

export function isLang(value: string): value is Lang {
  return (LANGS as readonly string[]).includes(value);
}

/** Validates the [lang] URL segment and returns the matching dictionary. */
export function getI18n(value: string): { lang: Lang; t: Dictionary } {
  if (!isLang(value)) notFound();
  return { lang: value, t: dictionaries[value] };
}
