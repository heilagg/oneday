"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { Lang } from "@/i18n";
import { comfortText } from "@/i18n/comfort";
import { findSaved, loadIndex, megabytes, removePack, savePack, type OfflineIndex, type Saved } from "@/lib/offline";
import { basePath, isStatic } from "@/lib/site";
import { Switch } from "./Comfort";
import { primary, secondary } from "./Student";

function subscribe(listener: () => void) {
  window.addEventListener("online", listener);
  window.addEventListener("offline", listener);
  return () => {
    window.removeEventListener("online", listener);
    window.removeEventListener("offline", listener);
  };
}
const useOnline = () => useSyncExternalStore(subscribe, () => navigator.onLine, () => true);

/** Starts the service worker of the static site and says when there is no connection. */
export function OfflineStatus({ lang }: { lang: Lang }) {
  const online = useOnline();
  useEffect(() => {
    if (!isStatic || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register(`${basePath}/sw.js`, { scope: `${basePath}/`, updateViaCache: "none" }).catch(() => { /* the site works without it */ });
  }, []);
  return (
    <div role="status">
      {isStatic && !online && <p className="bg-ink px-4 py-2 text-center text-sm font-bold text-white">{comfortText[lang].offline}</p>}
    </div>
  );
}

type Work = { done: number; all: number } | "failed" | "full" | null;

/** Saves the site on the device. Only the static site can do it: its build writes the list of files. */
export function OfflinePack({ lang }: { lang: Lang }) {
  const t = comfortText[lang];
  const [index, setIndex] = useState<OfflineIndex | null>(null);
  const [saved, setSaved] = useState<Saved | null>(null);
  const [pictures, setPictures] = useState(true);
  const [work, setWork] = useState<Work>(null);

  useEffect(() => {
    if (!isStatic || !("serviceWorker" in navigator) || !("caches" in window)) return;
    let active = true;
    void Promise.all([loadIndex(), findSaved(lang)]).then(([newIndex, newSaved]) => {
      if (!active) return;
      setIndex(newIndex);
      setSaved(newSaved);
      if (newSaved) setPictures(newSaved.pictures);
    });
    return () => { active = false; };
  }, [lang]);

  if (!index && !saved) return null;
  const busy = work !== null && typeof work === "object";
  const isOld = saved && index && saved.version !== index.version;
  const canAdd = saved && index && !isOld && pictures && !saved.pictures;

  async function save() {
    if (!index || busy) return;
    setWork({ done: 0, all: 1 });
    try {
      setSaved(await savePack(index, lang, pictures, (done, all) => setWork((now) => (now && typeof now === "object" ? { done, all } : now))));
      setWork(null);
    } catch (error) {
      setWork(error instanceof DOMException && error.name === "QuotaExceededError" ? "full" : "failed");
    }
  }

  return (
    <section className="mt-10 rounded-3xl bg-mist p-5 sm:p-8">
      <h2 className="text-2xl font-bold">{t.packTitle}</h2>
      <p className="mt-2 max-w-2xl">{t.packText}</p>
      {index && !busy && (!saved || isOld || !saved.pictures) && <div className="mt-3"><Switch checked={pictures} onChange={setPictures}>{t.pictures}</Switch></div>}
      <div role="status" className="mt-3 font-semibold">
        {saved && !busy && <p className="text-documents">✓ {t.ready}</p>}
        {isOld && !busy && <p className="mt-1">{t.updateText}</p>}
        {work === "failed" && <p className="mt-1 text-exam">{t.failed}</p>}
        {work === "full" && <p className="mt-1 text-exam">{t.full}</p>}
      </div>
      {busy && (
        <div className="mt-3 max-w-md">
          <progress value={work.done} max={work.all} aria-label={t.packTitle} className="h-3 w-full accent-brand" />
          <p className="text-sm font-semibold tabular-nums">{t.downloading.replace("{done}", String(work.done)).replace("{all}", String(work.all))}</p>
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-4">
        {index && !busy && (!saved || isOld || canAdd) && (
          <button onClick={save} className={primary}>{(isOld ? t.update : t.download).replace("{mb}", String(megabytes(index, lang, pictures)))}</button>
        )}
        {saved && !busy && <button onClick={() => void removePack(lang).then(() => setSaved(null))} className={secondary}>{t.remove}</button>}
      </div>
      <p className="mt-3 max-w-2xl text-sm text-muted">{t.install}</p>
    </section>
  );
}
