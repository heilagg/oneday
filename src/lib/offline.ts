import type { Lang } from "@/i18n/langs";
import { basePath } from "./site";

type Pack = { bytes: number; files: string[] };
/** Written by scripts/build-static.mjs. */
export type OfflineIndex = { version: string; common: Pack; pictures: Pack } & Record<Lang, Pack>;
/** What is saved on this device. */
export type Saved = { version: string; pictures: boolean };

const PREFIX = "oneday-saved-";
const root = `${basePath}/`;
const marker = (lang: Lang) => `${root}saved-${lang}`;
const packsOf = (index: OfflineIndex, lang: Lang, pictures: boolean) => [index.common, index[lang], ...(pictures ? [index.pictures] : [])];

export const megabytes = (index: OfflineIndex, lang: Lang, pictures: boolean) =>
  Math.max(1, Math.round(packsOf(index, lang, pictures).reduce((sum, { bytes }) => sum + bytes, 0) / 1_000_000));

export async function loadIndex(): Promise<OfflineIndex | null> {
  try {
    const response = await fetch(`${root}offline.json`, { cache: "no-cache" });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

/** The note is written last, so a broken download never looks like a finished one. */
export async function findSaved(lang: Lang): Promise<Saved | null> {
  const note = await caches.match(marker(lang));
  return note ? note.json() : null;
}

/** Saves the site in one language. Files that are already there are skipped, so a broken download goes on. */
export async function savePack(index: OfflineIndex, lang: Lang, pictures: boolean, onProgress: (done: number, all: number) => void) {
  const name = `${PREFIX}${lang}-${index.version}`;
  const cache = await caches.open(name);
  const files = packsOf(index, lang, pictures).flatMap((pack) => pack.files);
  let done = 0;
  const queue = [...files];
  const work = async () => {
    for (let file = queue.shift(); file !== undefined; file = queue.shift()) {
      const url = root + file;
      if (!(await cache.match(url))) {
        const response = await fetch(url, { cache: "reload" });
        if (!response.ok) throw Error(`${response.status} ${url}`);
        await cache.put(url, response);
      }
      onProgress(++done, files.length);
    }
  };
  try {
    await Promise.all(Array.from({ length: 6 }, work));
  } catch (error) {
    queue.length = 0;
    throw error;
  }
  const saved: Saved = { version: index.version, pictures };
  await cache.put(marker(lang), new Response(JSON.stringify(saved)));
  // The previous version worked until this moment.
  for (const other of await caches.keys()) if (other.startsWith(`${PREFIX}${lang}-`) && other !== name) await caches.delete(other);
  // Asks the browser not to delete the pages when space runs out.
  await navigator.storage?.persist?.().catch(() => false);
  return saved;
}

export async function removePack(lang: Lang) {
  for (const name of await caches.keys()) if (name.startsWith(`${PREFIX}${lang}-`)) await caches.delete(name);
}
