const scope = self.registration.scope;
const entry = new URL('index.html', scope).href;
const cacheName = 'castlefall:draw-next';
const release = html => {
  const data = html.match(/<script id="play-release" type="application\/json">([^<]+)<\/script>/);
  return data && JSON.parse(data[1]);
};

async function download() {
  const response = await fetch(entry, { cache: 'no-store', signal: AbortSignal.timeout(6000) });
  if (!response.ok || response.redirected) throw Error(`Index ${response.status}`);
  const html = await response.clone().text();
  if (html.includes('<meta name="castlefall-reset">')) return { response, reset: true };
  const build = release(html);
  if (!build && html.includes('<title>Castlefall</title>') && html.includes('id="saveFile"')
    && html.includes('src="./assets/') && html.includes('</html>')) return { response };
  if (!build) throw Error('Missing Castlefall release');
  const cache = await caches.open(cacheName);
  const previous = await cache.match(entry);
  if (previous && release(await previous.text())?.id === build.id) return { response, build };
  await Promise.all(Object.entries(build.files).map(async ([name, size]) => {
    const url = new URL(name, scope).href;
    if (name.startsWith('assets/') && await cache.match(url)) return;
    const asset = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(60000) });
    if (!asset.ok || asset.redirected || asset.headers.get('content-type')?.includes('text/html')
      || (await asset.clone().arrayBuffer()).byteLength !== size) throw Error(`Incomplete ${name}`);
    await cache.put(url, asset);
  }));
  await cache.put(entry, response.clone());
  return { response, build };
}

let pending;
function latest() {
  pending ??= download().finally(() => { pending = undefined; });
  return pending;
}

self.addEventListener('install', event => {
  event.waitUntil(latest().then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('message', event => {
  if (event.data !== 'check-release' || !event.source?.url.startsWith(scope)) return;
  event.waitUntil(latest().then(({ build }) => event.source.postMessage({ release: build?.id ?? 'legacy' }))
    .catch(error => console.warn('Castlefall update unavailable', error)));
});

async function openGame(request) {
  try {
    const { response, build, reset } = await latest();
    if (reset) await Promise.all([self.registration.unregister(), caches.delete(cacheName)]);
    if (!build) return response.clone();
    const windows = await self.clients.matchAll({ includeUncontrolled: true });
    if (!windows.some(client => client.url.startsWith(scope))) {
      const cache = await caches.open(cacheName);
      const keep = new Set(Object.keys(build.files).map(name => new URL(name, scope).href));
      for (const key of await cache.keys()) {
        if (key.url.startsWith(scope + 'assets/') && !keep.has(key.url)) await cache.delete(key);
      }
    }
    return response.clone();
  } catch (error) {
    console.warn('Opening saved Castlefall release', error);
    return await caches.match(entry, { cacheName }) ?? fetch(request);
  }
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  const url = new URL(request.url);
  if (request.mode === 'navigate') {
    if (url.pathname === '/draw-next/' || url.pathname === '/draw-next/index.html') {
      event.respondWith(openGame(request));
    }
  } else {
    event.respondWith(caches.match(request.url, { cacheName }).then(hit => hit ?? fetch(request)));
  }
});
