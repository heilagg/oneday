/**
 * Builds the site as plain files for hosting without Node.js (shared hosting, FTP).
 *
 * Usage: npm run build:static [-- /folder]
 *   /folder is the part of the address after the domain, when the site is not at its root.
 *
 * Also writes offline.json (what "Study without internet" saves) and sw.js (opens it without a connection).
 *
 * Upload everything inside out/ and nothing else. Accounts are switched off in this build.
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { brotliCompressSync } from "node:zlib";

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
// What has to be saved for work without internet. Sizes are what the phone downloads: servers compress text.
const langs = ["en", "ru", "kk"];
const all = readdirSync("out", { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => `${entry.parentPath}/${entry.name}`.replaceAll("\\", "/").slice("out/".length))
  .sort();
const pack = (paths) => {
  const files = paths.map((path) => ({ path, data: readFileSync(`out/${path}`) }));
  const bytes = files.reduce((sum, { path, data }) => sum + (/\.(html|js|css|json|svg)$/.test(path) ? brotliCompressSync(data).length : data.length), 0);
  // Pages are saved under the address people open: "ru/trainer/", not "ru/trainer/index.html".
  return { bytes, files: files.map(({ path }) => path.replace(/(^|\/)index\.html$/, "$1")) };
};
const hash = createHash("sha256");
for (const path of all) hash.update(path).update(readFileSync(`out/${path}`));
const offline = {
  version: hash.digest("hex").slice(0, 12),
  common: pack(all.filter((path) => /^_next\/static\/(chunks|media)\//.test(path) || /^(icon|app-icon)[^/]*\.(svg|png)$/.test(path))),
  pictures: pack(all.filter((path) => path.startsWith("stage/"))),
  // Accounts need a server, so their page is not saved.
  ...Object.fromEntries(langs.map((lang) => [lang, pack(all.filter((path) =>
    path === `manifest-${lang}.json` || (path.startsWith(`${lang}/`) && path.endsWith("/index.html") && path !== `${lang}/account/index.html`)))])),
};
writeFileSync("out/offline.json", JSON.stringify(offline));
writeFileSync("out/sw.js", readFileSync("scripts/sw.js", "utf8").replace("__VERSION__", offline.version));
console.log(`\nReady: upload the contents of out/ to the folder that opens at <domain>${basePath}/`);
