// Service worker. Seznam souborů doplní scripts/build.mjs.
// Základ aplikace a každá hra mají vlastní cache pojmenovanou podle obsahu,
// takže se po změně jedné hry znovu stahuje jen ona.
const MANIFEST = /*__MANIFEST__*/ null;

// Všechny projekty na <uživatel>.github.io sdílejí úložiště, proto vlastní prefix.
const PREFIX = 'katia-games:';
const SHELL = `${PREFIX}shell:${MANIFEST.shell.version}`;
const gamePrefix = (id) => `${PREFIX}game:${id}:`;
const gameCache = (id) => gamePrefix(id) + MANIFEST.games[id].version;
const scope = self.registration.scope;

async function isComplete(name, bundle) {
  if (!(await caches.has(name))) return false;
  const cache = await caches.open(name);
  return (await cache.keys()).length === bundle.files.length;
}

async function download(name, bundle) {
  if (await isComplete(name, bundle)) return;
  const cache = await caches.open(name);
  // integrity zaručí, že se během nasazování nesmíchají soubory dvou verzí.
  await cache.addAll(bundle.files.map(([file, integrity]) =>
    new Request(new URL(file, scope), { cache: 'no-cache', integrity })));
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    await download(SHELL, MANIFEST.shell);
    // Už stažené hry aktualizuj hned, aby po výměně verze dál fungovaly offline.
    const names = await caches.keys();
    for (const [id, bundle] of Object.entries(MANIFEST.games)) {
      if (names.some((n) => n.startsWith(gamePrefix(id)))) await download(gameCache(id), bundle);
    }
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keep = new Set([SHELL, ...Object.keys(MANIFEST.games).map(gameCache)]);
    for (const name of await caches.keys()) {
      if (name.startsWith(PREFIX) && !keep.has(name)) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data === 'activate') {
    self.skipWaiting();
  } else if (event.data === 'download-games') {
    event.waitUntil((async () => {
      for (const [id, bundle] of Object.entries(MANIFEST.games)) {
        let ready = true;
        try {
          await download(gameCache(id), bundle);
        } catch {
          ready = false; // offline nebo plné úložiště, zkusí se to příště
        }
        event.source.postMessage({ type: 'game-status', id, ready });
      }
    })());
  }
});

async function respond(request) {
  const url = new URL(request.url);
  url.search = '';
  url.hash = '';
  if (url.pathname.endsWith('/')) url.pathname += 'index.html';
  const id = url.href.slice(scope.length).match(/^games\/([^/]+)\//)?.[1];
  const name = id && Object.hasOwn(MANIFEST.games, id) ? gameCache(id) : SHELL;
  const cached = await caches.match(url.href, { cacheName: name });
  if (cached) return cached;
  try {
    return await fetch(request);
  } catch (err) {
    // Hra ještě není stažená a není připojení: zpátky na rozcestník.
    if (request.mode === 'navigate') return Response.redirect(scope);
    throw err;
  }
}

self.addEventListener('fetch', (event) => {
  if (event.request.method === 'GET' && event.request.url.startsWith(scope)) {
    event.respondWith(respond(event.request));
  }
});
