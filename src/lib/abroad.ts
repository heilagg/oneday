// Budget for studying abroad. Amounts stay in their own currency; tenge appears only when the student
// enters exchange rates, because rates change daily and we do not guess them.
import { z } from "zod";
import { currencies, type AbroadCountry, type CostItem, type Currency } from "../data/abroad.ts";

export type Money = Partial<Record<Currency, number>>;

export type BudgetInput = {
  /** Yearly tuition, already converted from semester fees. null when the student studies for free. */
  tuition: { currency: Currency; amount: number } | null;
  years: number;
  months: number;
  /** Student overrides by cost id; null clears an amount. */
  amounts: Record<string, number | null>;
};

export type BudgetLine = { item: CostItem; amount: number | null; total: number | null };

export function tuitionPerYear(fee: number, period: "year" | "semester" | "credit") {
  return period === "semester" ? fee * 2 : period === "year" ? fee : null;
}

function add(money: Money, currency: Currency, value: number) {
  money[currency] = (money[currency] ?? 0) + value;
}

/** One line per cost with what it adds over the whole study, and the totals per currency. */
export function budget(country: AbroadCountry, kz: CostItem[], input: BudgetInput) {
  const years = Math.min(Math.max(Math.round(input.years), 1), 8);
  const months = Math.min(Math.max(Math.round(input.months), 1), 12);
  const once: Money = {}, yearly: Money = {}, total: Money = {};
  const lines: BudgetLine[] = [];
  for (const item of [country.living, ...country.costs, ...kz]) {
    const own = input.amounts[item.id];
    const amount = own !== undefined ? own : item.amount;
    let sum: number | null = null;
    if (amount !== null && Number.isFinite(amount) && amount >= 0) {
      if (item.per === "once") { sum = amount; add(once, item.currency, amount); }
      else {
        const perYear = item.per === "month" ? amount * months : amount;
        sum = perYear * years;
        add(yearly, item.currency, perYear);
      }
      add(total, item.currency, sum);
    }
    lines.push({ item, amount, total: sum });
  }
  if (input.tuition) {
    add(yearly, input.tuition.currency, input.tuition.amount);
    add(total, input.tuition.currency, input.tuition.amount * years);
  }
  const missing = lines.filter((line) => line.amount === null).map((line) => line.item.id);
  return { years, months, once, yearly, total, lines, missing };
}

/** Sum in tenge, or null while a rate for any currency in use is missing. */
export function inTenge(money: Money, rates: Partial<Record<Currency, number>>) {
  let sum = 0;
  for (const [currency, value] of Object.entries(money) as [Currency, number][]) {
    if (!value) continue;
    const rate = currency === "KZT" ? 1 : rates[currency];
    if (!rate || rate <= 0) return null;
    sum += value * rate;
  }
  return Math.round(sum);
}

export const usedCurrencies = (money: Money) =>
  currencies.filter((c) => c !== "KZT" && (money[c] ?? 0) > 0);

const amount = z.number().finite().min(0).max(1e10).nullable();
export const abroadStateSchema = z.object({
  country: z.enum(["TR", "KR", "CZ", "CN", "HU", "RU", "US", "GB", "DE"]).nullable(),
  programme: z.string().max(80).nullable(),
  free: z.boolean(),
  years: z.number().int().min(1).max(8),
  months: z.number().int().min(1).max(12),
  amounts: z.record(z.string().max(40), amount).refine((r) => Object.keys(r).length <= 40),
  rates: z.partialRecord(z.enum(currencies), z.number().finite().positive().max(1e6)),
  done: z.array(z.string().max(60)).max(60),
});
export type AbroadState = z.infer<typeof abroadStateSchema>;

export const emptyAbroad = (): AbroadState => ({
  country: null, programme: null, free: false, years: 4, months: 12, amounts: {}, rates: {}, done: [],
});
