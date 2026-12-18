// Rede primeiro; sem internet, usa a cópia guardada.
const C = "calma-4"; // subir a cada publicação, junto com o ?v= do index.html
importScripts("voz.js?v=2.3");
const novo = l => l.map(f => new Request(f, {cache:"reload"})); // ignora o que o navegador guardou
const F = ["./","index.html","estilo.css","dados.js","voz.js","app.js","manifest.json","assets/archivo.woff2","assets/sargento.webp","assets/icone.svg"];
const V = [...new Set(Object.values(VOZ))].map(a => "voz/" + a);
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(novo(F)).then(() => c.addAll(novo(V)).catch(() => {})))); });
self.addEventListener("activate", e => e.waitUntil((async () => {
  const k = await caches.keys(), velha = k.some(x => /^calma-[12]$/.test(x)); // versões 2.0 e 2.1 não sabem se recarregar sozinhas
  await Promise.all(k.filter(x => /^(cabeca|calma)-/.test(x) && x !== C).map(x => caches.delete(x)));
  await clients.claim();
  if (velha) for (const c of await clients.matchAll({type:"window"})) c.navigate(c.url).catch(() => {});
})()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.url.includes("/voz/")) return e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
  e.respondWith(fetch(e.request.url, {cache:"no-cache"}).then(r => {
    if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(C).then(x => x.put(e.request, c))); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch:true})));
});
