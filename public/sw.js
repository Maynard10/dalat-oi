/* Đà Lạt Ơi! service worker: offline shell + cached assets so a saved itinerary opens offline. */
// Replaced with a per-build id by scripts/prerender.mjs, so each deploy gets fresh caches and the
// activate step deletes the previous deploy's JS, CSS and pages.
const VERSION = '__BUILD_ID__'
const SHELL = `dalatoi-shell-${VERSION}`
const ASSETS = `dalatoi-assets-${VERSION}`
const BASE = new URL('./', self.location).pathname

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll([BASE, `${BASE}lich-trinh/`, `${BASE}manifest.webmanifest`, `${BASE}favicon.svg`])).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('dalatoi-') && k !== SHELL && k !== ASSETS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return

  // Pages: network first, fall back to the cached page or the app shell.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          // Only keep real pages, never a 404 or an error page.
          if (res.ok) {
            const copy = res.clone()
            caches.open(SHELL).then((c) => c.put(req, copy))
          }
          return res
        })
        .catch(() => caches.match(req).then((r) => r || caches.match(BASE))),
    )
    return
  }

  // Hashed build assets and fonts never change under the same URL: cache first.
  if (/\/(assets|fonts)\//.test(url.pathname)) {
    e.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone()
              caches.open(ASSETS).then((c) => c.put(req, copy))
            }
            return res
          }),
      ),
    )
    return
  }

  // Images and icons keep their file names when replaced: serve the cached copy, refresh it in the background.
  if (/\/(images|icons)\//.test(url.pathname)) {
    e.respondWith(
      caches.open(ASSETS).then((c) =>
        c.match(req).then((hit) => {
          const fresh = fetch(req)
            .then((res) => {
              if (res.ok) c.put(req, res.clone())
              return res
            })
            .catch(() => hit)
          if (hit) e.waitUntil(fresh)
          return hit || fresh
        }),
      ),
    )
  }
})
