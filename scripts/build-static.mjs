/**
 * Builds the site as plain files for hosting without Node.js (shared hosting, FTP).
 *
 * Usage: npm run build:static [-- /folder]
 *   /folder is the part of the address after the domain, when the site is not at its root.
 *
 * Upload everything inside out/ and nothing else. Accounts are switched off in this build.
 */
import { spawnSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";

const basePath = (process.argv[2] ?? "").replace(/\/+$/, "");
if (basePath && !/^(\/[\w-]+)+$/.test(basePath)) throw Error('The folder must look like "/oneday"');

rmSync("out", { recursive: true, force: true });
const { status } = spawnSync("npx", ["next", "build"], {
  stdio: "inherit",
  env: { ...process.env, NEXT_PUBLIC_STATIC: "1", NEXT_PUBLIC_BASE_PATH: basePath },
});
if (status !== 0) process.exit(status ?? 1);

// Static hosting has no redirects: the first page sends visitors to the English version.
writeFileSync("out/index.html", `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>OneDay</title>
<meta http-equiv="refresh" content="0; url=en/">
<a href="en/">OneDay</a>
</html>
`);
console.log(`\nReady: upload the contents of out/ to the folder that opens at <domain>${basePath}/`);
