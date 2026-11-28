import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { createSession } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";
import { rejectCrossOrigin } from "@/lib/request-security";

const verifySchema = z.object({
  phone: z.string().regex(/^\+[1-9]\d{7,14}$/),
  code: z.string().regex(/^\d{6}$/),
  displayName: z.string().trim().min(1).max(120).optional(),
});

function codeHash(phone: string, code: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error("JWT_SECRET must be configured");
  return createHmac("sha256", secret).update(`${phone}:${code}`).digest("hex");
}

export async function POST(request: Request) {
  try {
    const originFailure = rejectCrossOrigin(request);
    if (originFailure) return originFailure;
    const input = verifySchema.safeParse(await request.json());
    if (!input.success) return errorResponse("Enter the phone number and six-digit code.", 400);
    const { phone, code } = input.data;
    const pool = getPool();
    const [rows] = await pool.execute(
      `SELECT id, code_hash, attempts FROM otp_challenges
       WHERE phone_e164 = ? AND consumed_at IS NULL AND expires_at > UTC_TIMESTAMP(3)
       ORDER BY created_at DESC LIMIT 1`,
      [phone],
    );
    const challenge = (rows as Array<{ id: string; code_hash: string; attempts: number }>)[0];
    if (!challenge || challenge.attempts >= 5) return errorResponse("The code is invalid or expired. Request a new code.", 400);
    const expected = Buffer.from(challenge.code_hash, "hex");
    const received = Buffer.from(codeHash(phone, code), "hex");
    if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
      await pool.execute("UPDATE otp_challenges SET attempts = attempts + 1 WHERE id = ?", [challenge.id]);
      return errorResponse("The code is invalid or expired. Request a new code.", 400);
    }

    const connection = await pool.getConnection();
    let userId: string;
    try {
      await connection.beginTransaction();
      const [users] = await connection.execute("SELECT id FROM users WHERE phone_e164 = ? LIMIT 1 FOR UPDATE", [phone]);
      const existing = (users as Array<{ id: string }>)[0];
      userId = existing?.id ?? crypto.randomUUID();
      if (!existing) await connection.execute(
        "INSERT INTO users (id, phone_e164, display_name, locale, status, created_at, updated_at) VALUES (?, ?, ?, 'en', 'active', UTC_TIMESTAMP(3), UTC_TIMESTAMP(3))",
        [userId, phone, input.data.displayName ?? null],
      );
      else if (input.data.displayName) await connection.execute(
        "UPDATE users SET display_name = ?, updated_at = UTC_TIMESTAMP(3) WHERE id = ? AND display_name IS NULL",
        [input.data.displayName, userId],
      );
      await connection.execute(
        "INSERT IGNORE INTO user_roles (user_id, role_id) SELECT ?, id FROM roles WHERE name = 'student'",
        [userId],
      );
      await connection.execute("UPDATE otp_challenges SET consumed_at = UTC_TIMESTAMP(3) WHERE id = ?", [challenge.id]);
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
    await createSession(userId);
    return Response.json({ user: { id: userId, phone } });
  } catch (error) {
    console.error("OTP verification failed", error);
    return errorResponse("Unable to verify the code.");
  }
}
