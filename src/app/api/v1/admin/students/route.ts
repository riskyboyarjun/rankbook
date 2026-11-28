import { requireAdmin } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";

export async function GET() {
  try {
    const { allowed } = await requireAdmin();
    if (!allowed) return errorResponse("Administrator access is required.", 403);
    const [rows] = await getPool().query(
      `SELECT id, display_name AS name, CONCAT(LEFT(phone_e164, 3), '••••••', RIGHT(phone_e164, 3)) AS phone,
              status, created_at AS createdAt
       FROM users ORDER BY created_at DESC LIMIT 100`,
    );
    return Response.json({ students: rows });
  } catch (error) {
    console.error("Admin student list failed", error);
    return errorResponse("Unable to load students.");
  }
}
