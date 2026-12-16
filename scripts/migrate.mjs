import { getMigrations } from "better-auth/db/migration";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Pool } from "pg";

const local = !process.env.MIGRATION_DATABASE_URL && !!process.env.ONEDAY_LOCAL_PASSWORD;
if (!local && !process.env.MIGRATION_DATABASE_URL) throw Error("Set MIGRATION_DATABASE_URL");
const database = new Pool(local ? {
  host: resolve(".oneday"), user: "oneday_owner", database: "oneday",
  password: readFileSync(".oneday/admin", "utf8"),
} : { connectionString: process.env.MIGRATION_DATABASE_URL });
try {
  const migration = await getMigrations({ database, rateLimit: { enabled: true, storage: "database" } });
  await migration.runMigrations();
  await database.query(`
    CREATE TABLE IF NOT EXISTS student_state (
      student_id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
      revision integer NOT NULL DEFAULT 0,
      data jsonb NOT NULL DEFAULT '{}'::jsonb
    );
    REVOKE CREATE ON SCHEMA public FROM PUBLIC;
    GRANT USAGE ON SCHEMA public TO oneday_app;
    GRANT SELECT, INSERT, UPDATE, DELETE ON "user", "session", "account", "verification", "rateLimit", student_state TO oneday_app;
  `);
} finally { await database.end(); }
