import { execFileSync, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { Pool } from "pg";

const dir = resolve(".oneday");
const db = dir + "/pg";
const action = process.argv[2];
const secret = () => randomBytes(36).toString("hex");
const run = (file, args) => execFileSync(file, args, { stdio: "inherit" });
if (action === "stop") {
  run("pg_ctl", ["-D", db, "stop"]);
  process.exit();
}
if (!existsSync(db + "/PG_VERSION")) {
  if (action !== "init" || existsSync(".env.local")) throw Error("Use db:init in a fresh working directory without .env.local");
  mkdirSync(dir, { mode: 0o700, recursive: true });
  writeFileSync(dir + "/admin", secret(), { mode: 0o600, flag: "wx" });
  run("initdb", ["-D", db, "-U", "oneday_owner", "--auth=scram-sha-256", "--pwfile=" + dir + "/admin", "-E", "UTF8", "--locale=C"]);
}
if (spawnSync("pg_ctl", ["-D", db, "status"]).status !== 0) {
  run("pg_ctl", ["-D", db, "-l", dir + "/postgres.log", "-o", `-k '${dir}' -c listen_addresses='' -c unix_socket_permissions=0700`, "start"]);
}
if (action === "init" && !existsSync(".env.local")) {
  const pool = new Pool({ host: dir, database: "postgres", user: "oneday_owner", password: readFileSync(dir + "/admin","utf8") });
  const password = secret();
  await pool.query(`CREATE ROLE oneday_app LOGIN PASSWORD '${password}'`);
  await pool.query("CREATE DATABASE oneday");
  await pool.end();
  writeFileSync(".env.local", `ONEDAY_LOCAL_PASSWORD=${password}
BETTER_AUTH_SECRET=${secret()}
BETTER_AUTH_URL=http://localhost:3000
`, { flag: "wx", mode: 0o600 });
}
