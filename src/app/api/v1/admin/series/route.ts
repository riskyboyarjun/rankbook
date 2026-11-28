import { requireAdmin } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";
import { z } from "zod";
import { rejectCrossOrigin } from "@/lib/request-security";

const seriesSchema = z.object({
  examId: z.string().uuid(),
  title: z.string().trim().min(3).max(200),
  isTrending: z.boolean().default(false),
});

export async function GET() {
  try {
    const { allowed } = await requireAdmin();
    if (!allowed) return errorResponse("Administrator access is required.", 403);
    const [rows] = await getPool().query(
      `SELECT s.id, s.title, s.slug, s.status, s.is_trending AS isTrending,
              e.id AS examId, e.name AS exam
       FROM test_series s JOIN exams e ON e.id = s.exam_id
       ORDER BY s.title`,
    );
    const [exams] = await getPool().query("SELECT id, name FROM exams WHERE status = 'published' ORDER BY name");
    return Response.json({ series: rows, exams });
  } catch (error) {
    console.error("Admin series list failed", error);
    return errorResponse("Unable to load test series.");
  }
}

export async function POST(request: Request) {
  try {
    const originFailure = rejectCrossOrigin(request);
    if (originFailure) return originFailure;
    const { session, allowed } = await requireAdmin();
    if (!session || !allowed) return errorResponse("Administrator access is required.", 403);
    const input = seriesSchema.safeParse(await request.json());
    if (!input.success) return errorResponse("Check the exam and series title.", 400);

    const [examRows] = await getPool().execute("SELECT id FROM exams WHERE id = ? AND status = 'published'", [input.data.examId]);
    if (!(examRows as unknown[]).length) return errorResponse("Choose a published exam.", 400);

    const seriesId = crypto.randomUUID();
    const slug = `${seriesId.slice(0, 8)}-${input.data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80)}`;
    await getPool().execute(
      "INSERT INTO test_series (id, exam_id, slug, title, is_trending, status) VALUES (?, ?, ?, ?, ?, 'published')",
      [seriesId, input.data.examId, slug, input.data.title, input.data.isTrending],
    );
    await getPool().execute(
      "INSERT INTO admin_audit_logs (id, actor_user_id, action, entity_type, entity_id, request_id, created_at) VALUES (?, ?, 'series.create', 'test_series', ?, ?, UTC_TIMESTAMP(3))",
      [crypto.randomUUID(), session.id, seriesId, crypto.randomUUID()],
    );
    return Response.json({ seriesId, slug, status: "published" }, { status: 201 });
  } catch (error) {
    console.error("Admin series create failed", error);
    return errorResponse("Unable to create test series.");
  }
}
