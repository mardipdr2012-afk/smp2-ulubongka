// ============================================
// PWA: pendaftaran Service Worker, tombol "Pasang Aplikasi", dan penanda offline
// ============================================
(function () {
  var PWA = window.PWA = { prompt: null };
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;

  // 1. Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').then(function (reg) {
        // Simpan juga font/logo/pustaka yang sedang dipakai halaman ini untuk mode offline
        navigator.serviceWorker.ready.then(function (r) {
          setTimeout(function () {
            try {
              var urls = performance.getEntriesByType('resource').map(function (e) { return e.name; }).filter(function (u) { return u.indexOf(location.origin) !== 0; });
              if (r.active) r.active.postMessage({ type: 'WARM', urls: urls });
            } catch (e) {}
          }, 3000);
        });
        reg.addEventListener('updatefound', function () {
          var nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', function () {
            if (nw.state === 'installed' && navigator.serviceWorker.controller && typeof toast === 'function') toast('Versi baru aplikasi siap. Tutup lalu buka lagi untuk memakainya.', 'ok');
          });
        });
      }).catch(function (e) { console.warn('SW gagal:', e); });
    });
  }

  // 2. Tombol Pasang Aplikasi
  function tombol() { return ['btnInstall', 'btnInstallDrawer', 'btnInstallLogin'].map(function (i) { return document.getElementById(i); }).filter(Boolean); }
  function tampil(v) { tombol().forEach(function (b) { b.style.display = v ? '' : 'none'; }); }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); PWA.prompt = e; if (!standalone) tampil(true); });
  window.addEventListener('appinstalled', function () { PWA.prompt = null; tampil(false); if (typeof toast === 'function') toast('Aplikasi berhasil dipasang di layar utama.', 'ok'); });
  PWA.pasang = function () {
    if (PWA.prompt) {
      PWA.prompt.prompt();
      PWA.prompt.userChoice.then(function (c) { if (c && c.outcome === 'accepted') tampil(false); PWA.prompt = null; });
      return;
    }
    if (typeof openModal !== 'function') return;
    var langkah = isIOS
      ? '<ol class="mb-2"><li>Buka situs ini di <b>Safari</b>.</li><li>Ketuk tombol <b>Bagikan</b> <i class="bi bi-box-arrow-up"></i>.</li><li>Pilih <b>Tambah ke Layar Utama</b>, lalu <b>Tambah</b>.</li></ol>'
      : '<ol class="mb-2"><li>Buka menu browser <b>⋮</b> (kanan atas Chrome).</li><li>Pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.</li><li>Ketuk <b>Instal</b>.</li></ol><div class="mut small">Jika pilihannya tidak muncul, pastikan Anda memakai Chrome dan situs dibuka lewat alamat https.</div>';
    openModal('<div class="d-flex justify-content-between align-items-center mb-2"><h5 class="mb-0 fw-bold"><i class="bi bi-download me-2 text-primary"></i>Pasang Aplikasi</h5><button type="button" class="btn-out" style="min-height:32px;padding:2px 8px" onclick="closeModal()"><i class="bi bi-x-lg"></i></button></div>' + langkah);
  };
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-pasang]'); if (b) PWA.pasang(); });
  if (isIOS && !standalone) window.addEventListener('load', function () { tampil(true); });

  // 3. Penanda offline
  function net() {
    var bar = document.getElementById('netbar'); if (!bar) return;
    var off = navigator.onLine === false;
    bar.style.display = off ? 'flex' : 'none';
    document.body.classList.toggle('is-offline', off);
  }
  window.addEventListener('online', net); window.addEventListener('offline', net);
  window.addEventListener('load', net);
})();
