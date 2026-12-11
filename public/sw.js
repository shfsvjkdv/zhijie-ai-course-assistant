const CACHE = 'zhijie-runtime-v2'
const CORE = ['./manifest.webmanifest', './icon-192.png', './icon-512.png']

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then(async response => {
          if (response.ok) {
            const cache = await caches.open(CACHE)
            await cache.put('./index.html', response.clone())
          }
          return response
        })
        .catch(async () => (await caches.match(event.request)) || (await caches.match('./index.html')) || Response.error())
    )
    return
  }

  event.respondWith(
    caches.match(event.request).then(cached => {
      const network = fetch(event.request).then(async response => {
        if (response.ok) {
          const cache = await caches.open(CACHE)
          await cache.put(event.request, response.clone())
        }
        return response
      })
      return cached || network
    })
  )
})
