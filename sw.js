// Gamas MRT – Service Worker
const CACHE = 'gamas-mrt-v52';
const ASSETS = ['./', './index.html', './diesel.html', './electrico.html', './portada_mecanico.jpg', './portada_diesel.jpg', './portada_electrico.jpg', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // v33 (14-nov-26): NINGÚN dato de Supabase se guarda en caché (inspecciones, config, fotos).
  // Antes solo se excluía diesel_: la lista de inspecciones se quedaba congelada en el celular
  // y la sincronización borraba localmente lo recién capturado -> volvían a salir como atrasadas.
  if (e.request.url.indexOf('supabase.co') !== -1) return;
  if (e.request.url.indexOf('/rest/v1/') !== -1 || e.request.url.indexOf('/storage/v1/') !== -1) return;
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(res => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
