/* الموقع بدون إنترنت: الصفحات والسكربتات من الشبكة أولاً (دائماً آخر نسخة)، والصور والمجسمات والخطوط من الذاكرة وتتحدث في الخلفية. */
const C = 'qaffas-v2', SHELL = ['./', 'js/plus.css', 'js/more.css', 'js/theme.js', 'js/icons.js', 'js/scene.js', 'js/real.js', 'js/extras.js', 'js/plus.js', 'js/more.js', 'lib/three.r128.min.js', 'lib/fonts/readex-ar.woff2', 'lib/fonts/readex-la.woff2', 'lib/fonts/inter-la.woff2'];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(C).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => { }))))); });
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('qaffas-') && n !== C).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range')) return;
  const net = () => fetch(r).then(q => { if (q.ok && q.status === 200) { const k = q.clone(); caches.open(C).then(c => c.put(r, k)).catch(() => { }); } return q; });
  if (/\/(img|model|lib)\//.test(u.pathname)) { e.respondWith(caches.match(r).then(m => { const n = net(); if (m) { e.waitUntil(n.catch(() => { })); return m; } return n; })); return; }
  e.respondWith(net().catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
