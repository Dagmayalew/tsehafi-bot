// Keeps the app's own files so it opens without internet. Speech models are cached by app.js.
const C = "app-17", FILES = ["./", "app.js", "docx.js", "mp4.js", "movie.js", "cuts.js", "shape.js", "words.js", "burn.js", "sound.js", "mix.js", "worker.js", "mic.js", "icon.png", "fonts/e400.woff2", "fonts/e700.woff2"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("app-") && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || /\/(models|engine)\//.test(u.pathname)) return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
