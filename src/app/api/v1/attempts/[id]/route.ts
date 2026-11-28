import { getSession } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return errorResponse("Sign in to continue.", 401);
    const { id } = await params;
    const pool = getPool();
    const [attemptRows] = await pool.execute(
      `SELECT a.id, a.status, a.started_at, a.deadline_at,
              GREATEST(0, TIMESTAMPDIFF(SECOND, UTC_TIMESTAMP(3), a.deadline_at)) AS remaining_seconds,
              a.submitted_at, t.title, t.slug,
              tv.id AS test_version_id, tv.duration_seconds, tv.result_visibility
       FROM attempts a JOIN tests t ON t.id = a.test_id
       JOIN test_versions tv ON tv.id = a.test_version_id
       WHERE a.id = ? AND a.user_id = ? LIMIT 1`,
      [id, session.id],
    );
    const attempt = (attemptRows as Array<{
      id: string;
      status: string;
      started_at: Date;
      deadline_at: Date;
      remaining_seconds: number | string;
      submitted_at: Date | null;
      title: string;
      slug: string;
      test_version_id: string;
      duration_seconds: number;
      result_visibility: string;
    }>)[0];
    if (!attempt) return errorResponse("Attempt not found.", 404);

    const cookie = _request.headers.get("cookie") ?? "";
    const locale = /(?:^|;\s*)rankbook-locale=hi(?:;|$)/.test(cookie) ? "hi" : "en";
    const [questions] = await pool.execute(
      `SELECT qv.id AS question_version_id, tvq.position, COALESCE(qt_hi.prompt, qt_en.prompt) AS prompt,
              qo.option_key, CASE WHEN ? = 'hi' THEN COALESCE(qo.text_hi, qo.text_en) ELSE qo.text_en END AS option_text,
              aa.answer_payload, aa.is_marked_review
       FROM test_version_questions tvq
       JOIN question_versions qv ON qv.id = tvq.question_version_id
       JOIN question_translations qt_en ON qt_en.question_version_id = qv.id AND qt_en.locale = 'en'
       LEFT JOIN question_translations qt_hi ON qt_hi.question_version_id = qv.id AND qt_hi.locale = 'hi'
       JOIN question_options qo ON qo.question_version_id = qv.id
       LEFT JOIN attempt_answers aa ON aa.attempt_id = ? AND aa.question_version_id = qv.id
       WHERE tvq.test_version_id = ?
       ORDER BY tvq.position, qo.sort_order`,
      [locale, id, attempt.test_version_id],
    );
    const grouped = new Map<string, { id: string; position: number; prompt: string; options: Array<{ key: string; text: string }>; answer: string | null; markedForReview: boolean }>();
    for (const row of questions as Array<{ question_version_id: string; position: number; prompt: string; option_key: string; option_text: string; answer_payload: string | { option: string } | null; is_marked_review: number }>) {
      let item = grouped.get(row.question_version_id);
      if (!item) {
        let answer: string | null = null;
        if (row.answer_payload) {
          const parsed = typeof row.answer_payload === "string" ? JSON.parse(row.answer_payload) as { option?: string } : row.answer_payload;
          answer = parsed.option ?? null;
        }
        item = { id: row.question_version_id, position: row.position, prompt: row.prompt, options: [], answer, markedForReview: Boolean(row.is_marked_review) };
        grouped.set(row.question_version_id, item);
      }
      item.options.push({ key: row.option_key, text: row.option_text });
    }

    return Response.json({
      attempt: {
        id: attempt.id,
        status: attempt.status,
        title: attempt.title,
        slug: attempt.slug,
        startedAt: attempt.started_at,
        deadlineAt: attempt.deadline_at,
        remainingSeconds: Number(attempt.remaining_seconds),
        submittedAt: attempt.submitted_at,
        resultVisibility: attempt.result_visibility,
        questions: [...grouped.values()],
      },
    });
  } catch (error) {
    console.error("Attempt lookup failed", error);
    return errorResponse("Unable to load the test attempt.");
  }
}
