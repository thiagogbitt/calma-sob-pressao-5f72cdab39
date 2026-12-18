// Rede primeiro; sem internet, usa a cópia guardada.
const C = "calma-2";
importScripts("voz.js");
const F = ["./","index.html","estilo.css","dados.js","voz.js","app.js","manifest.json","assets/archivo.woff2","assets/sargento.webp","assets/icone.svg"];
const V = [...new Set(Object.values(VOZ))].map(a => "voz/" + a);
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F).then(() => c.addAll(V).catch(() => {})))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => /^(cabeca|calma)-/.test(x) && x !== C).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.url.includes("/voz/")) return e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(C).then(x => x.put(e.request, c))); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch:true})));
});
