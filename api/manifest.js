module.exports = async function handler(req, res) {
  const rawSync = req.query && typeof req.query.vip_sync === 'string' ? req.query.vip_sync.trim() : '';
  const startUrl = rawSync && rawSync.length < 2048
    ? '/?vip_sync=' + encodeURIComponent(rawSync)
    : '/';

  res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  return res.status(200).json({
    name: 'TOLA Dubber PRO',
    short_name: 'TOLA Dubber',
    description: 'AI video dubbing to Khmer right in your browser.',
    start_url: startUrl,
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#050817',
    theme_color: '#050817',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any'
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any maskable'
      }
    ]
  });
};
