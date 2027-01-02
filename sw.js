// Funciona sin cobertura y recibe los avisos con la app cerrada
const VERSION = 'pushon-9e258ae089';
const SHELL = ['./', './index.html', './manifest.webmanifest', './fonts/archivo.woff2', './fonts/fredoka.woff2', './icons/icon-192.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('pushon-') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(k => k.put('./index.html', c)); } return r; }).catch(() => caches.match('./index.html'))); return; }
  e.respondWith(caches.match(e.request).then(h => h || fetch(e.request)));
});
// La creatina se queda en pantalla hasta tocarla donde el sistema lo permite (en el ordenador). Cada repetición quita la anterior y vuelve a sonar
const clearTag = async t => { try { for (const n of await self.registration.getNotifications()) if (n.tag.startsWith(t)) n.close(); } catch (e) {} };
self.addEventListener('push', e => { let d = {}; try { d = e.data.json(); } catch (x) {} const cr = d.tag === 'crea'; e.waitUntil((cr ? clearTag('crea') : Promise.resolve()).then(() => self.registration.showNotification(d.title || 'Push On Through', { body: d.body || '', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: cr ? 'crea-' + Date.now() : d.tag, requireInteraction: cr, data: { url: d.url || './', tag: d.tag } }))); });
self.addEventListener('notificationclick', e => { e.notification.close(); const url = new URL((e.notification.data || {}).url || './', self.registration.scope).href; e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { for (const c of cs) if (c.url.startsWith(self.registration.scope) && 'focus' in c) { if (((e.notification.data || {}).tag) === 'crea') c.postMessage('crea'); return c.focus(); } return self.clients.openWindow(url); })); });
