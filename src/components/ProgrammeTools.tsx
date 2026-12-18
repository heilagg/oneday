"use client";

import { Favorite } from "./Student";
import Link from "next/link";
import { useRef, useSyncExternalStore, type ReactNode } from "react";
import { admissions, sources, type Intake, type Programme } from "@/data/admissions";
import type { Lang } from "@/i18n";
import { calculator } from "@/i18n/calculator";
import { labels } from "@/i18n/programmes";
import type { Pair, School } from "@/lib/programmes";
import { basePath } from "@/lib/site";

export type Catalogue = { lang: Lang; schools: School[]; pairs: Pair[] };
export type Choice = { school: School; p: Programme };
export const metrics = ["paid", "grant", "threshold", "result", "rural"] as const;
const keyOf = ({ school, p }: Choice) => school.id + "/" + p.id;
export const nameOf = (p: Programme, lang: Lang) => typeof p.name === "string" ? p.name : p.name[lang];

const storageKey = "oneday:comparison:v1";
const change = "oneday:programmes";
const limit = 4;
let fallback: string | undefined;
function storage() {
  if (fallback !== undefined) return fallback;
  try { return localStorage.getItem(storageKey) ?? ""; }
  catch { return ""; }
}
function subscribe(callback: () => void) {
  const events = ["storage", "popstate", change];
  events.forEach(event => window.addEventListener(event, callback));
  return () => events.forEach(event => window.removeEventListener(event, callback));
}
function save(items: Choice[]) {
  const value = items.map(keyOf).join(",");
  try { localStorage.setItem(storageKey, value); fallback = undefined; }
  catch { fallback = value; }
  window.dispatchEvent(new Event(change));
}

const empty = () => "";
const search = () => window.location.search;
export function useCatalogue({ lang, schools, pairs }: Catalogue, schoolId?: string) {
  const params = new URLSearchParams(useSyncExternalStore(subscribe, search, empty));
  const saved = useSyncExternalStore(subscribe, storage, empty);
  const t = labels[lang];
  const all = schools.flatMap(school => admissions[school.id].programmes.map(p => ({ school, p })));
  const selected = [...new Set(saved.split(","))]
    .map(key => all.find(c => keyOf(c) === key))
    .filter((c): c is Choice => !!c)
    .slice(0, limit);
  const local = schoolId ? all.filter(c => c.school.id === schoolId) : all;
  const region = ["kz", "abroad"].find(value => params.get("region") === value) ?? "all";
  const regional = schoolId || region === "all"
    ? local
    : local.filter(c => c.school.abroad === (region === "abroad"));
  const options = pairs.filter(pair => regional.some(c => c.p.profile === pair.id))
    .map(pair => ({ ...pair, name: pair.id === "creative" ? t.creative : pair.id === "separate" ? t.separate : pair.name }));
  const profile = options.find(pair => pair.id === params.get("profile"))?.id ?? "";
  const matches = regional.filter(c => !profile || c.p.profile === profile);
  const programme = schoolId ? matches.find(c => c.p.id === params.get("programme"))?.p.id ?? "" : "";
  const visible = programme ? matches.filter(c => c.p.id === programme) : matches;
  const plan = matches.find(c => keyOf(c) === params.get("plan"));
  function update(key: "profile" | "programme" | "region" | "plan", value: string) {
    const url = new URL(window.location.href);
    url.searchParams.delete("programme");
    if (key !== "plan") { url.searchParams.delete("plan"); url.searchParams.delete("resume"); }
    if (key === "profile" && !value) {
      url.searchParams.delete("grade");
      url.searchParams.delete("goal");
    }
    url.hash = "";
    if (key === "region" && value === "abroad") url.searchParams.delete("profile");
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
    window.history.replaceState(null, "", url);
    window.dispatchEvent(new Event(change));
  }
  function subjects(p: Programme) {
    if (p.profile === "creative" || p.profile === "separate") return t[p.profile];
    return pairs.find(pair => pair.id === p.profile)!.name;
  }
  return { resume: params.get("resume"), t, lang, region, profile, programme, plan, options, matches, visible, selected, update, subjects };
}

type State = ReturnType<typeof useCatalogue>;

