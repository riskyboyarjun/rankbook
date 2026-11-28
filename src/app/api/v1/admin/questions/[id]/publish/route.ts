import { requireAdmin } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";
import { rejectCrossOrigin } from "@/lib/request-security";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const originFailure = rejectCrossOrigin(request);
    if (originFailure) return originFailure;
    const { session, allowed } = await requireAdmin();
    if (!session || !allowed) return errorResponse("Administrator access is required.", 403);
    const { id } = await params;
    const connection = await getPool().getConnection();
    try {
      await connection.beginTransaction();
      const [rows] = await connection.execute(
        `SELECT q.id, q.status, qv.id AS version_id, qt.id AS translation_id,
                qa.question_version_id AS answer_id, COUNT(qo.id) AS option_count,
                SUM(CASE WHEN qo.option_key = JSON_UNQUOTE(JSON_EXTRACT(qa.correct_answer, '$.option')) THEN 1 ELSE 0 END) AS correct_option_count
         FROM questions q
         JOIN question_versions qv ON qv.question_id = q.id
         LEFT JOIN question_translations qt ON qt.question_version_id = qv.id AND qt.locale = 'en'
         LEFT JOIN question_answers qa ON qa.question_version_id = qv.id
         LEFT JOIN question_options qo ON qo.question_version_id = qv.id
         WHERE q.id = ?
         GROUP BY q.id, q.status, qv.id, qt.id, qa.question_version_id, qa.correct_answer
         ORDER BY qv.version_no DESC LIMIT 1 FOR UPDATE`,
        [id],
      );
      const question = (rows as Array<{ status: string; version_id: string; translation_id: string | null; answer_id: string | null; option_count: number; correct_option_count: number }>)[0];
      if (!question) {
        await connection.rollback();
        return errorResponse("Question not found.", 404);
      }
      if (!question.translation_id || !question.answer_id || Number(question.option_count) < 2 || Number(question.correct_option_count) !== 1) {
        await connection.rollback();
        return errorResponse("Question needs an English prompt, at least two options, and exactly one valid answer before publishing.", 409);
      }
      await connection.execute("UPDATE questions SET status = 'published', updated_at = UTC_TIMESTAMP(3) WHERE id = ?", [id]);
      await connection.execute(
        "INSERT INTO admin_audit_logs (id, actor_user_id, action, entity_type, entity_id, request_id, created_at) VALUES (?, ?, 'question.publish', 'question', ?, ?, UTC_TIMESTAMP(3))",
        [crypto.randomUUID(), session.id, id, crypto.randomUUID()],
      );
      await connection.commit();
      return Response.json({ questionId: id, status: "published", versionId: question.version_id });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error("Question publication failed", error);
    return errorResponse("Unable to publish the question.");
  }
}
