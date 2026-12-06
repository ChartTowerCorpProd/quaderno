/* Quaderno di bordo: funziona anche offline. I dati non passano da qui: restano sul dispositivo e nel tuo repository. */
const CACHE = 'quaderno-1.0.0';
const SHELL = ['./', './index.html', './core.js', './app.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || u.hostname === 'api.github.com') return;
  if (u.origin === self.location.origin) {
    // prima la rete (così ricevi gli aggiornamenti dell'app), poi la copia salvata
    // se la rete non risponde, o rimanda al login di Cloudflare Access, usa la copia salvata
    e.respondWith(fetch(req).then(r => {
      if (r.ok && !r.redirected && r.type === 'basic') { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; }
      return caches.match(req).then(c => c || r);
    }).catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
    return;
  }
  if (/fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com/.test(u.hostname)) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return res; })));
  }
});
