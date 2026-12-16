import assert from "node:assert/strict";
import test from "node:test";
import { addScore, emptyStudent, progress, savePlan, studentSchema, toggle } from "../src/lib/student.ts";

const score = { at: 0, profile: "computing", detailed: false, values: { total: "91" } };
const plan = {
  id: "programme-kbtu-6b06110:2028:grant:KZ", school: "kbtu", programme: "6b06110",
  goal: "grant", year: 2028, grade: 10, score, steps: ["study:10","doc:id"], done: [],
};

test("updating a programme plan preserves tasks without duplicating attempts", () => {
  const initial = studentSchema.parse(savePlan(emptyStudent,plan));
  assert.equal(initial.scores.length,1);
  const marked = savePlan(initial, { ...initial.plans[0], done: toggle([], "doc:id") });
  assert.deepEqual(progress(marked.plans[0]), { done: 1, total: 2, percent: 50 });
  assert.equal(marked.scores.length,1);
  const update = savePlan(marked, { ...marked.plans[0], score: { ...score, values:{ total:"98" } } });
  assert.equal(update.plans.length,1);
  assert.equal(update.scores.length,2);
  assert.deepEqual(update.plans[0].done,["doc:id"]);
  assert.equal(addScore(update, update.scores[0]),update);
  assert.deepEqual(initial.plans[0].done,[]);
});

test("distinct plans retain independent completion and score snapshots", () => {
  const first = savePlan(emptyStudent, { ...plan, done:["study:10"] });
  const next = savePlan(first, { ...plan, id:"another", goal:"paid" });
  assert.deepEqual(next.plans.map(p => progress(p).percent), [0,50]);
  assert.equal(next.scores.length,1);
  assert.equal(studentSchema.safeParse({ ...next, schools:["../"] }).success,false);
});
