import { createHash, randomBytes } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { getPool } from "@/lib/db";

const SESSION_COOKIE = "rankbook_session";
const REFRESH_COOKIE = "rankbook_refresh";

function jwtKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error("JWT_SECRET must be configured with at least 32 characters");
  return new TextEncoder().encode(secret);
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: string) {
  const sessionId = crypto.randomUUID();
  const token = randomBytes(32).toString("base64url");
  const refreshToken = randomBytes(48).toString("base64url");
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  await getPool().execute(
    "INSERT INTO auth_sessions (id, user_id, token_hash, refresh_token_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?, UTC_TIMESTAMP(3))",
    [sessionId, userId, hashToken(token), hashToken(refreshToken), expiresAt],
  );
  await setAuthCookies(sessionId, userId, token, refreshToken);
}

async function setAuthCookies(sessionId: string, userId: string, token: string, refreshToken: string) {
  const jwt = await new SignJWT({ sid: sessionId, uid: userId, token: hashToken(token) })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(jwtKey());
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, jwt, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 15 * 60,
  });
  cookieStore.set(REFRESH_COOKIE, refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
  });
}

export async function getSession() {
  let cookieStore = await cookies();
  let token = cookieStore.get(SESSION_COOKIE)?.value;
  let payload;
  try {
    if (!token) throw new Error("Access session is missing");
    ({ payload } = await jwtVerify(token, jwtKey()));
  } catch {
    if (!await refreshSession()) return null;
    cookieStore = await cookies();
    token = cookieStore.get(SESSION_COOKIE)?.value;
    if (!token) return null;
    try {
      ({ payload } = await jwtVerify(token, jwtKey()));
    } catch {
      return null;
    }
  }
  if (typeof payload.sid !== "string" || typeof payload.uid !== "string" || typeof payload.token !== "string") return null;
  const [rows] = await getPool().execute(
    `SELECT u.id, u.display_name, u.phone_e164, u.status, s.id AS session_id
     FROM auth_sessions s JOIN users u ON u.id = s.user_id
     WHERE s.id = ? AND s.user_id = ? AND s.token_hash = ? AND s.revoked_at IS NULL
       AND s.expires_at > UTC_TIMESTAMP(3) AND u.status = 'active'`,
    [payload.sid, payload.uid, payload.token],
  );
  const row = (rows as Array<{ id: string; display_name: string | null; phone_e164: string; status: string }>)[0];
  return row ?? null;
}

export async function revokeSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    let payload;
    try {
      ({ payload } = await jwtVerify(token, jwtKey()));
    } catch {
      payload = undefined;
    }
    if (typeof payload?.sid === "string") await getPool().execute("UPDATE auth_sessions SET revoked_at = UTC_TIMESTAMP(3) WHERE id = ?", [payload.sid]);
  }
  const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;
  if (refreshToken) {
    await getPool().execute("UPDATE auth_sessions SET revoked_at = UTC_TIMESTAMP(3) WHERE refresh_token_hash = ?", [hashToken(refreshToken)]);
  }
  cookieStore.set(SESSION_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
  cookieStore.set(REFRESH_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
}

export async function refreshSession() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;
  if (!refreshToken) return false;
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute(
      `SELECT s.id, s.user_id, s.token_hash, u.status
       FROM auth_sessions s JOIN users u ON u.id = s.user_id
       WHERE s.refresh_token_hash = ? AND s.revoked_at IS NULL AND s.expires_at > UTC_TIMESTAMP(3)
       FOR UPDATE`,
      [hashToken(refreshToken)],
    );
    const session = (rows as Array<{ id: string; user_id: string; token_hash: string; status: string }>)[0];
    if (!session || session.status !== "active") {
      await connection.rollback();
      cookieStore.set(REFRESH_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
      return false;
    }
    const nextAccessToken = randomBytes(32).toString("base64url");
    const nextRefreshToken = randomBytes(48).toString("base64url");
    await connection.execute(
      "UPDATE auth_sessions SET token_hash = ?, refresh_token_hash = ?, expires_at = DATE_ADD(UTC_TIMESTAMP(3), INTERVAL 30 DAY) WHERE id = ?",
      [hashToken(nextAccessToken), hashToken(nextRefreshToken), session.id],
    );
    await connection.commit();
    await setAuthCookies(session.id, session.user_id, nextAccessToken, nextRefreshToken);
    return true;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session) return { session: null, allowed: false };
  const [rows] = await getPool().execute(
    `SELECT 1 FROM user_roles ur JOIN roles r ON r.id = ur.role_id
     WHERE ur.user_id = ? AND r.name IN ('admin', 'owner') LIMIT 1`,
    [session.id],
  );
  return { session, allowed: (rows as unknown[]).length > 0 };
}
