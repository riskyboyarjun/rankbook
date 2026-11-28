import test from "node:test";
import assert from "node:assert/strict";
import { calculateCompetitionRank, calculateMidrankPercentile, evaluateMcq } from "../src/lib/scoring.ts";

test("scores correct, incorrect, and unanswered responses using configured marks", () => {
  const result = evaluateMcq([
    { correctAnswer: { option: "b" }, submittedAnswer: { option: "b" }, marksCorrect: 2, marksWrong: 0.5 },
    { correctAnswer: { option: "a" }, submittedAnswer: { option: "c" }, marksCorrect: 2, marksWrong: 0.5 },
    { correctAnswer: { option: "d" }, submittedAnswer: null, marksCorrect: 2, marksWrong: 0.5 },
  ]);
  assert.deepEqual(result, { score: 1.5, correctCount: 1, wrongCount: 1, unansweredCount: 1, accuracy: 50 });
});

test("handles zero attempted answers and fractional negative marks", () => {
  assert.deepEqual(evaluateMcq([
    { correctAnswer: '{"option":"x"}', submittedAnswer: null, marksCorrect: 1.25, marksWrong: 0.33 },
  ]), { score: 0, correctCount: 0, wrongCount: 0, unansweredCount: 1, accuracy: 0 });
  assert.equal(evaluateMcq([
    { correctAnswer: { option: "x" }, submittedAnswer: { option: "y" }, marksCorrect: 1.25, marksWrong: 0.33 },
  ]).score, -0.33);
});

test("rejects tests without questions or valid answer keys", () => {
  assert.throws(() => evaluateMcq([]), /without questions/);
  assert.throws(() => evaluateMcq([
    { correctAnswer: {}, submittedAnswer: null, marksCorrect: 1, marksWrong: 0 },
  ]), /correct answer/);
});

test("competition rank shares ties and percentile uses midrank", () => {
  assert.equal(calculateCompetitionRank(0), 1);
  assert.equal(calculateCompetitionRank(3), 4);
  assert.equal(calculateMidrankPercentile(2, 2, 10), 30);
  assert.equal(calculateMidrankPercentile(0, 0, 0), null);
});
