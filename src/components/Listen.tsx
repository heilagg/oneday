"use client";

import { usePathname } from "next/navigation";
import { useEffect, useEffectEvent, useId } from "react";
import type { Lang } from "@/i18n";
import { comfortText } from "@/i18n/comfort";
import { useComfort } from "@/lib/comfort";
import { speak, stopSpeech, useSpeech } from "@/lib/speech";

type Props = {
  lang: Lang;
  /** Says what the button reads. Shown on the button unless it is an icon. */
  label: string;
  /** Finds the elements to read when the button is pressed. */
  read: () => (Element | null | undefined)[];
  /** Runs before reading, for example to show the whole text at once. */
  prepare?: () => void;
  icon?: boolean;
  className?: string;
};

const button = "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-brand px-4 text-sm font-bold text-brand-dark hover:bg-study-soft";

/** Reads a part of the page aloud. The same button stops it. */
export function Listen({ lang, label, read, prepare, icon = false, className = "" }: Props) {
  const id = useId();
  const t = comfortText[lang];
  const { id: reading, missing } = useSpeech();
  const active = reading === id;

  function toggle() {
    if (active) return stopSpeech();
    prepare?.();
    // The page needs a moment to show what `prepare` has changed.
    setTimeout(() => void speak(id, read(), lang), prepare ? 80 : 0);
  }

  return (
    <>
      <button type="button" data-silent onClick={toggle} aria-label={active ? t.stop : label} title={active ? t.stop : label} className={`${icon ? "" : button} ${className}`}>
        <span aria-hidden>{active ? "■" : "🔊"}</span>
        {!icon && (active ? t.stop : label)}
      </button>
      {missing === id && <NoVoice lang={lang} className={icon ? "absolute inset-x-2 top-full z-20 mt-2" : "mt-2"} />}
    </>
  );
}

export function NoVoice({ lang, className = "" }: { lang: Lang; className?: string }) {
  return (
    <p role="alert" data-silent className={`rounded-xl bg-sun-soft p-3 text-sm font-medium text-ink ${className}`}>
      {comfortText[lang].noVoice}
    </p>
  );
}

/** With "read at once" switched on, reads the elements every time `step` changes. */
export function useAutoRead(lang: Lang, step: string | null, read: () => (Element | null | undefined)[]) {
  const id = useId();
  const { auto } = useComfort();
  const start = useEffectEvent(() => void speak(id, read(), lang));
  useEffect(() => {
    if (!auto || step === null) return;
    const timer = setTimeout(start, 80);
    return () => { clearTimeout(timer); stopSpeech(); };
  }, [auto, step]);
}

/** Stops the voice on another page, and shows a button to stop it while the whole page is read. */
export function SpeechBar({ lang }: { lang: Lang }) {
  const pathname = usePathname();
  const { id } = useSpeech();
  const t = comfortText[lang];
  useEffect(() => stopSpeech, [pathname]);
  if (id !== "page") return null;
  return (
    <div data-silent className="fixed inset-x-0 bottom-4 z-40 mx-auto flex w-fit items-center gap-3 rounded-full bg-ink py-2 pr-2 pl-5 font-bold text-white shadow-lg">
      <span><span aria-hidden>🔊</span> {t.reading}</span>
      <button onClick={stopSpeech} className="min-h-11 cursor-pointer rounded-full bg-white px-5 text-ink hover:bg-sun">{t.stop}</button>
    </div>
  );
}
