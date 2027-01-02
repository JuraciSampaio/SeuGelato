/* Seu Gelato — service worker: rede primeiro, cache como reserva offline.
   A próxima abertura busca a versão publicada; sem internet, usa a última cópia. */
const CACHE = 'seu-gelato-v12';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './data.js',
  './logic.js',
  './app.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // 'reload' evita que o HTTP cache entregue uma cópia antiga durante a instalação.
    await cache.addAll(ASSETS.map((url) => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    // Remove só caches antigos deste app; outros sites do mesmo usuário não são tocados.
    const oldKeys = keys.filter((key) => key.startsWith('seu-gelato-') && key !== CACHE);
    await Promise.all(oldKeys.map((key) => caches.delete(key)));
    await self.clients.claim();
    if (oldKeys.length) {
      // Uma atualização da estratégia antiga (cache primeiro) para a nova:
      // recarrega a página aberta uma vez para sair imediatamente da cópia velha.
      const pages = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const page of pages) {
        if (page.url.startsWith(self.registration.scope) && typeof page.navigate === 'function') {
          page.navigate(page.url).catch(() => {});
        }
      }
    }
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    try {
      // Sempre consulta a rede e ignora o cache HTTP: a alteração publicada chega
      // na próxima abertura, sem precisar de Ctrl+F5 nem de recarregar a página.
      const fresh = await fetch(request, { cache: 'no-store' });
      if (fresh && fresh.ok && fresh.type === 'basic') {
        const cache = await caches.open(CACHE);
        await cache.put(request, fresh.clone());
      }
      return fresh;
    } catch (err) {
      // Sem internet: a última cópia guardada mantém o app funcionando offline.
      const cached = await caches.match(request);
      if (cached) return cached;
      if (request.mode === 'navigate') {
        return (await caches.match('./index.html')) || (await caches.match('./')) || Response.error();
      }
      throw err;
    }
  })());
});
