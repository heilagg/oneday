import assert from "node:assert/strict";
import test from "node:test";
import { contextQuestions, historyContexts, historyQuestions, historyTopics } from "../src/data/history.ts";
import { passages, readingQuestions, readingTopics } from "../src/data/reading.ts";
import { dueMistakes, emptyProgress, getQuestion, mockKeys, order, practiceKeys, progressSchema, record, SUBJECTS, weakTopics } from "../src/lib/trainer.ts";

const langs = ["ru", "kk", "en"];
const words = (s) => s.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;

test("every question has four different options and texts in three languages", () => {
  const all = [...historyQuestions, ...contextQuestions, ...readingQuestions];
  assert.equal(new Set(all.map((x) => x.id)).size, all.length);
  for (const x of all) {
    assert.equal(x.options.length, 4, x.id);
    for (const lang of langs) {
      assert.ok(x.prompt[lang].trim() && x.why[lang].trim(), `${x.id} ${lang}`);
      assert.equal(new Set(x.options.map((o) => o[lang].trim())).size, 4, `${x.id} ${lang}`);
    }
  }
  for (const x of [...historyQuestions, ...contextQuestions]) assert.ok(Object.hasOwn(historyTopics, x.topic), x.id);
  for (const x of readingQuestions) assert.ok(Object.hasOwn(readingTopics, x.topic), x.id);
});

test("history contexts have five questions each", () => {
  for (const c of historyContexts) assert.equal(contextQuestions.filter((x) => x.context === c.id).length, 5, c.id);
  assert.ok(historyQuestions.length >= 40);
});

test("reading texts follow the specification: 60–100, 100–150 and 150–350 words with 2, 3 and 5 questions", () => {
  const limits = { 1: [60, 100, 2], 2: [100, 150, 3], 3: [150, 350, 5] };
  for (const p of passages) {
    const [min, max, n] = limits[p.size];
    const count = words(p.text.ru);
    assert.ok(count >= min && count <= max, `${p.id}: ${count} words`);
    assert.equal(readingQuestions.filter((x) => x.context === p.id).length, n, p.id);
    for (const lang of langs) assert.ok(words(p.text[lang]) >= min * 0.7, `${p.id} ${lang}`);
  }
});

test("mock tests have the real number of questions and no repeats", () => {
  for (const [subject, spec] of Object.entries(SUBJECTS)) {
    for (let seed = 1; seed < 200; seed++) {
      const keys = mockKeys(subject, seed);
      assert.equal(keys.length, spec.questions, subject);
      assert.equal(new Set(keys).size, keys.length);
      assert.ok(keys.every((k) => getQuestion(k)?.subject === subject));
    }
  }
  const history = mockKeys("history", 5).map(getQuestion);
  assert.equal(history.filter((q) => q.context).length, 10);
  assert.equal(new Set(history.filter((q) => q.context).map((q) => q.context.id)).size, 2);
});

test("practice can be filtered by topic and option order is a stable permutation", () => {
  assert.ok(practiceKeys("numeracy", "05", 3).every((k) => getQuestion(k).topic === "05"));
  assert.ok(practiceKeys("history", "context", 3).every((k) => getQuestion(k).context));
  assert.ok(practiceKeys("reading", "idea", 3).every((k) => getQuestion(k).topic === "idea"));
  assert.deepEqual(order("h:atlakh"), order("h:atlakh"));
  assert.deepEqual([...order("n:pattern:5")].sort(), [0, 1, 2, 3]);
  for (const bad of ["h:nope", "n:pattern:x", "n:none:5", "x:atlakh", "h:atlakh:1", "n:pattern:1e3"]) assert.equal(getQuestion(bad), null, bad);
});

test("mistakes come back and leave after three correct answers", () => {
  const q = getQuestion("h:atlakh");
  let p = record(emptyProgress(), q, false, 1000);
  assert.deepEqual(dueMistakes(p, 1000), ["h:atlakh"]);
  p = record(p, q, true, 2000);
  assert.deepEqual(dueMistakes(p, 2000), []);
  p = record(p, q, true, 2000 + 86_400_000);
  p = record(p, q, true, 2000 + 5 * 86_400_000);
  assert.deepEqual(p.mistakes, {});
  assert.deepEqual(p.topics["history/medieval"], { right: 3, total: 4 });
  const weak = weakTopics(record(record(record(emptyProgress(), q, false, 1), q, false, 2), q, true, 3));
  assert.equal(weak[0].topic, "medieval");
});

test("stored progress drops unknown keys and rejects damaged data", () => {
  const parsed = progressSchema.parse({
    topics: { "history/medieval": { right: 1, total: 2 }, "history/__proto__": { right: 1, total: 1 }, "x/y": { right: 0, total: 1 } },
    mistakes: { "h:atlakh": { box: 1, due: 5 }, "h:gone": { box: 0, due: 1 } }, mocks: [],
  });
  assert.deepEqual(Object.keys(parsed.mistakes), ["h:atlakh"]);
  assert.deepEqual(Object.keys(parsed.topics), ["history/medieval"]);
  assert.equal(progressSchema.safeParse({ topics: {}, mistakes: { "h:atlakh": { box: 9, due: 1 } }, mocks: [] }).success, false);
});
