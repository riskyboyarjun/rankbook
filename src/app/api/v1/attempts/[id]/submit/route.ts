import { getSession } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";
import { calculateCompetitionRank, calculateMidrankPercentile, evaluateMcq } from "@/lib/scoring";
import { rejectCrossOrigin } from "@/lib/request-security";

type EvaluationQuestion = {
  question_version_id: string;
  correct_answer: string | { option: string };
  answer_payload: string | { option: string } | null;
  marks_correct: number | string | null;
  marks_wrong: number | string | null;
};

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const originFailure = rejectCrossOrigin(_request);
    if (originFailure) return originFailure;
    const session = await getSession();
    if (!session) return errorResponse("Sign in to submit the test.", 401);
    const { id } = await params;
    const pool = getPool();
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [attemptRows] = await connection.execute(
        "SELECT id, test_version_id, status, started_at, deadline_at, submitted_at FROM attempts WHERE id = ? AND user_id = ? FOR UPDATE",
        [id, session.id],
      );
      const attempt = (attemptRows as Array<{ id: string; test_version_id: string; status: string; started_at: Date; deadline_at: Date; submitted_at: Date | null }>)[0];
      if (!attempt) {
        await connection.rollback();
        return errorResponse("Attempt not found.", 404);
      }
      if (attempt.status !== "in_progress") {
        const [existing] = await connection.execute("SELECT score, correct_count, wrong_count, unanswered_count, accuracy, time_taken_seconds, rank_position, percentile, eligible_count FROM attempt_results WHERE attempt_id = ?", [id]);
        await connection.commit();
        return Response.json({ result: (existing as unknown[])[0] ?? null, alreadySubmitted: true });
      }
      const [clockRows] = await connection.execute("SELECT UTC_TIMESTAMP(3) AS now, (UTC_TIMESTAMP(3) >= ?) AS expired", [attempt.deadline_at]);
      const clock = (clockRows as Array<{ now: Date; expired: number }>)[0];
      const now = new Date(clock.now);
      const expired = Boolean(clock.expired);
      const [questionRows] = await connection.execute(
        `SELECT tvq.question_version_id, qa.correct_answer, aa.answer_payload,
                COALESCE(tvq.marks_correct_override, tv.marks_correct_default, qv.marks_correct) AS marks_correct,
                COALESCE(tvq.marks_wrong_override, tv.marks_wrong_default, qv.marks_wrong) AS marks_wrong
         FROM test_version_questions tvq
         JOIN question_versions qv ON qv.id = tvq.question_version_id
         JOIN test_versions tv ON tv.id = tvq.test_version_id
         JOIN question_answers qa ON qa.question_version_id = tvq.question_version_id
         LEFT JOIN attempt_answers aa ON aa.attempt_id = ? AND aa.question_version_id = tvq.question_version_id
         WHERE tvq.test_version_id = ?`,
        [id, attempt.test_version_id],
      );
      const questions = questionRows as EvaluationQuestion[];
      if (!questions.length) {
        await connection.rollback();
        return errorResponse("This test has no valid answer key and cannot be evaluated.", 409);
      }
      const evaluated = evaluateMcq(questions.map((question) => ({
        correctAnswer: question.correct_answer,
        submittedAnswer: question.answer_payload,
        marksCorrect: Number(question.marks_correct),
        marksWrong: Number(question.marks_wrong),
      })));
      const { score, correctCount: correct, wrongCount: wrong, unansweredCount: unanswered, accuracy } = evaluated;
      const elapsed = Math.max(0, Math.min(Math.floor((now.getTime() - new Date(attempt.started_at).getTime()) / 1000), Math.floor((new Date(attempt.deadline_at).getTime() - new Date(attempt.started_at).getTime()) / 1000)));
      await connection.execute(
        "UPDATE attempts SET status = ?, submitted_at = UTC_TIMESTAMP(3), submitted_reason = ? WHERE id = ?",
        [expired ? "timed_out" : "submitted", expired ? "timeout" : "student", id],
      );
      await connection.execute(
        `INSERT INTO attempt_results (attempt_id, score, correct_count, wrong_count, unanswered_count, accuracy, time_taken_seconds, evaluated_at, algorithm_version)
         VALUES (?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(3), 'mcq-v1')`,
        [id, score, correct, wrong, unanswered, accuracy, elapsed],
      );
      const [cohortRows] = await connection.execute(
        `SELECT COUNT(*) AS eligible_count,
           SUM(CASE WHEN score > ? THEN 1 ELSE 0 END) AS ahead_count,
           SUM(CASE WHEN score = ? THEN 1 ELSE 0 END) AS equal_count,
           SUM(CASE WHEN score < ? THEN 1 ELSE 0 END) AS below_count
         FROM attempt_results ar JOIN attempts a ON a.id = ar.attempt_id
         WHERE a.test_version_id = ?`,
        [score, score, score, attempt.test_version_id],
      );
      const cohort = (cohortRows as Array<{ eligible_count: number; ahead_count: number; equal_count: number; below_count: number }>)[0];
      const eligibleCount = Number(cohort.eligible_count);
      const rank = calculateCompetitionRank(Number(cohort.ahead_count));
      const percentile = calculateMidrankPercentile(Number(cohort.below_count), Number(cohort.equal_count), eligibleCount);
      await connection.execute(
        "UPDATE attempt_results SET eligible_count = ?, rank_position = ?, percentile = ? WHERE attempt_id = ?",
        [eligibleCount, rank, percentile, id],
      );
      await connection.commit();
      return Response.json({ result: { score, correctCount: correct, wrongCount: wrong, unansweredCount: unanswered, accuracy, timeTakenSeconds: elapsed, rank, percentile, eligibleCount } });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error("Attempt submission failed", error);
    return errorResponse("Unable to submit the test.");
  }
}
