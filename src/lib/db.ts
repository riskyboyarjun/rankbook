import mysql, { type Pool } from "mysql2/promise";

let pool: Pool | undefined;

export function getPool() {
  if (pool) return pool;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not configured");
  const parsed = new URL(connectionString);
  pool = mysql.createPool({
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 3306,
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    database: parsed.pathname.replace(/^\//, ""),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    timezone: "Z",
    decimalNumbers: true,
  });
  return pool;
}

export function errorResponse(message: string, status = 500) {
  const requestId = crypto.randomUUID();
  return Response.json({ error: { code: status >= 500 ? "INTERNAL_ERROR" : "REQUEST_ERROR", message, requestId } }, { status });
}
