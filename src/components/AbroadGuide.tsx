"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { abroadChecked, abroadCountries, abroadSources, kzCosts, kzSteps, type AbroadCountry, type AbroadSource, type CostItem, type Currency } from "@/data/abroad";
import type { Lang } from "@/i18n";
import { abroadText } from "@/i18n/abroad";
import { abroadStateSchema, budget, emptyAbroad, inTenge, usedCurrencies, type AbroadState, type Money } from "@/lib/abroad";
import { secondary } from "./Student";

export type AbroadProgramme = { id: string; name: string; perYear: number | null; currency: Currency };
type Props = {
  lang: Lang;
  countryNames: Record<string, string>;
  schools: Record<string, { id: string; name: string; programmes: AbroadProgramme[] }>;
};

const KEY = "oneday-abroad-v1";
// Chrome has no Kazakh number format and would show English commas. Russian numbers look the same as Kazakh ones.
const locale = { ru: "ru-RU", kk: "ru-RU", en: "en-US" } as const;

function load(): AbroadState {
  try {
    const parsed = abroadStateSchema.safeParse(JSON.parse(localStorage.getItem(KEY) ?? "null"));
    if (parsed.success) return parsed.data;
  } catch { /* storage is blocked or damaged */ }
  return emptyAbroad();
}

function persist(state: AbroadState) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage is blocked */ }
}

const subscribe = () => () => {};
/** The guide keeps the student's amounts in the browser, so it renders only there. */
export function AbroadGuide(props: Props) {
  const browser = useSyncExternalStore(subscribe, () => true, () => false);
  return browser ? <Guide {...props} /> : <div className="min-h-96" />;
}

function Source({ id, lang }: { id?: AbroadSource; lang: Lang }) {
  if (!id) return null;
  return <a className="ml-1 whitespace-nowrap text-sm font-semibold text-brand-dark underline" href={abroadSources[id]} target="_blank" rel="noreferrer">
    {abroadText[lang].source} ↗
  </a>;
}

