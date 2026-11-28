import { requireAdmin } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";
import { z } from "zod";
import { rejectCrossOrigin } from "@/lib/request-security";

const trendingSchema = z.object({ isTrending: z.boolean() });

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const originFailure = rejectCrossOrigin(request);
    if (originFailure) return originFailure;
    const { session, allowed } = await requireAdmin();
    if (!session || !allowed) return errorResponse("Administrator access is required.", 403);
    const { id } = await context.params;
    if (!z.string().uuid().safeParse(id).success) return errorResponse("Invalid series.", 400);
    const input = trendingSchema.safeParse(await request.json());
    if (!input.success) return errorResponse("Choose a valid trending status.", 400);

    const [result] = await getPool().execute(
      "UPDATE test_series SET is_trending = ? WHERE id = ?",
      [input.data.isTrending, id],
    );
    if ((result as { affectedRows: number }).affectedRows === 0) return errorResponse("Test series not found.", 404);
    await getPool().execute(
      "INSERT INTO admin_audit_logs (id, actor_user_id, action, entity_type, entity_id, request_id, created_at) VALUES (?, ?, 'series.trending.update', 'test_series', ?, ?, UTC_TIMESTAMP(3))",
      [crypto.randomUUID(), session.id, id, crypto.randomUUID()],
    );
    return Response.json({ id, isTrending: input.data.isTrending });
  } catch (error) {
    console.error("Admin trending update failed", error);
    return errorResponse("Unable to update trending status.");
  }
}
