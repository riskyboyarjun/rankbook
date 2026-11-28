import { requireAdmin } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";
import { z } from "zod";
import { rejectCrossOrigin } from "@/lib/request-security";

const testSchema = z.object({
  seriesId: z.string().uuid(),
  title: z.string().trim().min(3).max(200),
  durationSeconds: z.number().int().min(60).max(28800),
  questionVersionIds: z.array(z.string().uuid()).min(1).max(100),
  marksCorrect: z.number().positive().max(100).default(1),
  marksWrong: z.number().min(0).max(100).default(0),
});

export async function GET() {
  try {
    const { allowed } = await requireAdmin();
    if (!allowed) return errorResponse("Administrator access is required.", 403);
    const [rows] = await getPool().query(
      `SELECT t.id, t.title, t.slug, t.status, t.access_type AS accessType,
              s.title AS series, tv.version_no AS version, tv.duration_seconds AS durationSeconds,
              COUNT(tvq.question_version_id) AS questionCount
       FROM tests t JOIN test_series s ON s.id = t.test_series_id
       LEFT JOIN test_versions tv ON tv.test_id = t.id
       LEFT JOIN test_version_questions tvq ON tvq.test_version_id = tv.id
       GROUP BY t.id, tv.id ORDER BY t.title LIMIT 100`,
    );
    return Response.json({ tests: rows });
  } catch (error) {
    console.error("Admin test list failed", error);
    return errorResponse("Unable to load tests.");
  }
}

export async function POST(request: Request) {
  try {
    const originFailure = rejectCrossOrigin(request);
    if (originFailure) return originFailure;
    const { session, allowed } = await requireAdmin();
    if (!session || !allowed) return errorResponse("Administrator access is required.", 403);
    const input = testSchema.safeParse(await request.json());
    if (!input.success) return errorResponse("Check the test title, duration, and selected questions.", 400);
    if (new Set(input.data.questionVersionIds).size !== input.data.questionVersionIds.length) return errorResponse("A question cannot be added twice.", 400);
    const connection = await getPool().getConnection();
    const testId = crypto.randomUUID();
    const versionId = crypto.randomUUID();
    const slug = `${testId.slice(0, 8)}-${input.data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80)}`;
    try {
      await connection.beginTransaction();
      const [seriesRows] = await connection.execute("SELECT id FROM test_series WHERE id = ? AND status = 'published'", [input.data.seriesId]);
      if (!(seriesRows as unknown[]).length) {
        await connection.rollback();
        return errorResponse("Choose a published test series.", 400);
      }
      const placeholders = input.data.questionVersionIds.map(() => "?").join(",");
      const [questions] = await connection.execute(
        `SELECT qv.id FROM question_versions qv
         JOIN questions q ON q.id = qv.question_id AND q.status = 'published'
         JOIN question_translations qt ON qt.question_version_id = qv.id AND qt.locale = 'en'
         JOIN question_answers qa ON qa.question_version_id = qv.id
         WHERE qv.id IN (${placeholders})`,
        input.data.questionVersionIds,
      );
      if ((questions as unknown[]).length !== input.data.questionVersionIds.length) {
        await connection.rollback();
        return errorResponse("Every selected question must be published with an English translation and answer key.", 409);
      }
      await connection.execute(
        "INSERT INTO tests (id, test_series_id, slug, title, access_type, status) VALUES (?, ?, ?, ?, 'free', 'draft')",
        [testId, input.data.seriesId, slug, input.data.title],
      );
      await connection.execute(
        "INSERT INTO test_versions (id, test_id, version_no, duration_seconds, marks_correct_default, marks_wrong_default, result_visibility) VALUES (?, ?, 1, ?, ?, ?, 'after_submit')",
        [versionId, testId, input.data.durationSeconds, input.data.marksCorrect, input.data.marksWrong],
      );
      for (const [index, questionId] of input.data.questionVersionIds.entries()) {
        await connection.execute(
          "INSERT INTO test_version_questions (test_version_id, question_version_id, position) VALUES (?, ?, ?)",
          [versionId, questionId, index + 1],
        );
      }
      await connection.execute(
        "INSERT INTO admin_audit_logs (id, actor_user_id, action, entity_type, entity_id, request_id, created_at) VALUES (?, ?, 'test.create', 'test', ?, ?, UTC_TIMESTAMP(3))",
        [crypto.randomUUID(), session.id, testId, crypto.randomUUID()],
      );
      await connection.commit();
      return Response.json({ testId, versionId, slug, status: "draft" }, { status: 201 });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error("Admin test creation failed", error);
    return errorResponse("Unable to create the test.");
  }
}
