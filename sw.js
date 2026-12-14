// Service Worker Absen SMPN 2 Ulubongka (PWA).
const VER = '3.6.0';
const SHELL = 'absen-shell-' + VER, RUNTIME = 'absen-runtime-v1';
const PRECACHE = [
  './', './index.html', './manifest.json',
  './css/style.css?v=' + VER, './js/config.js?v=' + VER, './js/api.js?v=' + VER, './js/app.js?v=' + VER, './js/pwa.js?v=' + VER,
  './logo.png', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'
];
// Pustaka eksternal yang dibutuhkan agar aplikasi tetap jalan tanpa internet
const CDN = [
  'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css',
  'https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css',
  'https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js',
  'https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js',
  'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap'
];

async function simpanLuar(cache, url) {
  try { const r = await fetch(url, { mode: 'cors' }); if (r && r.ok) return cache.put(url, r); } catch (e) {}
  try { const r = await fetch(url, { mode: 'no-cors' }); if (r) return cache.put(url, r); } catch (e) {}
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    await Promise.all(PRECACHE.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    const rt = await caches.open(RUNTIME);
    await Promise.all(CDN.map(u => simpanLuar(rt, u)));
  })());
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== SHELL && k !== RUNTIME).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

// Halaman memberi daftar sumber daya yang dipakainya (font, logo, dll.) agar ikut disimpan untuk mode offline
self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.type === 'WARM' && Array.isArray(d.urls)) {
    e.waitUntil((async () => {
      const rt = await caches.open(RUNTIME);
      for (const u of d.urls.slice(0, 60)) {
        if (/script\.google\.com|googleusercontent\.com/.test(u) || !/^https?:/.test(u)) continue;
        if (await rt.match(u)) continue;
        await simpanLuar(rt, u);
      }
    })());
  }
  if (d.type === 'SKIP_WAITING') self.skipWaiting();
});

function denganBatas(p, ms) { return Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]); }

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // API Google Apps Script TIDAK pernah diambil dari cache
  if (/script\.google\.com|script\.googleusercontent\.com/.test(url.hostname)) return;

  // Halaman: jaringan dulu (agar versi baru cepat sampai), jatuh ke cache bila offline / jaringan lambat
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const r = await denganBatas(fetch(req), 4000);
        // Hanya halaman utama yang disimpan sebagai ./index.html (halaman lain, mis. buat-ikon.html, tidak boleh menimpanya)
        const utama = /\/(index\.html)?$/.test(url.pathname);
        if (r && r.ok && utama) { const c = await caches.open(SHELL); c.put('./index.html', r.clone()); }
        return r;
      } catch (err) {
        return (await caches.match('./index.html')) || (await caches.match('./')) || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
      }
    })());
    return;
  }

  // Berkas milik aplikasi sendiri (bernomor versi): cache dulu
  if (url.origin === self.location.origin) {
    e.respondWith((async () => {
      const hit = await caches.match(req);
      if (hit) return hit;
      try {
        const r = await fetch(req);
        if (r && r.ok) { const c = await caches.open(SHELL); c.put(req, r.clone()); }
        return r;
      } catch (err) { return new Response('', { status: 504 }); }
    })());
    return;
  }

  // Pustaka/font/gambar dari luar: pakai cache segera, segarkan di belakang layar
  e.respondWith((async () => {
    const c = await caches.open(RUNTIME), hit = await c.match(req);
    const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(() => null);
    return hit || (await net) || new Response('', { status: 504 });
  })());
});
