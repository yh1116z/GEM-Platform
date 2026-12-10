import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'

const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'))
const bundledFiles = Object.values(manifest).flatMap((entry) => [
  entry.file,
  ...(entry.css ?? []),
  ...(entry.assets ?? []),
])
const precacheURLs = [...new Set([
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/gem-icon-180.png',
  '/icons/gem-icon-192.png',
  '/icons/gem-icon-512.png',
  // The 3D journey (three.js chunk, Draco decoder, 28 MB scene) loads on demand and is not precached.
  ...bundledFiles.filter((file) => !/draco_|scene-|JourneyScreen-/.test(file)).map((file) => `/${file}`),
])].sort()
const cacheVersion = createHash('sha256').update(precacheURLs.join('\n')).digest('hex').slice(0, 12)

const serviceWorker = `
const CACHE_PREFIX = 'gem-static-'
const CACHE_NAME = CACHE_PREFIX + '${cacheVersion}'
const PRECACHE_URLS = ${JSON.stringify(precacheURLs, null, 2)}
const PRECACHED = new Set(PRECACHE_URLS.map((path) => new URL(path, self.location.origin).href))

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME)
    await cache.addAll(PRECACHE_URLS)
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys()
    await Promise.all(cacheNames
      .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map((name) => caches.delete(name)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/functions/v1/')) return

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => {
      const shell = await caches.match('/index.html')
      return shell ?? Response.error()
    }))
    return
  }

  if (!PRECACHED.has(request.url)) return
  event.respondWith(caches.match(request).then((cached) => cached ?? fetch(request)))
})
`

await writeFile('dist/sw.js', serviceWorker.trimStart())
console.log(`Generated static-only service worker for ${precacheURLs.length} URLs.`)
