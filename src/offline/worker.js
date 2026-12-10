/* BUILD is generated from the production manifest. No personal data is cached. */
const PREFIX = 'fitfinder-offline-';
const CACHE = PREFIX + BUILD.version;
const assets = new Map(BUILD.entries.map(entry => [entry.url, entry]));
let preparing;
async function fetchAsset(entry) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try { return await fetch(entry.url, { cache: 'reload', integrity: entry.integrity, credentials: 'omit', signal: controller.signal }); }
  finally { clearTimeout(timeout); }
}
function prepare() {
  if (preparing) return preparing;
  preparing = (async () => {
    const cache = await caches.open(CACHE);
    const queue = [...BUILD.entries];
    await Promise.all(Array.from({ length: 4 }, async () => {
      while (queue.length) {
        const entry = queue.shift();
        if (await cache.match(entry.url)) continue;
        const response = await fetchAsset(entry);
        if (!response.ok || response.redirected || response.type === 'opaque') throw Error('Incomplete offline download');
        await cache.put(entry.url, response);
      }
    }));
  })().finally(() => { preparing = undefined; });
  return preparing;
}
async function status() {
  const cache = await caches.open(CACHE);
  const ready = (await Promise.all(BUILD.entries.map(entry => cache.match(entry.url)))).every(Boolean);
  const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  return { version: BUILD.version, bytes: BUILD.bytes, ready, resources: BUILD.entries.length, windows: windows.length };
}
self.addEventListener('install', event => {
  // Waiting is deliberate: installing an update never interrupts an active session.
  event.waitUntil(prepare().catch(async error => { await caches.delete(CACHE); throw error; }));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter(name => name.startsWith(PREFIX) && name !== CACHE);
    // Keep the preceding release too; only our own static caches may be removed.
    await Promise.all(old.slice(0, -1).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const navigation = request.mode === 'navigate' && (url.pathname === '/' || url.pathname === '/index.html');
  const key = navigation ? '/' : url.search ? '' : url.pathname;
  const entry = assets.get(key);
  if (!entry) return; // APIs, fonts, PDF, PNG originals and arbitrary URLs bypass this worker.
  event.respondWith((async () => {
    if (!await caches.has(CACHE)) return fetch(request);
    const cache = await caches.open(CACHE);
    const cached = await cache.match(key);
    if (cached) return cached;
    // Integrity prevents an old worker repairing its HTML with a different release.
    const response = await fetchAsset(entry);
    // Refill only by an explicit preparation; removing a download must not recreate it.
    return response;
  })());
});
self.addEventListener('message', event => {
  const port = event.ports?.[0];
  if (!port || !event.source?.url || new URL(event.source.url).origin !== self.location.origin) return;
  event.waitUntil((async () => {
    try {
      if (event.data?.type === 'STATUS') port.postMessage(await status());
      else if (event.data?.type === 'PREPARE') { await prepare(); port.postMessage(await status()); }
      else if (event.data?.type === 'ACTIVATE') {
        const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        if (windows.length > 1) { port.postMessage({ error: 'other-tabs' }); return; }
        port.postMessage({ activating: true }); await self.skipWaiting();
      }
    } catch { port.postMessage({ error: 'offline-storage' }); }
  })());
});
