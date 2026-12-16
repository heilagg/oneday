import assert from "node:assert/strict";
import test from "node:test";
import { buildNumeracy, fmt, generators, numeracyTopics } from "../src/lib/numeracy.ts";

test("every topic of the specification has a generator", () => {
  assert.deepEqual([...new Set(generators.map((g) => g.topic))].sort(), Object.keys(numeracyTopics).sort());
});

test("numbers are formatted for each language", () => {
  assert.equal(fmt(1386, "ru"), "1 386");
  assert.equal(fmt(1386, "en"), "1,386");
  assert.equal(fmt(0.25, "kk"), "0,25");
  assert.equal(fmt(19800, "en"), "19,800");
});

test("2000 seeds per generator give four different, finite, positive options in every language", () => {
  for (const g of generators) {
    for (let seed = 1; seed <= 2000; seed++) {
      const q = buildNumeracy(g.id, seed);
      for (const lang of ["ru", "kk", "en"]) {
        const texts = [q.prompt[lang], q.why[lang], ...q.options.map((o) => o[lang])];
        for (const s of texts) assert.doesNotMatch(s, /NaN|undefined|Infinity|-\d|null/, `${g.id}#${seed} ${lang}: ${s}`);
        assert.equal(new Set(q.options.map((o) => o[lang])).size, 4, `${g.id}#${seed} ${lang}`);
      }
      if (q.figure?.kind === "bars") assert.ok(q.figure.items.every((x) => x.value > 0), `${g.id}#${seed}`);
    }
  }
});

// Independent checks: solve the task again from the numbers in the Russian prompt.
const nums = (s) => (s.replace(/ /g, "").match(/\d+(,\d+)?/g) ?? []).map((x) => Number(x.replace(",", ".")));
const first = (q) => nums(q.options[0].ru)[0];
const solvers = {
  consecutive: ([sum]) => sum / 3 + 1,
  tickets: ([total, adult, child, paid]) => total - (paid - total * child) / (adult - child),
  discount: ([price, p]) => price * (100 - p) / 100,
  taxi: ([base, per, x], q) => q.prompt.ru.includes("Сколько стоит") ? base + per * x : (x - base) / per,
  savings: ([first, step, months]) => months * first + step * months * (months - 1) / 2,
  strips: ([side, parts]) => 2 * (side + side / parts),
  fence: ([a, b]) => 2 * (a + b),
  floor: ([x, y, pack]) => Math.ceil(x * y / pack),
  cubes: ([edge, count]) => (4 * count + 2) * edge * edge,
  box: ([a, b, c]) => 2 * (a * b + a * c + b * c),
  probability: ([red, blue, green]) => blue / (red + blue + green),
};

test("answers agree with an independent solution", () => {
  for (const [id, solve] of Object.entries(solvers)) {
    for (let seed = 1; seed <= 500; seed++) {
      const q = buildNumeracy(id, seed);
      assert.equal(first(q), solve(nums(q.prompt.ru), q), `${id}#${seed}: ${q.prompt.ru}`);
    }
  }
  for (let seed = 1; seed <= 500; seed++) {
    const q = buildNumeracy("stats", seed);
    const v = q.figure.values, s = [...v].sort((a, b) => a - b);
    const expected = q.prompt.ru.includes("среднее") ? v.reduce((a, b) => a + b, 0) / v.length
      : q.prompt.ru.includes("медиану") ? s[(s.length - 1) / 2] : s.at(-1) - s[0];
    assert.equal(first(q), expected);
    const c = buildNumeracy("chart", seed), values = c.figure.items.map((x) => x.value);
    const named = c.figure.items.findIndex((x) => c.prompt.ru.includes(x.label.ru));
    assert.equal(first(c), values[named] * 100 / values.reduce((a, b) => a + b, 0));
  }
});
