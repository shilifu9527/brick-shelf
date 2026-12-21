const files = ["192.png", "512.png", "a3.html", "a3.webmanifest", "app.webmanifest", "apple-touch-icon-180x180.png", "apple-touch-icon-precomposed.png", "apple-touch-icon.png", "chi_sim.traineddata", "demo-feed.json", "demo.html", "engine.js", "excel-BG-4j43S.js", "icon-check.css", "index-3PSe5Hw1.css", "index-8eEHcUJN.js", "index.html", "local-icon.js", "ocr-worker.js", "sets.json", "src-qaUZdzK-.js"],
  version = "brick-shelf:" + self.registration.scope + ":" + "b8911d25006042e6";
const here = self.registration.scope;
self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const c = await caches.open(version);
      for (const f of files) {
        const resource = new URL(f, here);
        resource.searchParams.set("rev", version);
        const r = await fetch(resource, {
          cache: "no-store",
          redirect: "error",
        });
        if (
          !r.ok ||
          !r.headers
            .get("content-type")
            ?.includes(
              f.endsWith(".traineddata") || f.endsWith(".xlsx")
                ? ""
                : f.endsWith(".js")
                  ? "javascript"
                  : f.endsWith(".css")
                    ? "css"
                    : f.endsWith(".png")
                      ? "png"
                      : f.endsWith(".json")
                        ? "json"
                        : f.endsWith("webmanifest")
                          ? ""
                          : "html",
            )
        )
          throw Error(f);
        await c.put(new URL(f, here), r);
      }
      // Activate only once the full offline build is available. Never reload an open form.
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      await self.clients.claim();
      // Leave the previous build available to any still-open pages.
      const old = (await caches.keys()).filter(
        (k) => k.startsWith("brick-shelf:" + self.registration.scope + ":") && k !== version,
      );
      for (const k of old.slice(0, -1)) await caches.delete(k);
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(here)) return;
  const f = e.request.url.slice(here.length).split("?")[0] || "index.html";
  if (!files.includes(f) && /^assets\/[a-zA-Z0-9_-]+\.(js|css)$/.test(f)) {
    e.respondWith(
      caches.match(new URL(f, here)).then((r) => r || fetch(e.request)),
    );
    return;
  }
  if (files.includes(f))
    e.respondWith(
      caches
        .open(version)
        .then((c) => c.match(new URL(f, here)))
        .then((r) => r || fetch(e.request)),
    );
});
