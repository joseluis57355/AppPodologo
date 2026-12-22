// Guarda la app en el móvil para que funcione sin conexión. Los DATOS no pasan por aquí:
// están en el almacenamiento del navegador (IndexedDB) y nunca se envían a ningún sitio.
// Al publicar (GitHub Actions), VERSION se cambia sola por el commit: el móvil recoge la versión nueva
// la siguiente vez que abra la agenda con conexión.
const VERSION = 'agenda-20261222-225620';
const ARCHIVOS = ['./', 'index.html', 'agenda.js', 'estilos.css', 'manifest.webmanifest', 'icono-180.png', 'icono-192.png', 'icono-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(claves => Promise.all(claves.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Primero lo guardado (abre al instante y sin conexión); si no está, se pide a la red.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
