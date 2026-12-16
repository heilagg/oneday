import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import * as data from "../src/data/compass.ts";
import { answersSchema, emptyAnswers, scoreCareers, completion } from "../src/lib/compass.ts";

const careers = JSON.parse(readFileSync(new URL("../src/data/careers.json", import.meta.url)));

function texts(value, path = "") {
  if (value && typeof value === "object" && "ru" in value && "kk" in value && "en" in value) {
    for (const lang of ["ru", "kk", "en"]) assert.ok(value[lang]?.trim(), `${path}.${lang} is empty`);
    return;
  }
  if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) texts(v, path + "." + k);
}

test("every text exists in three languages", () => {
  for (const name of ["types", "activities", "interestScale", "experiences", "subjects", "marks", "achievements",
    "helpRequests", "tasks", "values", "valueNames", "conditions", "areaNames", "skillNames"]) texts(data[name], name);
});

test("four activities per type, every value three times, tasks have four different options", () => {
  for (const t of data.TYPES) assert.equal(data.activities.filter((x) => x.type === t).length, 4);
  for (const v of data.VALUES) assert.equal(data.valuePairs.flat().filter((x) => x === v).length, 3);
  for (const task of data.tasks) {
    assert.equal(task.options.length, 4);
    for (const lang of ["ru", "kk", "en"]) assert.equal(new Set(task.options.map((o) => o[lang])).size, 4, task.id);
  }
  assert.equal(new Set(data.activities.map((x) => x.id)).size, data.activities.length);
});

test("career profiles match the careers and their UNT subjects", () => {
  assert.deepEqual(Object.keys(data.profiles).sort(), careers.map((c) => c.id).sort());
  for (const c of careers) {
    const expected = c.entSubjects.length ? c.entSubjects.join("-") : "creative";
    assert.equal(data.profiles[c.id].subjects, expected, c.id);
    assert.ok(Object.hasOwn(data.conditions.subjects.options, expected));
  }
});

function answer({ like, done = [], marks = {}, wins = [], conditions = {} }) {
  const a = emptyAnswers();
  for (const x of data.activities) a.interests[x.id] = like.includes(x.type) ? 3 : 0;
  a.experiences = done;
  a.marks = marks;
  for (const t of data.tasks) a.tasks[t.id] = 0;
  a.values = data.valuePairs.map(([x, y]) => wins.includes(y) && !wins.includes(x) ? 1 : 0);
  a.conditions = conditions;
  return answersSchema.parse(a);
}

test("a student who likes science and people, has top biology marks and accepts shifts gets medicine first", () => {
  const result = scoreCareers(answer({
    like: ["I", "S"], done: ["science", "care"], marks: { biology: "5", chemistry: "5", math: "4" }, wins: ["help", "growth"],
    conditions: { study: "long", shifts: "yes", people: "yes", place: "people", subjects: "biology-chemistry" },
  }));
  assert.equal(result.careers[0].id, "doctor");
  assert.equal(result.careers[0].match, "strong");
  assert.deepEqual(result.code.slice(0, 2).sort(), ["I", "S"]);
});

test("conditions and subjects change the ranking and explain why", () => {
  const base = { like: ["I", "C"], done: ["code"], marks: { informatics: "5", math: "5" }, wins: ["growth", "free"] };
  const it = scoreCareers(answer({ ...base, conditions: { subjects: "math-informatics", people: "quiet", place: "office" } }));
  assert.equal(it.careers[0].id, "programmer");
  assert.ok(it.careers[0].reasons.some((r) => r.kind === "subjects"));
  const doctor = it.careers.find((c) => c.id === "doctor");
  assert.ok(doctor.concerns.some((c) => c.kind === "subjects"));
  assert.ok(doctor.concerns.some((c) => c.kind === "people"));
});

test("interest without evidence asks to try; evidence without interest asks whether it is wanted", () => {
  const tryIt = scoreCareers(answer({ like: ["A", "E"], marks: { art: "3", language: "3", english: "3" } }));
  assert.equal(tryIt.careers.find((c) => c.id === "journalist").match, "try");
  const able = scoreCareers(answer({ like: ["S"], marks: { math: "5", geography: "5", history: "5" }, done: ["order"] }));
  assert.equal(able.careers.find((c) => c.id === "economist").match, "able");
});

test("damaged or foreign answers are rejected", () => {
  assert.equal(answersSchema.safeParse({ ...emptyAnswers(), interests: { r1: 7 } }).success, false);
  assert.equal(answersSchema.safeParse({ ...emptyAnswers(), help: ["solve", "tech", "text", "listen"] }).success, false);
  assert.equal(answersSchema.safeParse({ ...emptyAnswers(), conditions: { study: "forever" } }).success, false);
  assert.equal(answersSchema.safeParse({ ...emptyAnswers(), values: [0] }).success, false);
  assert.equal(answersSchema.safeParse({ ...emptyAnswers(), interests: { __proto__: 1 } }).success, true);
  assert.deepEqual(completion(emptyAnswers()), { interests: false, tasks: false, values: false, conditions: false });
});
