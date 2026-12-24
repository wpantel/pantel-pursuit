// Saves the site on the phone so it opens without internet. vite.config.ts fills in FILES and VERSION.
const CACHE = `pantel-pursuit-${VERSION}`

self.addEventListener('install', (event) => {
  self.skipWaiting()
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })))),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

/** Ignores the Vary header, which would otherwise hide saved scripts from the page asking for them. */
const findSaved = (request) => caches.match(request, { ignoreVary: true })

/** The newest page if it arrives quickly, or the saved one if the connection is slow or gone. */
async function openPage(request) {
  const saved = await findSaved('/')
  if (!saved) return fetch(request)
  const tooSlow = new Promise((resolve) => setTimeout(() => resolve(saved), 3000))
  return Promise.race([fetch(request).catch(() => saved), tooSlow])
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return
  event.respondWith(
    request.mode === 'navigate' ? openPage(request) : findSaved(request).then((saved) => saved ?? fetch(request)),
  )
})
