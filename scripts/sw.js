/**
 * Service worker of the static site. `npm run build:static` puts it into out/ with the version of the build.
 *
 * Pages come from the network first, so dates and fees are never older than they have to be. Without a
 * connection, or when it is too slow, they come from what was opened before or saved with the
 * "Study without internet" button (src/lib/offline.ts).
 */
const VERSION = "__VERSION__";
const VISITED = `oneday-visited-${VERSION}`;
const PATIENCE_MS = 4000;
const root = new URL(self.registration.scope).pathname;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil((async () => {
  for (const name of await caches.keys()) {
    if (name.startsWith("oneday-visited-") && name !== VISITED) await caches.delete(name);
  }
  await self.clients.claim();
})()));

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin || !url.pathname.startsWith(root)) return;
  // "reload" is the download of the saved copy itself: it must see the server and not an old answer.
  if (request.cache === "reload") return;
  const path = url.pathname.slice(root.length);

  // These files never change under the same name, or change too rarely to spend mobile data on them.
  if (/^(_next\/static|stage)\//.test(path) || /\.(svg|png)$/.test(path)) event.respondWith(fromCacheFirst(request, url.pathname));
  else if (request.mode === "navigate") event.respondWith(page(event, url.pathname));
  // Data for moving between pages without a reload. If it fails, Next.js opens the page itself, which may be saved.
  else if (path.endsWith(".txt")) event.respondWith(pageData(request, url.pathname));
});

async function keep(key, response) {
  if (response.ok && !response.redirected && response.type === "basic") {
    // Full storage must not break the page.
    await caches.open(VISITED).then((cache) => cache.put(key, response)).catch(() => {});
  }
}

async function fromCacheFirst(request, key) {
  const saved = await caches.match(key);
  if (saved) return saved;
  const response = await fetch(request);
  await keep(key, response.clone());
  return response;
}

/** The newest copy: a page opened after the last update, and only then the saved one. */
async function savedPage(key) {
  return (await (await caches.open(VISITED)).match(key)) ?? caches.match(key);
}

async function page(event, pathname) {
  const key = pathname.endsWith("/") || /\.\w+$/.test(pathname) ? pathname : `${pathname}/`;
  const saved = await savedPage(key);
  const fresh = fetch(event.request).then((response) => {
    event.waitUntil(keep(key, response.clone()));
    return response;
  });
  try {
    if (!saved) return await fresh;
    const late = new Promise((resolve) => setTimeout(resolve, PATIENCE_MS, saved));
    return await Promise.race([fresh, late]);
  } catch {
    return saved ?? notSaved(pathname);
  }
}

async function pageData(request, pathname) {
  const key = pathname.replace(/[^/]*$/, "");
  if (!(await savedPage(key))) return fetch(request);
  const tooLate = new Promise((resolve) => setTimeout(resolve, PATIENCE_MS, Response.error()));
  return Promise.race([fetch(request), tooLate]).catch(() => Response.error());
}

const TEXTS = {
  en: ["This page is not saved", "There is no internet now. These pages may open:", "UNT trainer", "Careers"],
  ru: ["Эта страница не сохранена", "Сейчас нет интернета. Могут открыться эти страницы:", "Тренажёр ЕНТ", "Профессии"],
  kk: ["Бұл бет сақталмаған", "Қазір интернет жоқ. Мына беттер ашылуы мүмкін:", "ҰБТ тренажері", "Мамандықтар"],
};

function notSaved(pathname) {
  const first = pathname.slice(root.length).split("/")[0];
  const lang = first in TEXTS ? first : "en";
  const [title, text, trainer, careers] = TEXTS[lang];
  return new Response(`<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>${title}</title><style>body{font:1.25rem/1.6 system-ui;max-width:34rem;margin:4rem auto;padding:0 1rem;color:#17203d}a{color:#1d43b5;display:inline-block;padding:.5rem 0}</style>
<h1>${title}</h1><p>${text}</p><ul><li><a href="${root}${lang}/trainer/">${trainer}</a><li><a href="${root}${lang}/careers/">${careers}</a></ul></html>`,
  { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
}
