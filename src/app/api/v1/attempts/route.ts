import { z } from "zod";
import { getSession } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";
import { rejectCrossOrigin } from "@/lib/request-security";

const startSchema = z.object({ testSlug: z.string().min(2).max(140) });

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return errorResponse("Sign in to continue.", 401);
    const [rows] = await getPool().execute(
      `SELECT a.id, a.status, a.created_at AS createdAt, t.title, ar.score
       FROM attempts a JOIN tests t ON t.id = a.test_id
       LEFT JOIN attempt_results ar ON ar.attempt_id = a.id
       WHERE a.user_id = ? ORDER BY a.created_at DESC LIMIT 20`,
      [session.id],
    );
    return Response.json({ attempts: rows });
  } catch (error) {
    console.error("Attempt list failed", error);
    return errorResponse("Unable to load your test activity.");
  }
}

export async function POST(request: Request) {
  try {
    const originFailure = rejectCrossOrigin(request);
    if (originFailure) return originFailure;
    const session = await getSession();
    if (!session) return errorResponse("Sign in to start a test.", 401);
    const input = startSchema.safeParse(await request.json());
    if (!input.success) return errorResponse("Choose a valid test.", 400);
    const idempotencyKey = request.headers.get("idempotency-key");
    if (!idempotencyKey || idempotencyKey.length > 100) return errorResponse("A valid idempotency key is required.", 400);
    const pool = getPool();
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      await connection.execute("SELECT id FROM users WHERE id = ? FOR UPDATE", [session.id]);
      const [priorRows] = await connection.execute("SELECT id FROM attempts WHERE user_id = ? AND idempotency_key = ? LIMIT 1", [session.id, idempotencyKey]);
      const prior = (priorRows as Array<{ id: string }>)[0];
      if (prior) {
        await connection.commit();
        return Response.json({ attemptId: prior.id, alreadyStarted: true });
      }
      const [active] = await connection.execute("SELECT id FROM attempts WHERE user_id = ? AND status = 'in_progress' LIMIT 1", [session.id]);
      if ((active as unknown[]).length) {
        await connection.rollback();
        return errorResponse("Finish or submit your active test before starting another.", 409);
      }
      const [tests] = await connection.execute(
        `SELECT t.id AS test_id, t.test_series_id, t.access_type, tv.id AS version_id, tv.duration_seconds
         FROM tests t JOIN test_versions tv ON tv.test_id = t.id
         WHERE t.slug = ? AND t.status = 'published' AND tv.published_at IS NOT NULL
           AND (t.available_from IS NULL OR t.available_from <= UTC_TIMESTAMP(3))
           AND (t.available_until IS NULL OR t.available_until > UTC_TIMESTAMP(3))
         ORDER BY tv.version_no DESC LIMIT 1`,
        [input.data.testSlug],
      );
      const test = (tests as Array<{ test_id: string; test_series_id: string; access_type: string; version_id: string; duration_seconds: number }>)[0];
      if (!test) {
        await connection.rollback();
        return errorResponse("This test is not currently available.", 404);
      }
      if (test.access_type !== "free") {
        const [entitlements] = await connection.execute(
          `SELECT 1 FROM entitlements e JOIN products p ON p.id = e.product_id
           WHERE e.user_id = ? AND p.target_id = ? AND e.revoked_at IS NULL
             AND e.valid_from <= UTC_TIMESTAMP(3) AND (e.valid_until IS NULL OR e.valid_until > UTC_TIMESTAMP(3))
           LIMIT 1`,
          [session.id, test.test_series_id],
        );
        if (!(entitlements as unknown[]).length) {
          await connection.rollback();
          return errorResponse("An active test-series entitlement is required.", 403);
        }
      }
      const attemptId = crypto.randomUUID();
      await connection.execute(
        `INSERT INTO attempts (id, user_id, test_id, test_version_id, status, idempotency_key, started_at, deadline_at, created_at)
         VALUES (?, ?, ?, ?, 'in_progress', ?, UTC_TIMESTAMP(3), DATE_ADD(UTC_TIMESTAMP(3), INTERVAL ? SECOND), UTC_TIMESTAMP(3))`,
        [attemptId, session.id, test.test_id, test.version_id, idempotencyKey, test.duration_seconds],
      );
      await connection.commit();
      return Response.json({ attemptId }, { status: 201 });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error("Attempt start failed", error);
    return errorResponse("Unable to start the test.");
  }
}
