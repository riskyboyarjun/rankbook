import { requireAdmin } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";

export async function GET() {
  try {
    const { allowed } = await requireAdmin();
    if (!allowed) return errorResponse("Administrator access is required.", 403);
    const [rows] = await getPool().query(
      `SELECT qv.id, LEFT(qt.prompt, 120) AS prompt, s.name AS subject
       FROM question_versions qv JOIN questions q ON q.id = qv.question_id
       JOIN subjects s ON s.id = q.subject_id
       JOIN question_translations qt ON qt.question_version_id = qv.id AND qt.locale = 'en'
       JOIN question_answers qa ON qa.question_version_id = qv.id
       WHERE q.status = 'published' ORDER BY qt.prompt LIMIT 300`,
    );
    return Response.json({ questions: rows });
  } catch (error) {
    console.error("Admin question version list failed", error);
    return errorResponse("Unable to load published questions.");
  }
}
