const CACHE = 'sth-shell-v3';
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(['/', '/icon.svg', '/manifest.webmanifest'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('sth-shell-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== self.location.origin || u.pathname.startsWith('/api/'))
    return; if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { if (res.ok)
        caches.open(CACHE).then(c => c.put('/', res.clone())); return res; }).catch(() => caches.match('/')));
    return;
} if (u.pathname.startsWith('/assets/') || ['/icon.svg', '/manifest.webmanifest'].includes(u.pathname)) {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok)
        caches.open(CACHE).then(c => c.put(r, res.clone())); return res; })));
} });
