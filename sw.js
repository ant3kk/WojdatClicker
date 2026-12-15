/* Opcjonalna kopia offline tylko dla plików gry w bieżącym katalogu. */
'use strict';
importScripts('./precache.js');
const root = self.registration.scope;
const prefix = 'wojdat:' + root + ':';
const release = prefix + self.WOJDAT_RELEASE;
const urls = new Set(self.WOJDAT_FILES.map((path) => new URL(path, root).href));
self.addEventListener('install', (event) => {
  // Nowa kopia stanie się aktywna dopiero po pobraniu wszystkich zasobów.
  event.waitUntil(
    caches
      .open(release)
      .then((store) => store.addAll(Array.from(urls, (url) => new Request(url, { cache: 'reload' }))))
  );
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith(prefix) && name !== release) await caches.delete(name);
      }
      await self.clients.claim();
    })()
  );
});
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  url.hash = '';
  const href = url.href === root ? new URL('index.html', root).href : url.href;
  if (!urls.has(href)) return;
  event.respondWith(caches.match(href, { cacheName: release }).then((hit) => hit || fetch(event.request)));
});
