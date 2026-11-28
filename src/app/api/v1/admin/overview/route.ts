import { requireAdmin } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";

export async function GET() {
  try {
    const { allowed } = await requireAdmin();
    if (!allowed) return errorResponse("Administrator access is required.", 403);
    const pool = getPool();
    const [users] = await pool.query("SELECT COUNT(*) AS count FROM users WHERE status = 'active'");
    const [questions] = await pool.query("SELECT COUNT(*) AS count FROM questions WHERE status = 'published'");
    const [tests] = await pool.query("SELECT COUNT(*) AS count FROM tests WHERE status = 'published'");
    const [orders] = await pool.query("SELECT COUNT(*) AS count FROM orders WHERE status = 'paid'");
    return Response.json({
      counts: {
        students: Number((users as Array<{ count: number }>)[0]?.count ?? 0),
        publishedQuestions: Number((questions as Array<{ count: number }>)[0]?.count ?? 0),
        publishedTests: Number((tests as Array<{ count: number }>)[0]?.count ?? 0),
        paidOrders: Number((orders as Array<{ count: number }>)[0]?.count ?? 0),
      },
    });
  } catch (error) {
    console.error("Admin overview failed", error);
    return errorResponse("Unable to load the admin overview.");
  }
}
