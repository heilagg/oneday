"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { Lang } from "@/i18n";
import { comfortText } from "@/i18n/comfort";
import { applyComfort, DEFAULTS, RATES, setComfort, SIZES, THEMES, useComfort } from "@/lib/comfort";
import { speak, useSpeech } from "@/lib/speech";
import { NoVoice } from "./Listen";

/** The "Aa" button in the header with the reading settings. They change the page at once. */
export function Comfort({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const comfort = useComfort();
  const { missing } = useSpeech();
  const t = comfortText[lang];

  // Switching the language creates a new <html> element without the settings.
  useEffect(() => applyComfort(), [lang]);

  function close() {
    setOpen(false);
    button.current?.focus();
  }

  return (
    <div data-silent onKeyDown={(event) => { if (event.key === "Escape" && open) close(); }}>
      <button
        ref={button}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={t.open}
        title={t.open}
        className="grid h-11 min-w-11 cursor-pointer place-items-center rounded-full bg-mist px-3 font-bold hover:bg-sun aria-expanded:bg-ink aria-expanded:text-white"
      >
        <span aria-hidden>Aa</span>
      </button>
      {open && (
        <section
          id={panelId}
          aria-label={t.open}
          className="absolute top-full right-2 z-30 max-h-[80dvh] w-[min(25rem,calc(100%-1rem))] space-y-4 overflow-y-auto rounded-2xl border-2 border-ink bg-white p-4 shadow-xl sm:right-6"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">{t.open}</h2>
            <button type="button" onClick={close} className="min-h-11 cursor-pointer px-2 text-sm font-bold text-brand-dark hover:underline">{t.close}</button>
          </div>
          <Choice label={t.size} name="size" options={SIZES} value={comfort.size} onChange={(size) => setComfort({ size })} show={(size) => `${size}%`} />
          <Choice label={t.theme} name="theme" options={THEMES} value={comfort.theme} onChange={(theme) => setComfort({ theme })} show={(theme) => t.themes[theme]} />
          <Switch checked={comfort.wide} onChange={(wide) => setComfort({ wide })}>{t.wide}</Switch>
          <Switch checked={comfort.ruler} onChange={(ruler) => setComfort({ ruler })} text={t.rulerText}>{t.ruler}</Switch>
          <div className="space-y-4 border-t border-line pt-4">
            <h3 className="font-bold">{t.voice}</h3>
            <button
              type="button"
              onClick={() => { setOpen(false); void speak("page", [document.querySelector("main")], lang, true).then(() => document.getElementById("main")?.focus({ preventScroll: true })); }}
              className="min-h-11 w-full cursor-pointer rounded-xl bg-brand px-4 font-bold text-white hover:bg-brand-dark"
            >
              <span aria-hidden>🔊</span> {t.page}
            </button>
            <Choice label={t.rate} name="rate" options={RATES} value={comfort.rate} onChange={(rate) => setComfort({ rate })} show={(rate) => t.rates[`${rate}`]} />
            <Switch checked={comfort.auto} onChange={(auto) => setComfort({ auto })} text={t.autoText}>{t.auto}</Switch>
          </div>
          <div className="border-t border-line pt-3">
            <button type="button" onClick={() => setComfort(DEFAULTS)} className="min-h-11 cursor-pointer text-sm font-bold text-brand-dark hover:underline">{t.reset}</button>
            <p className="text-sm text-muted">{t.saved}</p>
          </div>
        </section>
      )}
      {missing === "page" && !open && <NoVoice lang={lang} className="absolute inset-x-2 top-full z-30 shadow-lg" />}
      {comfort.ruler && <Ruler />}
    </div>
  );
}

function Choice<T extends string | number>({ label, name, options, value, onChange, show }: {
  label: string; name: string; options: readonly T[]; value: T; onChange: (value: T) => void; show: (value: T) => string;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{label}</legend>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option} className="flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-xl border-2 border-line px-3 py-1 text-center text-sm font-semibold has-checked:border-brand has-checked:bg-study-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand">
            <input type="radio" name={`comfort-${name}`} checked={option === value} onChange={() => onChange(option)} className="sr-only" />
            {show(option)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Switch({ checked, onChange, text, children }: { checked: boolean; onChange: (checked: boolean) => void; text?: string; children: ReactNode }) {
  const id = useId();
  return (
    <div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
        <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} aria-describedby={text ? id : undefined} className="size-5 shrink-0 accent-brand" />
        {children}
      </label>
      {text && <p id={id} className="pl-8 text-sm text-muted">{text}</p>}
    </div>
  );
}

/** A clear line with a shaded page around it. It follows the pointer, a finger or the keyboard focus. */
function Ruler() {
  const line = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const move = (y: number) => line.current?.style.setProperty("transform", `translateY(calc(${y}px - 50%))`);
    const onPointer = (event: PointerEvent) => move(event.clientY);
    const onTouch = (event: TouchEvent) => move(event.touches[0].clientY);
    const onFocus = (event: FocusEvent) => {
      const target = event.target as Element;
      if (!target.matches(":focus-visible")) return;
      const { top, height } = target.getBoundingClientRect();
      move(top + Math.min(height / 2, 40));
    };
    move(window.innerHeight / 2);
    window.addEventListener("pointermove", onPointer);
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("focusin", onFocus);
    return () => {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("focusin", onFocus);
    };
  }, []);
  return <div ref={line} aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-20 h-16 border-y-2 border-brand shadow-[0_0_0_200vmax_rgb(23_32_61/0.35)]" />;
}
