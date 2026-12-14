// Guarda o app no aparelho para abrir sem internet (versão de site/iPhone; o APK não usa).
// Arquivos do app: rede primeiro (pega atualização quando há internet), cache quando offline. Fontes: cache primeiro.
const C = "mf-v1", APP = ["./", "index.html", "site.webmanifest", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "favicon.svg"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(APP))); self.skipWaiting() });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url), font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (r.method !== "GET" || (u.origin !== location.origin && !font)) return; // sincronização com o PC e o resto: direto na rede
  e.respondWith(caches.open(C).then(async c => {
    if (font) { const hit = await c.match(r); if (hit) return hit; try { const res = await fetch(r); c.put(r, res.clone()); return res } catch (err) { return Response.error() } }
    try { const res = await fetch(r); if (res.ok) c.put(r, res.clone()); return res }
    catch (err) { return (await c.match(r, { ignoreSearch: true })) || (r.mode === "navigate" ? c.match("index.html") : Response.error()) }
  }));
});
