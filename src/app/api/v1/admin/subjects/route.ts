import { requireAdmin } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";

export async function GET() {
  try {
    const { allowed } = await requireAdmin();
    if (!allowed) return errorResponse("Administrator access is required.", 403);
    const [rows] = await getPool().query("SELECT id, name, exam_id AS examId FROM subjects WHERE status = 'published' ORDER BY name");
    return Response.json({ subjects: rows });
  } catch (error) {
    console.error("Admin subject list failed", error);
    return errorResponse("Unable to load subjects.");
  }
}
