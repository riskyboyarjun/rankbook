export type McqEvaluationInput = {
  correctAnswer: string | { option?: string };
  submittedAnswer: string | { option?: string } | null;
  marksCorrect: number;
  marksWrong: number;
};

function optionOf(value: McqEvaluationInput["correctAnswer"] | McqEvaluationInput["submittedAnswer"]) {
  if (!value) return null;
  const parsed = typeof value === "string" ? JSON.parse(value) as { option?: string } : value;
  return parsed.option ?? null;
}

export function evaluateMcq(questions: McqEvaluationInput[]) {
  if (!questions.length) throw new Error("Cannot evaluate a test without questions");
  let score = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;
  for (const question of questions) {
    const submitted = optionOf(question.submittedAnswer);
    const correct = optionOf(question.correctAnswer);
    if (!correct) throw new Error("Every question must have one configured correct answer");
    if (!submitted) unansweredCount++;
    else if (submitted === correct) {
      correctCount++;
      score += question.marksCorrect;
    } else {
      wrongCount++;
      score -= question.marksWrong;
    }
  }
  const attempted = correctCount + wrongCount;
  return {
    score: Number(score.toFixed(3)),
    correctCount,
    wrongCount,
    unansweredCount,
    accuracy: attempted === 0 ? 0 : Number(((correctCount / attempted) * 100).toFixed(2)),
  };
}

export function calculateCompetitionRank(aheadCount: number) {
  if (!Number.isInteger(aheadCount) || aheadCount < 0) throw new Error("aheadCount must be a non-negative integer");
  return aheadCount + 1;
}

export function calculateMidrankPercentile(belowCount: number, equalCount: number, eligibleCount: number) {
  if (![belowCount, equalCount, eligibleCount].every(Number.isInteger) || belowCount < 0 || equalCount < 0 || eligibleCount < 0 || belowCount + equalCount > eligibleCount) {
    throw new Error("Cohort counts are invalid");
  }
  if (!eligibleCount) return null;
  return Number((((belowCount + equalCount * 0.5) / eligibleCount) * 100).toFixed(2));
}
