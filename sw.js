const CACHE_NAME = 'tola-dubber-shell-v3';
const VIP_VAULT_CACHE = 'tola-dubber-vip-vault';
const VIP_VAULT_KEY = '/_vip_vault.json';
const SHELL_ASSETS = [
  '/',
  '/index.html',
  '/style.css?v=neon_saas_v3',
  '/video-editor.js?v=1',
  '/festive-snow.js?v=1',
  '/pwa-install.js?v=4',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== VIP_VAULT_CACHE)
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// Store or clear encoded VIP token so dynamic /manifest.webmanifest preserves remaining days across PWA installs
self.addEventListener('message', (event) => {
  const msg = event.data;
  if (!msg || typeof msg !== 'object') return;
  if (msg.type === 'SAVE_VIP_TOKEN' && msg.vipToken && Number(msg.expiresAt) > Date.now()) {
    event.waitUntil(
      caches.open(VIP_VAULT_CACHE).then((cache) =>
        cache.put(VIP_VAULT_KEY, new Response(JSON.stringify({
          vipToken: String(msg.vipToken),
          expiresAt: Number(msg.expiresAt)
        }), { headers: { 'Content-Type': 'application/json' } }))
      ).catch(() => {})
    );
  } else if (msg.type === 'CLEAR_VIP_TOKEN') {
    event.waitUntil(
      caches.open(VIP_VAULT_CACHE).then((cache) => cache.delete(VIP_VAULT_KEY)).catch(() => {})
    );
  }
});

async function serveManifestWithVip(req) {
  let manifest = {
    name: 'TOLA Dubber PRO',
    short_name: 'TOLA Dubber',
    description: 'AI video dubbing to Khmer right in your browser.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#050817',
    theme_color: '#050817',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
    ]
  };
  try {
    const netResp = await fetch(req);
    if (netResp && netResp.ok) {
      const parsed = await netResp.json();
      if (parsed && typeof parsed === 'object') manifest = parsed;
    }
  } catch (_) {}

  try {
    const vault = await caches.open(VIP_VAULT_CACHE);
    const vResp = await vault.match(VIP_VAULT_KEY);
    if (vResp) {
      const vData = await vResp.json();
      if (vData && vData.vipToken && Number(vData.expiresAt) > Date.now()) {
        manifest.start_url = '/?vip_sync=' + encodeURIComponent(vData.vipToken);
      }
    }
  } catch (_) {}

  return new Response(JSON.stringify(manifest), {
    status: 200,
    headers: {
      'Content-Type': 'application/manifest+json; charset=utf-8',
      'Cache-Control': 'no-cache, no-store, must-revalidate'
    }
  });
}

// Network-first for same-origin static navigation/assets; never intercept APIs, POSTs, or external video/CDN traffic
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (!req || req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }

  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  if (url.pathname === '/manifest.webmanifest') {
    event.respondWith(serveManifestWithVip(req));
    return;
  }

  event.respondWith(
    fetch(req)
      .then((resp) => {
        if (resp && resp.ok && resp.type === 'basic') {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return resp;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('/index.html')))
  );
});
