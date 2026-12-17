import assert from "node:assert/strict";
import test from "node:test";
import { abroadChecked, abroadCountries, abroadSources, kzCosts, kzSteps } from "../src/data/abroad.ts";
import { admissions } from "../src/data/admissions.ts";
import { abroadStateSchema, budget, emptyAbroad, inTenge, tuitionPerYear } from "../src/lib/abroad.ts";
import universities from "../src/data/universities.json" with { type: "json" };

const country = (code) => abroadCountries.find((c) => c.code === code);

test("every country has texts in three languages and known sources", () => {
  const texts = [];
  for (const c of abroadCountries) {
    texts.push(c.school.summary, ...c.school.points.map((p) => p.text), c.funds.text, ...c.docs.map((d) => d.text), c.living.label);
    for (const p of [...c.school.points, ...c.docs, c.funds, c.living, ...c.costs]) {
      if (p.source) assert.ok(abroadSources[p.source], p.source);
    }
  }
  for (const s of kzSteps) texts.push(s.title, s.text);
  for (const t of texts) for (const lang of ["ru", "kk", "en"]) assert.ok(t[lang]?.length > 3, JSON.stringify(t));
  for (const url of Object.values(abroadSources)) assert.match(url, /^https:\/\//);
});

test("figures without an official source are left for the student", () => {
  for (const c of abroadCountries) for (const item of [c.living, ...c.costs]) {
    if (item.amount !== null && item.amount > 0) assert.ok(item.source, `${c.code} ${item.id} has a figure but no source`);
  }
});

test("Czech proof of funds follows the official formula", () => {
  assert.equal(15 * 3130 + 11 * 2 * 3130, country("CZ").funds.amount.value);
});

test("budget adds yearly costs for every year and one-time costs once", () => {
  const hu = country("HU");
  const result = budget(hu, kzCosts, { tuition: { currency: "USD", amount: 7000 }, years: 3, months: 12, amounts: {} });
  // living 800 x 12 + tuition 7000 per year; application 150 + exam 350 once
  assert.equal(result.yearly.USD, 800 * 12 + 7000);
  assert.equal(result.once.USD, 500);
  assert.equal(result.total.USD, (800 * 12 + 7000) * 3 + 500);
  assert.equal(result.once.KZT, 4325 + 95460);
  assert.deepEqual(result.missing, ["passport", "translation"]);
  const own = budget(hu, kzCosts, { tuition: null, years: 3, months: 10, amounts: { passport: 30000, living: 600 } });
  assert.equal(own.yearly.USD, 6000);
  assert.equal(own.once.KZT, 4325 + 95460 + 30000);
});

test("semester fees double and tenge needs every rate", () => {
  assert.equal(tuitionPerYear(1200, "semester"), 2400);
  assert.equal(tuitionPerYear(7000, "year"), 7000);
  assert.equal(inTenge({ USD: 100, KZT: 500 }, {}), null);
  assert.equal(inTenge({ USD: 100, KZT: 500 }, { USD: 500 }), 50500);
});

test("stored state is validated", () => {
  assert.ok(abroadStateSchema.safeParse(emptyAbroad()).success);
  assert.ok(abroadStateSchema.safeParse({ ...emptyAbroad(), country: "US" }).success);
  assert.ok(!abroadStateSchema.safeParse({ ...emptyAbroad(), country: "FR" }).success);
  assert.ok(!abroadStateSchema.safeParse({ ...emptyAbroad(), rates: { USD: -1 } }).success);
});

test("every country points to a university of that country with fee data", () => {
  for (const c of abroadCountries) {
    const u = universities.find((x) => x.id === c.university);
    assert.equal(u?.country, c.code, c.university);
    assert.ok(admissions[c.university], c.university);
  }
});

test("MIT budget matches its official cost of attendance", () => {
  const mit = country("US");
  const tuition = { currency: "USD", amount: admissions.mit.programmes[0].fee };
  const result = budget(mit, [], { tuition, years: 1, months: 12, amounts: {} });
  // 2026-27: tuition 66,720 + fee 420 + housing 14,090 + food 8,104 + books 930 + personal 2,496,
  // plus the 75 USD application, the 185 USD visa fee and the 350 USD SEVIS fee
  assert.equal(result.total.USD, 92760 + 75 + 185 + 350);
  assert.deepEqual(result.missing, []);
});

test("review dates are real days and not later than the research", () => {
  for (const [id, intake] of Object.entries(admissions)) {
    if (!intake.reviewed) continue;
    assert.match(intake.reviewed, /^\d{4}-\d{2}-\d{2}$/, id);
    assert.ok(intake.reviewed <= abroadChecked, id);
  }
  for (const id of ["tsu", "mit", "qmul", "tum"]) assert.equal(admissions[id].reviewed, "2026-12-17", id);
});

test("German blocked account is twelve monthly amounts", () => {
  assert.equal(country("DE").funds.amount.value, 992 * 12);
});
