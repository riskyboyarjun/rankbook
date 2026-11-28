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
        `SELECT t.id, t.status, tv.id AS version_id, tv.duration_seconds, COUNT(tvq.question_version_id) AS question_count
         FROM tests t JOIN test_versions tv ON tv.test_id = t.id
         LEFT JOIN test_version_questions tvq ON tvq.test_version_id = tv.id
         WHERE t.id = ? GROUP BY t.id, t.status, tv.id, tv.duration_seconds
         ORDER BY tv.version_no DESC LIMIT 1 FOR UPDATE`,
        [id],
      );
      const test = (rows as Array<{ status: string; version_id: string; duration_seconds: number; question_count: number }>)[0];
      if (!test) {
        await connection.rollback();
        return errorResponse("Test not found.", 404);
      }
      if (Number(test.question_count) < 1 || Number(test.duration_seconds) < 60) {
        await connection.rollback();
        return errorResponse("A test needs at least one question and a valid duration before publishing.", 409);
      }
      await connection.execute("UPDATE tests SET status = 'published' WHERE id = ?", [id]);
      await connection.execute("UPDATE test_versions SET published_at = UTC_TIMESTAMP(3) WHERE id = ?", [test.version_id]);
      await connection.execute(
        "INSERT INTO admin_audit_logs (id, actor_user_id, action, entity_type, entity_id, request_id, created_at) VALUES (?, ?, 'test.publish', 'test', ?, ?, UTC_TIMESTAMP(3))",
        [crypto.randomUUID(), session.id, id, crypto.randomUUID()],
      );
      await connection.commit();
      return Response.json({ testId: id, status: "published" });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error("Test publication failed", error);
    return errorResponse("Unable to publish the test.");
  }
}
