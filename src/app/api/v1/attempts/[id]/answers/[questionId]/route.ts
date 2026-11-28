import { z } from "zod";
import { getSession } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";
import { rejectCrossOrigin } from "@/lib/request-security";

const answerSchema = z.object({ option: z.string().min(1).max(40).optional(), markedForReview: z.boolean().optional().default(false) })
  .refine((value) => value.option !== undefined || value.markedForReview, "Choose an answer or mark the question for review.");

export async function PUT(request: Request, { params }: { params: Promise<{ id: string; questionId: string }> }) {
  try {
    const originFailure = rejectCrossOrigin(request);
    if (originFailure) return originFailure;
    const session = await getSession();
    if (!session) return errorResponse("Sign in to save answers.", 401);
    const input = answerSchema.safeParse(await request.json());
    if (!input.success) return errorResponse("Choose a valid answer.", 400);
    const { id, questionId } = await params;
    const pool = getPool();
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [attemptRows] = await connection.execute(
        "SELECT id, test_version_id, status, deadline_at FROM attempts WHERE id = ? AND user_id = ? FOR UPDATE",
        [id, session.id],
      );
      const attempt = (attemptRows as Array<{ id: string; test_version_id: string; status: string; deadline_at: Date }>)[0];
      if (!attempt) {
        await connection.rollback();
        return errorResponse("Attempt not found.", 404);
      }
      if (attempt.status !== "in_progress" || new Date(attempt.deadline_at).getTime() <= Date.now()) {
        await connection.rollback();
        return errorResponse("This attempt is no longer accepting answers.", 409);
      }
      const [membership] = await connection.execute(
        `SELECT qo.option_key FROM test_version_questions tvq
         JOIN question_options qo ON qo.question_version_id = tvq.question_version_id
         WHERE tvq.test_version_id = ? AND tvq.question_version_id = ?`,
        [attempt.test_version_id, questionId],
      );
      const options = membership as Array<{ option_key: string }>;
      if (!options.length || (input.data.option && !options.some((row) => row.option_key === input.data.option))) {
        await connection.rollback();
        return errorResponse("Question or answer option is not part of this test.", 400);
      }
      await connection.execute(
        `INSERT INTO attempt_answers (id, attempt_id, question_version_id, answer_payload, is_marked_review, saved_at)
         VALUES (?, ?, ?, JSON_OBJECT('option', ?), ?, UTC_TIMESTAMP(3))
         ON DUPLICATE KEY UPDATE answer_payload = VALUES(answer_payload), is_marked_review = VALUES(is_marked_review), saved_at = VALUES(saved_at)`,
        [crypto.randomUUID(), id, questionId, input.data.option ?? null, input.data.markedForReview],
      );
      await connection.commit();
      return Response.json({ saved: true, savedAt: new Date().toISOString() });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error("Answer save failed", error);
    return errorResponse("Unable to save the answer.");
  }
}
