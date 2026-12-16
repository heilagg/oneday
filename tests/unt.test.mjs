import assert from "node:assert/strict";
import test from "node:test";
import { assess, evaluateScores, practiceTargets, readScore } from "../src/lib/unt.ts";
import { admissions, profiles } from "../src/data/admissions.ts";

test("scores are nonnegative whole numbers within the selected scale", () => {
  for (const input of ["", "-1", "2.5", "1e2", "141", "abc"]) assert.equal(readScore(input, 140), null);
  assert.equal(readScore("0", 140), 0);
  assert.equal(evaluateScores(false, false, { total: "140" }).total, 140);
  assert.equal(evaluateScores(true, false, { total: "131" }).total, null);
});

test("total deficits and section deficits overlap", () => {
  const values = { history: "4", reading: "1", numeracy: "10", first: "40", second: "45" };
  const { total, subjectGap } = evaluateScores(false, true, values);
  assert.equal(total, 100);
  assert.equal(subjectGap, 3);
  assert.deepEqual(assess({ grant: 110, paid: 70 }, total, subjectGap), { grant: 10, paid: 3, threshold: null });
  assert.equal(evaluateScores(false, true, { ...values, first: "51" }).total, null);
  assert.equal(evaluateScores(false, true, { ...values, second: "" }).total, null);
});

test("creative programmes take two creative exams, history and reading", () => {
  const values = { history: "20", reading: "10", first: "50", second: "50" };
  assert.equal(evaluateScores(true, true, values).total, 130);
  assert.equal(evaluateScores(true, true, { ...values, second: "2" }).subjectGap, 3);
  assert.equal(evaluateScores(false, true, values).total, null);
});

test("only explicit thresholds count for a funding route", () => {
  assert.deepEqual(assess({ grant: 100, paid: 70 }, 100, 0), { grant: 0, paid: 0, threshold: null });
  assert.deepEqual(assess({ threshold: 110, result: 95 }, 92, 0), { grant: null, paid: null, threshold: 18 });
  assert.deepEqual(assess({}, 140, 0), { grant: null, paid: null, threshold: null });
});

test("every selectable pair has data and thresholds fit its scale", () => {
  const entries = Object.values(admissions).flatMap(school => school.programmes);
  for (const profile of Object.keys(profiles).filter(id => id !== "separate")) {
    const choices = entries.filter(p => p.profile === profile);
    assert(choices.some(p => p.paid && p.grant), profile);
    for (const p of choices) {
      for (const threshold of [p.grant, p.paid, p.threshold]) {
        if (threshold != null) assert(threshold > 0 && threshold <= (profile === "creative" ? 130 : 140));
      }
    }
  }
});

test("programme plan adjusts practice targets when switching funding routes", () => {
  const scores = evaluateScores(false, true, {
    history: "4", reading: "1", numeracy: "10", first: "40", second: "45",
  });
  const gap = assess({ grant: 110, paid: 50 }, scores.total, scores.subjectGap);
  const targets = practiceTargets(scores, gap.grant);
  assert.equal(targets.reduce((sum, s) => sum + s.target - s.points, 0), 10);
  assert.deepEqual(practiceTargets(scores, gap.paid).map(s => [s.id, s.target]), [["reading", 3], ["history", 5]]);
  assert.deepEqual(practiceTargets(scores, null), practiceTargets(scores, gap.paid));
  assert.deepEqual(practiceTargets(evaluateScores(false, false, { total: "100" }), 10), []);
});

test("creative plans respect section capacities and stop at the target", () => {
  const scores = evaluateScores(true, true, { history: "20", reading: "10", first: "48", second: "49" });
  assert.deepEqual(practiceTargets(scores, 0), []);
  assert.deepEqual(practiceTargets(scores, 3).map(s => [s.id, s.target]), [["first", 50], ["second", 50]]);
});

test("all supported scores have feasible practice targets for every higher threshold", () => {
  for (const creative of [false, true]) {
    const scores = evaluateScores(creative, true, { history: "0", reading: "0", numeracy: "0", first: "0", second: "0" });
    for (let score = 0; score <= scores.maximum; score++) {
      const targets = practiceTargets(scores, assess({ grant: score }, 0, scores.subjectGap).grant);
      assert.ok(targets.every(s => s.target >= s.min && s.target <= s.max));
      assert.equal(targets.reduce((sum, s) => sum + s.target, 0), Math.max(scores.subjectGap, score));
    }
  }
});
