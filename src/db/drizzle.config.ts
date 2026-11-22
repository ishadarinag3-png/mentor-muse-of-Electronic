import { defineConfig } from "drizzle-kit";
import * as dotenv from "dotenv";

// Load environment variables from .env file.
dotenv.config();

const sqlHost = process.env.SQL_HOST;
const sqlDbName = process.env.SQL_DB_NAME;
const user = process.env.SQL_ADMIN_USER;
const password = process.env.SQL_ADMIN_PASSWORD;

if (!sqlHost) {
  throw new Error("SQL_HOST must be set in environment variables.");
}
if (!sqlDbName) {
  throw new Error("SQL_DB_NAME must be set in environment variables.");
}
if (!user) {
  throw new Error("SQL_ADMIN_USER must be set in environment variables.");
}
if (!password) {
  throw new Error("SQL_ADMIN_PASSWORD must be set in environment variables.");
}
// SSL aligned with the runtime pool (src/db/index.ts, DB-SSL-FIX
// 2026-11-22): local hosts stay plaintext, hosted providers such as
// Neon require verified TLS. This config is CLI-only (drizzle-kit
// migrations, run manually with the SQL_ADMIN_* credentials).
const LOCAL_SQL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);
const isLocalSqlHost = LOCAL_SQL_HOSTS.has(sqlHost.trim().toLowerCase());

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  schemaFilter: ["public"],
  dbCredentials: {
    host: sqlHost,
    user: user,
    password: password,
    database: sqlDbName,
    ssl: isLocalSqlHost ? false : { rejectUnauthorized: true },
  },
  verbose: true,
});
