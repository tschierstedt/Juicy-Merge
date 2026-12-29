const CACHE_NAME = "juicy-merge-deluxe-v4";
const ASSETS = ["./", "./index.html", "./manifest.json", "./icon.png", "./sh.mp3"];

self.addEventListener("install", (event) => {
  // Einzeln cachen: eine fehlende Datei bricht die Installation nicht ab
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => Promise.allSettled(ASSETS.map((a) => cache.add(a))))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith("juicy-merge") && k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Erst Netz (damit Updates ankommen), offline aus dem Cache
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(event.request).then((hit) =>
          hit || (event.request.mode === "navigate" ? caches.match("./index.html") : Response.error())
        )
      )
  );
});
