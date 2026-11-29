# Absen SMP Negeri 2 Ulubongka — Frontend (v3.0)

Portal presensi digital berbasis QR Code. Frontend statis (HTML/CSS/JS) untuk Vercel / GitHub Pages;
backend berupa Google Apps Script (REST API JSON) dengan Google Sheets sebagai database.

## Struktur

```
index.html          halaman utama (SPA)
css/style.css       seluruh gaya
js/config.js        GAS_URL — URL /exec Apps Script (TIDAK diubah di versi ini)
js/api.js           klien fetch + cache SWR + prefetch batch
js/app.js           logika aplikasi
PANDUAN-UPDATE.md   langkah memperbarui dari v2.9 ke v3.0
```

Berkas backend (`Kode.gs`) disalin ke editor Apps Script dan **tidak** ikut di repository ini.
