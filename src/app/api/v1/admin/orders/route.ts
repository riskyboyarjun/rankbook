import { requireAdmin } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";

export async function GET() {
  try {
    const { allowed } = await requireAdmin();
    if (!allowed) return errorResponse("Administrator access is required.", 403);
    const [rows] = await getPool().query(
      `SELECT o.id, o.order_number AS orderNumber, o.total_paise AS totalPaise, o.currency, o.status,
              CONCAT(LEFT(u.phone_e164, 3), '••••••', RIGHT(u.phone_e164, 3)) AS customer,
              o.created_at AS createdAt
       FROM orders o JOIN users u ON u.id = o.user_id
       ORDER BY o.created_at DESC LIMIT 100`,
    );
    return Response.json({ orders: rows });
  } catch (error) {
    console.error("Admin order list failed", error);
    return errorResponse("Unable to load payment records.");
  }
}
