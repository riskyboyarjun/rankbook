import mysql from "mysql2/promise";

const phone = process.argv[2];
if (!phone || !/^\+[1-9]\d{7,14}$/.test(phone)) {
  console.error("Usage: npm run db:grant-admin -- +919876543210");
  process.exitCode = 1;
} else if (!process.env.DATABASE_URL) {
  console.error("Set DATABASE_URL before granting administrator access.");
  process.exitCode = 1;
} else {
  const parsed = new URL(process.env.DATABASE_URL);
  const connection = await mysql.createConnection({
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 3306,
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    database: decodeURIComponent(parsed.pathname.replace(/^\//, "")),
    timezone: "Z",
  });
  try {
    const [users] = await connection.execute("SELECT id FROM users WHERE phone_e164 = ? AND status = 'active'", [phone]);
    const user = users[0];
    if (!user) {
      console.error("No active account exists for this phone. Sign in once, then run this command.");
      process.exitCode = 1;
    } else {
      await connection.execute(
        "INSERT IGNORE INTO user_roles (user_id, role_id) SELECT ?, id FROM roles WHERE name = 'admin'",
        [user.id],
      );
      console.log(`Administrator role granted to ${phone}.`);
    }
  } finally {
    await connection.end();
  }
}