export function Filters({ state, detail = false }: { state: State; detail?: boolean }) {
  const { t, lang, matches, visible, options, programme, profile, update } = state;
  const target = profile || (programme ? visible[0]?.p.profile : "");
  const plan = programme && visible[0] ? "&plan=" + encodeURIComponent(keyOf(visible[0])) : "";
  const css = "mt-1.5 min-h-12 w-full truncate rounded-xl border border-line bg-white px-3 text-base font-medium text-ink";
  return (
    <div className="mb-5 rounded-2xl bg-mist p-4 sm:p-5">
      <div className="flex flex-wrap items-end gap-3">
        {options.length > 1 && (
          <label className="min-w-0 basis-64 grow text-sm font-bold">
            {t.subjects}
            <select className={css} value={profile} onChange={e => update("profile", e.target.value)}>
              <option value="">{t.all}</option>
              {options.map(pair => <option key={pair.id} value={pair.id}>{pair.name}</option>)}
            </select>
          </label>
        )}
        {detail && (
          <label className="min-w-0 basis-64 grow text-sm font-bold">
            {t.programme}
            <select className={css} value={programme} onChange={e => update("programme", e.target.value)}>
              <option value="">{t.programmes}</option>
              {matches.map(({ p }) => <option key={p.id} value={p.id}>{p.code} {nameOf(p, lang)}</option>)}
            </select>
          </label>
        )}
        <div className="flex min-h-11 items-center gap-3 text-sm font-semibold">
          <span aria-live="polite">{t.count} · {visible.length}</span>
          {(programme || profile) && <button className="cursor-pointer px-1 py-2 text-brand-dark underline" onClick={() => update("profile", "")}>{t.reset}</button>}
        </div>
      </div>
      {options.length > 1 && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 text-sm text-muted">
          <p>{t.verify}</p>
          {target !== "separate" && (
            <Link className="py-2 font-bold text-brand-dark underline" href={`/${lang}/calculator${target ? "?profile=" + target + plan : ""}`}>
              {calculator[lang].nav} →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

export function Reference({ item, lang }: { item?: Intake["feeRef"]; lang: Lang }) {
  if (!item) return null;
  const t = labels[lang];
  const year = item.year ? `${item.year}/${String(item.year + 1).slice(-2)}` : t.undated;
  return (
    <a className="inline-block py-1 text-sm font-semibold text-brand-dark underline underline-offset-2"
      aria-label={t.link + " · " + year} href={sources[item.source]} target="_blank" rel="noreferrer">
      {year} ↗
    </a>
  );
}

export function Value({ choice: { school, p }, field, lang }: { choice: Choice; field: "fee" | typeof metrics[number]; lang: Lang }) {
  const data = admissions[school.id];
  const t = labels[lang];
  if (field === "fee") {
    // Chrome has no Kazakh number format and would show English commas. Russian numbers look the same as Kazakh ones.
    const prices = new Intl.NumberFormat(lang === "kk" ? "ru" : lang);
    return p.fee ? <>
      {prices.format(p.fee)} {data.currency} · {p.laterFee ? t.first : t[data.period]}{" "}
      <Reference item={p.feeRef ?? data.feeRef} lang={lang} />
      {p.laterFee && <div>{prices.format(p.laterFee)} {data.currency} ({t.later})</div>}
    </> : t.missing;
  }
  const ref = field === "result" || field === "rural" ? data.resultRef : data.scoreRef;
  return p[field] === undefined ? "—" : <>{p[field]} <Reference item={ref} lang={lang} /></>;
}

export function CompareButton({ state, choice }: { state: State; choice: Choice }) {
  const { selected, lang, t } = state;
  const active = selected.some(c => keyOf(c) === keyOf(choice));
  return (
    <div className="flex flex-wrap items-center gap-1">
    <Favorite id={choice.school.id} programme={choice.p.id} label={nameOf(choice.p, lang)} />
    <button type="button" aria-pressed={active}
      aria-label={`${t.add} · ${nameOf(choice.p, lang)} · ${choice.school.name}`}
      disabled={!active && selected.length >= limit}
      onClick={() => save(active ? selected.filter(c => keyOf(c) !== keyOf(choice)) : [...selected, choice])}
      className="min-h-11 cursor-pointer rounded-full border border-brand px-4 text-sm font-semibold text-brand-dark hover:bg-study-soft disabled:cursor-not-allowed disabled:opacity-45 aria-pressed:bg-brand aria-pressed:text-white">
      {active ? "✓ " + t.added : "+ " + t.add}
    </button>
    </div>
  );
}

export function Comparison({ state, detail = false }: { state: State; detail?: boolean }) {
  const { t, selected, lang, subjects } = state;
  const dialog = useRef<HTMLDialogElement>(null);
  if (!selected.length) return null;
  const remove = (choice: Choice) => {
    if (selected.length === 1) dialog.current?.close();
    save(selected.filter(c => keyOf(c) !== keyOf(choice)));
  };
  function destination(c: Choice, section: "admissions" | "deadlines") {
    const href = `${c.school.href}?programme=${c.p.id}#${section}`;
    return {
      href,
      onNavigate(event: { preventDefault(): void }) {
        dialog.current?.close();
        if (window.location.pathname.replace(/\/$/, "") !== basePath + c.school.href) return;
        // Query-only navigation keeps this component mounted. Notify both selectors immediately.
        event.preventDefault();
        window.history.pushState(null, "", href.slice(href.indexOf("?")));
        window.dispatchEvent(new Event(change));
        requestAnimationFrame(() => document.getElementById(section)?.scrollIntoView());
      },
    };
  }
  function row(label: string, render: (choice: Choice) => ReactNode) {
    return (
      <tr key={label} className="border-t border-line">
        <th scope="row" className="sticky left-0 w-28 bg-mist p-3 sm:w-40">{label}</th>
        {selected.map(c => <td className="p-3 align-top" key={keyOf(c)}>{render(c)}</td>)}
      </tr>
    );
  }
  return (
    <>
      <aside className="sticky bottom-3 z-10 mx-auto my-5 max-w-3xl rounded-2xl bg-ink p-3 text-white shadow-lg sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div aria-live="polite" className="text-sm">
            <strong>{t.selected} · {selected.length}/{limit}</strong>
            {selected.length === limit && <p className="max-w-xs">{t.limit}</p>}
            {selected.length === 1 && <p>{t.more}</p>}
          </div>
          {detail && <Link className="py-2 text-sm underline" href={`/${lang}/universities${state.profile ? "?profile=" + state.profile : ""}`}>{t.another}</Link>}
          <button className="min-h-11 cursor-pointer rounded-full bg-sun px-5 font-bold text-ink" onClick={() => dialog.current?.showModal()}>
            {t.compare} ({selected.length})
          </button>
        </div>
      </aside>
      <dialog ref={dialog} aria-labelledby="comparison-title"
        className="m-auto max-h-[90dvh] w-[96vw] max-w-6xl rounded-3xl text-ink backdrop:bg-ink/50">
        <div className="flex items-center justify-between gap-2 p-4">
          <h2 id="comparison-title" className="text-xl font-bold">{t.title}</h2>
          <button className="min-h-11 cursor-pointer rounded-full bg-mist px-4 font-bold whitespace-nowrap" onClick={() => dialog.current?.close()}>{t.close} ×</button>
        </div>
        <p className="px-4 pb-4 text-sm text-muted">{t.hint}</p>
        <div className="max-h-[60dvh] overflow-auto" tabIndex={0}>
          <table className="w-full border-separate border-spacing-0 text-left text-sm [&_td]:border-b [&_td]:border-line [&_th]:border-b [&_th]:border-line">
            <thead className="sticky top-0 z-10 bg-study-soft short:static">
              <tr>
                <th className="sticky left-0 z-10 bg-study-soft p-3">{t.programme}</th>
                {selected.map(c => (
                  <th key={keyOf(c)} scope="col" className="min-w-48 max-w-64 bg-study-soft p-3 align-top">
                    <Link className="text-brand-dark underline" {...destination(c, "admissions")}>{c.p.code} {nameOf(c.p, lang)}</Link>
                    <div className="mt-1 text-xs font-medium">{c.school.name}</div>
                    <button className="mt-1 min-h-10 cursor-pointer text-muted underline" onClick={() => remove(c)}>{t.remove}</button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {row(t.city, c => c.school.city)}
              {row(t.subjects, c => subjects(c.p))}
              {row(t.fee, c => <Value choice={c} field="fee" lang={lang} />)}
              {metrics.filter(field => selected.some(c => c.p[field] !== undefined))
                .map(field => row(t[field], c => <Value choice={c} field={field} lang={lang} />))}
              {row(t.dates, c => (
                <div className="space-y-3">
                  {c.school.deadlines.filter(d => !d.ids || d.ids.includes(c.p.id)).map(d => (
                    <div key={d.title}>
                      <span className="block text-muted">{d.title}</span>
                      <a className="font-semibold text-brand-dark underline" href={d.source} target="_blank" rel="noreferrer">
                        {d.date ?? t.unknown}{d.annual && " · " + t.annual} ↗
                      </a>
                    </div>
                  ))}
                  <Link className="inline-block font-semibold text-brand-dark underline" {...destination(c, "deadlines")}>{t.dates} →</Link>
                </div>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between gap-4 px-4 py-2 text-sm">
          <span className="text-muted">{t.saved}</span>
          <button className="min-h-11 cursor-pointer font-bold text-brand-dark" onClick={() => { dialog.current?.close(); save([]); }}>{t.clear}</button>
        </div>
      </dialog>
    </>
  );
}
