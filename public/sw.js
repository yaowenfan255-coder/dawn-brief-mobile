/* 晨读 · 离线壳（GitHub Pages 子路径版） */
const CACHE = 'dawn-static-v1'
const ROOT = new URL('./', self.location).href
const asset = (p) => new URL(p, ROOT).href
const SHELL = [
  ROOT,
  asset('m.css'),
  asset('m.js'),
  asset('static-api.js'),
  asset('manifest.webmanifest'),
  asset('icons/icon-192.png'),
  asset('icons/icon-512.png'),
  asset('icons/apple-touch-icon.png'),
  asset('data/latest.json'),
  asset('data/meta.json'),
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname.includes('/api/') || url.pathname.endsWith('/sw.js')) return

  // 新闻数据：网络优先，失败时用上一次缓存
  if (url.pathname.includes('/data/')) {
    event.respondWith(
      fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone()
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {})
        }
        return res
      }).catch(() => caches.match(req).then((r) => r || Response.error())),
    )
    return
  }

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() => caches.match(ROOT).then((r) => r || Response.error())),
    )
    return
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone()
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {})
        }
        return res
      }).catch(() => cached)
      return cached || network
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const c of clients) {
        if (c.url.startsWith(ROOT)) return c.focus()
      }
      return self.clients.openWindow(ROOT)
    }),
  )
})
