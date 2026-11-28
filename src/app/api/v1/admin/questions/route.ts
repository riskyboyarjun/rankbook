import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";
import { rejectCrossOrigin } from "@/lib/request-security";

const questionSchema = z.object({
  subjectId: z.string().uuid(),
  prompt: z.string().trim().min(8).max(10000),
  explanation: z.string().trim().max(10000).optional(),
  options: z.array(z.string().trim().min(1).max(2000)).min(2).max(6),
  correctOption: z.number().int().min(0).max(5),
  marksCorrect: z.number().positive().max(100).default(1),
  marksWrong: z.number().min(0).max(100).default(0),
}).refine((value) => value.correctOption < value.options.length, { message: "Correct answer must match an option." });

export async function GET() {
  try {
    const { allowed } = await requireAdmin();
    if (!allowed) return errorResponse("Administrator access is required.", 403);
    const [rows] = await getPool().query(
      `SELECT q.id, q.status, q.difficulty, s.name AS subject, qt.prompt,
              qv.version_no AS version, q.updated_at AS updatedAt
       FROM questions q JOIN subjects s ON s.id = q.subject_id
       JOIN question_versions qv ON qv.question_id = q.id
       LEFT JOIN question_translations qt ON qt.question_version_id = qv.id AND qt.locale = 'en'
       WHERE qv.version_no = (SELECT MAX(qv2.version_no) FROM question_versions qv2 WHERE qv2.question_id = q.id)
       ORDER BY q.updated_at DESC LIMIT 100`,
    );
    return Response.json({ questions: rows });
  } catch (error) {
    console.error("Admin question list failed", error);
    return errorResponse("Unable to load questions.");
  }
}

export async function POST(request: Request) {
  try {
    const originFailure = rejectCrossOrigin(request);
    if (originFailure) return originFailure;
    const { session, allowed } = await requireAdmin();
    if (!session || !allowed) return errorResponse("Administrator access is required.", 403);
    const input = questionSchema.safeParse(await request.json());
    if (!input.success) return errorResponse("Check the question fields and answer options.", 400);
    const pool = getPool();
    const connection = await pool.getConnection();
    const questionId = crypto.randomUUID();
    const versionId = crypto.randomUUID();
    try {
      await connection.beginTransaction();
      const [subjectRows] = await connection.execute("SELECT id FROM subjects WHERE id = ? AND status = 'published'", [input.data.subjectId]);
      if (!(subjectRows as unknown[]).length) {
        await connection.rollback();
        return errorResponse("Choose a published subject.", 400);
      }
      await connection.execute(
        "INSERT INTO questions (id, subject_id, type, difficulty, status, created_by, created_at, updated_at) VALUES (?, ?, 'single_select', 'medium', 'draft', ?, UTC_TIMESTAMP(3), UTC_TIMESTAMP(3))",
        [questionId, input.data.subjectId, session.id],
      );
      await connection.execute(
        "INSERT INTO question_versions (id, question_id, version_no, marks_correct, marks_wrong, created_at) VALUES (?, ?, 1, ?, ?, UTC_TIMESTAMP(3))",
        [versionId, questionId, input.data.marksCorrect, input.data.marksWrong],
      );
      await connection.execute(
        "INSERT INTO question_translations (id, question_version_id, locale, prompt, explanation) VALUES (?, ?, 'en', ?, ?)",
        [crypto.randomUUID(), versionId, input.data.prompt, input.data.explanation ?? null],
      );
      for (const [index, option] of input.data.options.entries()) {
        await connection.execute(
          "INSERT INTO question_options (id, question_version_id, option_key, sort_order, text_en) VALUES (?, ?, ?, ?, ?)",
          [crypto.randomUUID(), versionId, String.fromCharCode(97 + index), index + 1, option],
        );
      }
      await connection.execute(
        "INSERT INTO question_answers (question_version_id, correct_answer) VALUES (?, JSON_OBJECT('option', ?))",
        [versionId, String.fromCharCode(97 + input.data.correctOption)],
      );
      await connection.execute(
        "INSERT INTO admin_audit_logs (id, actor_user_id, action, entity_type, entity_id, request_id, created_at) VALUES (?, ?, 'question.create', 'question', ?, ?, UTC_TIMESTAMP(3))",
        [crypto.randomUUID(), session.id, questionId, crypto.randomUUID()],
      );
      await connection.commit();
      return Response.json({ questionId, status: "draft" }, { status: 201 });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error("Admin question creation failed", error);
    return errorResponse("Unable to create the question.");
  }
}
