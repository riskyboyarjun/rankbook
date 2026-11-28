import { readFile } from "node:fs/promises";
import mysql from "mysql2/promise";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("Set DATABASE_URL before initializing the database.");
  process.exitCode = 1;
} else {
  const parsed = new URL(connectionString);
  const database = decodeURIComponent(parsed.pathname.replace(/^\//, ""));
  const connection = await mysql.createConnection({
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 3306,
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    multipleStatements: true,
    timezone: "Z",
  });
  try {
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database.replaceAll("`", "``")}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci`);
    await connection.changeUser({ database });
    const schema = await readFile(new URL("../database/schema.sql", import.meta.url), "utf8");
    await connection.query(schema);
    console.log("RANKBOOK schema and sample content are ready.");
  } finally {
    await connection.end();
  }
}
