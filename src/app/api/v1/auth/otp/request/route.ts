import { createHmac, randomInt } from "node:crypto";
import { z } from "zod";
import { errorResponse, getPool } from "@/lib/db";

const requestSchema = z.object({ phone: z.string().regex(/^\+[1-9]\d{7,14}$/) });

function codeHash(phone: string, code: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error("JWT_SECRET must be configured");
  return createHmac("sha256", secret).update(`${phone}:${code}`).digest("hex");
}

export async function POST(request: Request) {
  try {
    const input = requestSchema.safeParse(await request.json());
    if (!input.success) return errorResponse("Enter a valid phone number with country code.", 400);
    const { phone } = input.data;
    const pool = getPool();
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) throw new Error("JWT_SECRET must be configured");
    const forwardedIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    const clientIpHash = forwardedIp ? createHmac("sha256", secret).update(`ip:${forwardedIp}`).digest("hex") : null;
    const [recent] = await pool.execute(
      "SELECT COUNT(*) AS count FROM otp_challenges WHERE phone_e164 = ? AND created_at > DATE_SUB(UTC_TIMESTAMP(3), INTERVAL 1 HOUR)",
      [phone],
    );
    if (Number((recent as Array<{ count: number }>)[0]?.count ?? 0) >= 5) return errorResponse("Too many code requests. Try again later.", 429);
    if (clientIpHash) {
      const [ipRequests] = await pool.execute(
        "SELECT COUNT(*) AS count FROM otp_challenges WHERE client_ip_hash = ? AND created_at > DATE_SUB(UTC_TIMESTAMP(3), INTERVAL 1 HOUR)",
        [clientIpHash],
      );
      if (Number((ipRequests as Array<{ count: number }>)[0]?.count ?? 0) >= 20) return errorResponse("Too many code requests from this connection. Try again later.", 429);
    }

    const providerConfigured = process.env.OTP_PROVIDER && process.env.OTP_PROVIDER !== "disabled";
    const isLocalDev = process.env.NODE_ENV !== "production" && process.env.OTP_DEV_MODE === "true";
    if (!providerConfigured && !isLocalDev) return errorResponse("Phone verification is not configured yet.", 503);

    const code = randomInt(100000, 1000000).toString();
    const challengeId = crypto.randomUUID();
    await pool.execute(
      `INSERT INTO otp_challenges (id, phone_e164, client_ip_hash, code_hash, expires_at, created_at)
       VALUES (?, ?, ?, ?, DATE_ADD(UTC_TIMESTAMP(3), INTERVAL 5 MINUTE), UTC_TIMESTAMP(3))`,
      [challengeId, phone, clientIpHash, codeHash(phone, code)],
    );
    if (isLocalDev && !providerConfigured) {
      console.info(`[RANKBOOK LOCAL OTP] ${phone}: ${code}`);
      return Response.json({ challengeId, expiresInSeconds: 300, developmentCode: code });
    }
    return errorResponse("The configured OTP provider adapter is not implemented.", 503);
  } catch (error) {
    console.error("OTP request failed", error);
    return errorResponse("Unable to request a verification code.");
  }
}