function Guide({ lang, countryNames, schools }: Props) {
  const t = abroadText[lang];
  const [state, setState] = useState<AbroadState>(() => {
    const saved = load();
    // A country in the link (from a university card or the roadmap) wins over the saved one.
    const fromUrl = new URLSearchParams(window.location.search).get("country");
    const country = abroadCountries.find((c) => c.code === fromUrl)?.code ?? saved.country;
    return { ...saved, country };
  });
  const update = (next: Partial<AbroadState>) => setState((old) => {
    const merged = { ...old, ...next };
    persist(merged);
    return merged;
  });
  const pick = (code: AbroadCountry["code"]) => {
    update({ country: code, programme: null, free: false });
    const params = new URLSearchParams(window.location.search);
    params.set("country", code);
    window.history.replaceState(null, "", `?${params}`);
  };
  const country = abroadCountries.find((c) => c.code === state.country);

  return (
    <div className="space-y-8">
      <section aria-labelledby="pick">
        <h2 id="pick" className="mb-3 text-xl font-bold">{t.pick}</h2>
        <div className="flex flex-wrap gap-2">
          {abroadCountries.map((c) => (
            <button key={c.code} type="button" aria-pressed={state.country === c.code} onClick={() => pick(c.code)}
              className={`min-h-11 cursor-pointer rounded-full border px-4 font-semibold ${state.country === c.code ? "border-brand bg-brand text-white" : "border-line hover:border-brand"}`}>
              {countryNames[c.code]}
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted">{t.honest}</p>
      </section>

      {country && <Country key={country.code} lang={lang} country={country} name={countryNames[country.code]} school={schools[country.university]}
        state={state} update={update} />}
    </div>
  );
}

function Country({ lang, country, name, school, state, update }: {
  lang: Lang; country: AbroadCountry; name: string; school: Props["schools"][string];
  state: AbroadState; update: (next: Partial<AbroadState>) => void;
}) {
  const t = abroadText[lang];
  const format = (value: number) => new Intl.NumberFormat(locale[lang], { maximumFractionDigits: 2 }).format(value);
  const money = (m: Money) => {
    const parts = Object.entries(m).filter(([, v]) => v).map(([c, v]) => `${format(v as number)} ${c}`);
    return parts.length ? parts.join(" + ") : "0";
  };
  // Without a known fee the country has its own tuition line, where the student enters the price.
  const ownTuition = country.costs.some((c) => c.id === "tuition");
  const programme = ownTuition ? undefined : school.programmes.find((p) => p.id === state.programme) ?? school.programmes[0];
  const tuition = !state.free && programme?.perYear ? { currency: programme.currency, amount: programme.perYear } : null;
  // Amounts are saved per country, except the costs in Kazakhstan, which are the same for every country.
  const keyOf = (id: string) => kzCosts.some((c) => c.id === id) ? `kz:${id}` : `${country.code}:${id}`;
  const amounts = Object.fromEntries([country.living, ...country.costs, ...kzCosts]
    .filter((c) => keyOf(c.id) in state.amounts).map((c) => [c.id, state.amounts[keyOf(c.id)]]));
  const result = budget(country, kzCosts, { tuition, years: state.years, months: state.months, amounts });
  const rates = usedCurrencies(result.total);
  const tenge = inTenge(result.total, state.rates);
  const per = (item: CostItem) => item.per === "once" ? t.perOnce : item.per === "month" ? t.perMonth : t.perYear;
  const verdictStyle = { yes: "bg-documents-soft text-documents", conditional: "bg-sun-soft text-ink", ask: "bg-exam-soft text-exam" }[country.school.verdict];

  const steps = [
    ...kzSteps.map((s) => ({ id: `kz:${s.id}`, title: s.title[lang], text: s.text[lang], source: s.source })),
  ];
  const own = country.docs.map((d, i) => ({ id: `${country.code}:${i}`, text: d.text[lang], source: d.source }));
  const all = [...steps.map((s) => s.id), ...own.map((d) => d.id)];
  const done = new Set(state.done);
  const toggle = (id: string) => update({ done: done.has(id) ? state.done.filter((d) => d !== id) : [...state.done, id] });
  const setAmount = (id: string, raw: string) => {
    const value = raw.trim() === "" ? null : Number(raw.replace(/\s/g, "").replace(",", "."));
    if (value !== null && (!Number.isFinite(value) || value < 0 || value > 1e10)) return;
    update({ amounts: { ...state.amounts, [keyOf(id)]: value } });
  };

  return (
    <>
      <section aria-labelledby="school" className="rounded-3xl border border-line p-5 sm:p-7">
        <p className="font-semibold text-muted">{name} · {school.name}</p>
        <h2 id="school" className="mt-1 text-2xl font-bold">{t.school}</h2>
        <p className="mt-4"><span className={`rounded-full px-3 py-1 text-sm font-bold ${verdictStyle}`}>{t.verdicts[country.school.verdict]}</span></p>
        <p className="mt-3 text-lg font-semibold">{country.school.summary[lang]}</p>
        <ul className="mt-4 list-disc space-y-2 pl-5">
          {country.school.points.map((p, i) => <li key={i}>{p.text[lang]}<Source id={p.source} lang={lang} /></li>)}
        </ul>
      </section>

      <section aria-labelledby="budget" className="rounded-3xl border border-line p-5 sm:p-7">
        <h2 id="budget" className="text-2xl font-bold">{t.budget}</h2>
        <p className="mt-2 text-muted">{t.budgetLead}</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {programme && <label className="block sm:col-span-3">
            <span className="mb-1 block font-semibold">{t.programme}</span>
            <select className="min-h-11 w-full rounded-xl border border-line bg-white px-3" value={programme?.id ?? ""}
              onChange={(e) => update({ programme: e.target.value })}>
              {school.programmes.map((p) => <option key={p.id} value={p.id}>
                {p.name}{p.perYear ? ` · ${format(p.perYear)} ${p.currency} ${t.perYear}` : ""}
              </option>)}
            </select>
          </label>}
          {programme && <label className="flex items-center gap-3 sm:col-span-3">
            <input type="checkbox" className="size-5" checked={state.free} onChange={(e) => update({ free: e.target.checked })} />
            <span>{t.free}</span>
          </label>}
          <label className="block">
            <span className="mb-1 block font-semibold">{t.years}</span>
            <input type="number" inputMode="numeric" min={1} max={8} className="min-h-11 w-full rounded-xl border border-line px-3" value={state.years}
              onChange={(e) => { const v = Number(e.target.value); if (Number.isInteger(v) && v >= 1 && v <= 8) update({ years: v }); }} />
          </label>
          <label className="block">
            <span className="mb-1 block font-semibold">{t.months}</span>
            <input type="number" inputMode="numeric" min={1} max={12} className="min-h-11 w-full rounded-xl border border-line px-3" value={state.months}
              onChange={(e) => { const v = Number(e.target.value); if (Number.isInteger(v) && v >= 1 && v <= 12) update({ months: v }); }} />
          </label>
        </div>

        <ul className="mt-6 divide-y divide-line border-y border-line">
          {programme && <li className="flex flex-wrap items-baseline justify-between gap-2 py-3">
            <span className="font-semibold">{t.tuition}</span>
            <span>{tuition ? `${format(tuition.amount)} ${tuition.currency} ${t.perYear}` : state.free ? "0" : <span className="text-exam">{t.noFigure}</span>}
              {tuition && <span className="block text-right text-sm text-muted">{t.overStudy}: {format(tuition.amount * result.years)} {tuition.currency}</span>}</span>
          </li>}
          {result.lines.map(({ item, amount, total }) => (
            <li key={item.id} className="grid gap-2 py-3 sm:grid-cols-[1fr_auto] sm:gap-6">
              <div>
                <span className="font-semibold">{item.label[lang]}</span>
                {item.note && <span className="mt-1 block text-sm text-muted">{item.note[lang]}<Source id={item.source} lang={lang} /></span>}
                {!item.note && <Source id={item.source} lang={lang} />}
              </div>
              <div className="sm:text-right">
                <label className="flex items-center gap-2 sm:justify-end">
                  <input type="text" inputMode="decimal" aria-label={`${item.label[lang]}, ${item.currency}`}
                    placeholder={t.enter} className={`min-h-11 w-32 rounded-xl border px-3 ${amount === null ? "border-exam" : "border-line"}`}
                    defaultValue={amount ?? ""} onChange={(e) => setAmount(item.id, e.target.value)} />
                  <span className="text-sm whitespace-nowrap">{item.currency} {per(item)}</span>
                </label>
                <span className={`mt-1 block text-sm ${amount === null ? "text-exam" : "text-muted"}`}>
                  {amount === null ? t.noFigure : item.per !== "once" && total !== null ? `${t.overStudy}: ${format(total)} ${item.currency}` : ""}
                </span>
              </div>
            </li>
          ))}
        </ul>

        <dl className="mt-6 grid gap-3 sm:grid-cols-3" aria-live="polite">
          {[[t.once, result.once], [t.yearly, result.yearly], [t.total, result.total]].map(([label, m]) => (
            <div key={label as string} className="rounded-2xl bg-mist p-4">
              <dt className="text-sm font-semibold text-muted">{label as string}</dt>
              <dd className="mt-1 text-lg font-bold">{money(m as Money)}</dd>
            </div>
          ))}
        </dl>
        {result.missing.length > 0 && <p className="mt-3 rounded-xl bg-sun-soft p-3 text-sm font-semibold">{t.missing}</p>}

        <div className="mt-6">
          <h3 className="text-lg font-bold">{t.rates}</h3>
          <p className="mt-1 text-sm text-muted">{t.ratesLead} <a className="font-semibold text-brand-dark underline" href={abroadSources.rates} target="_blank" rel="noreferrer">{t.ratesLink} ↗</a></p>
          <div className="mt-3 flex flex-wrap gap-3">
            {rates.map((c) => (
              <label key={c} className="block">
                <span className="mb-1 block text-sm font-semibold">{t.rate(c)}</span>
                <input type="text" inputMode="decimal" className="min-h-11 w-32 rounded-xl border border-line px-3" defaultValue={state.rates[c] ?? ""}
                  onChange={(e) => {
                    const v = Number(e.target.value.replace(",", "."));
                    const next = { ...state.rates };
                    if (e.target.value.trim() && Number.isFinite(v) && v > 0 && v <= 1e6) next[c] = v; else delete next[c];
                    update({ rates: next });
                  }} />
              </label>
            ))}
          </div>
          <p className="mt-3 text-lg font-bold" aria-live="polite">{tenge === null ? <span className="text-base font-normal text-muted">{t.needRates}</span> : `${t.tenge}: ${format(tenge)} ₸`}</p>
        </div>

        <div className="mt-6 rounded-2xl bg-study-soft p-4">
          <h3 className="font-bold">{t.funds}</h3>
          <p className="mt-1">{country.funds.text[lang]}<Source id={country.funds.source} lang={lang} /></p>
        </div>
      </section>

      <section aria-labelledby="docs" className="rounded-3xl border border-line p-5 sm:p-7">
        <h2 id="docs" className="text-2xl font-bold">{t.docs}</h2>
        <p className="mt-2 text-muted">{t.docsLead} <strong>{t.progress(all.filter((id) => done.has(id)).length, all.length)}</strong></p>
        <h3 className="mt-5 text-lg font-bold">{t.kz}</h3>
        <ul className="mt-2 space-y-3">
          {steps.map((s) => (
            <li key={s.id}>
              <label className="flex cursor-pointer gap-3">
                <input type="checkbox" className="mt-1 size-5 shrink-0" checked={done.has(s.id)} onChange={() => toggle(s.id)} />
                <span><span className="font-semibold">{s.title}.</span> {s.text}<Source id={s.source} lang={lang} /></span>
              </label>
            </li>
          ))}
        </ul>
        <h3 className="mt-6 text-lg font-bold">{t.there(name)}</h3>
        <ul className="mt-2 space-y-3">
          {own.map((d) => (
            <li key={d.id}>
              <label className="flex cursor-pointer gap-3">
                <input type="checkbox" className="mt-1 size-5 shrink-0" checked={done.has(d.id)} onChange={() => toggle(d.id)} />
                <span>{d.text}<Source id={d.source} lang={lang} /></span>
              </label>
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link className={secondary} href={`/${lang}/universities/${school.id}`}>{t.card} →</Link>
        <Link className={secondary} href={`/${lang}/roadmap?goal=abroad&country=${country.code}`}>{t.plan} →</Link>
      </div>
      <p className="text-sm text-muted">{t.checked(abroadChecked)} {t.storage}</p>
      <button type="button" className="min-h-11 cursor-pointer text-sm font-semibold text-exam underline"
        onClick={() => { update({ amounts: {}, rates: {}, done: [], programme: null, free: false }); location.reload(); }}>
        {t.reset}
      </button>
    </>
  );
}
