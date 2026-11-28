import { getSession } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return errorResponse("Sign in to view your result.", 401);
    const { id } = await params;
    const cookie = _request.headers.get("cookie") ?? "";
    const locale = /(?:^|;\s*)rankbook-locale=hi(?:;|$)/.test(cookie) ? "hi" : "en";
    const pool = getPool();
    const [rows] = await pool.execute(
      `SELECT ar.score, ar.correct_count AS correctCount, ar.wrong_count AS wrongCount,
              ar.unanswered_count AS unansweredCount, ar.accuracy, ar.time_taken_seconds AS timeTakenSeconds,
              ar.eligible_count AS eligibleCount, ar.rank_position AS rank, ar.percentile,
              ar.evaluated_at AS evaluatedAt, t.title, a.test_version_id AS testVersionId,
              tv.result_visibility AS resultVisibility, t.available_until AS availableUntil
       FROM attempt_results ar
       JOIN attempts a ON a.id = ar.attempt_id
       JOIN tests t ON t.id = a.test_id
       JOIN test_versions tv ON tv.id = a.test_version_id
       WHERE ar.attempt_id = ? AND a.user_id = ? AND a.status IN ('submitted','timed_out','evaluated')`,
      [id, session.id],
    );
    const result = (rows as Array<Record<string, unknown> & { testVersionId: string }>)[0];
    if (!result) return errorResponse("Result not found or not yet available.", 404);
    if (result.resultVisibility === "hidden" || (result.resultVisibility === "after_close" && result.availableUntil && new Date(String(result.availableUntil)).getTime() > Date.now())) {
      return errorResponse("This result is not available yet.", 403);
    }
    const [reviewRows] = await pool.execute(
      `SELECT tvq.position, qv.id AS question_version_id, COALESCE(qt_hi.prompt, qt_en.prompt) AS prompt,
              COALESCE(qt_hi.explanation, qt_en.explanation) AS explanation,
              qo.option_key, CASE WHEN ? = 'hi' THEN COALESCE(qo.text_hi, qo.text_en) ELSE qo.text_en END AS option_text,
              JSON_UNQUOTE(JSON_EXTRACT(qa.correct_answer, '$.option')) AS correct_option,
              JSON_UNQUOTE(JSON_EXTRACT(aa.answer_payload, '$.option')) AS selected_option
       FROM test_version_questions tvq
       JOIN question_versions qv ON qv.id = tvq.question_version_id
       JOIN question_translations qt_en ON qt_en.question_version_id = qv.id AND qt_en.locale = 'en'
       LEFT JOIN question_translations qt_hi ON qt_hi.question_version_id = qv.id AND qt_hi.locale = 'hi'
       JOIN question_options qo ON qo.question_version_id = qv.id
       JOIN question_answers qa ON qa.question_version_id = qv.id
       LEFT JOIN attempt_answers aa ON aa.attempt_id = ? AND aa.question_version_id = qv.id
       WHERE tvq.test_version_id = ? ORDER BY tvq.position, qo.sort_order`,
      [locale, id, result.testVersionId],
    );
    const grouped = new Map<number, {
      id: string;
      position: number;
      prompt: string;
      explanation: string | null;
      correctOption: string;
      selectedOption: string | null;
      options: Array<{ key: string; text: string }>;
    }>();
    for (const row of reviewRows as Array<{ position: number; question_version_id: string; prompt: string; explanation: string | null; option_key: string; option_text: string; correct_option: string; selected_option: string | null }>) {
      let question = grouped.get(row.position);
      if (!question) {
        question = {
          id: row.question_version_id,
          position: row.position,
          prompt: row.prompt,
          explanation: row.explanation,
          correctOption: row.correct_option,
          selectedOption: row.selected_option,
          options: [],
        };
        grouped.set(row.position, question);
      }
      question.options.push({ key: row.option_key, text: row.option_text });
    }
    return Response.json({ result, review: [...grouped.values()] });
  } catch (error) {
    console.error("Result lookup failed", error);
    return errorResponse("Unable to load the result.");
  }
}
