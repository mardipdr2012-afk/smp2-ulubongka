# Panduan Update v2.9 → v3.0

Perubahan utama: perbaikan nama ber-tanda-kutip (Sa'uf), foto siswa dimuat terpisah (Data Siswa 1,2 MB → 14 KB),
token WhatsApp pindah ke Script Properties, notifikasi tidak lagi menahan scan, cache terarah + prefetch.

## URUTAN (penting)
Frontend dulu, baru backend. Frontend baru tetap jalan di backend lama; kebalikannya foto tidak tampil.

## A. Frontend (Vercel / GitHub)
Folder kerja = **folder yang berisi `index.html`** (jangan naik atau masuk satu level).

1. Timpa `index.html`, `css/style.css`, `js/api.js`, `js/app.js`, `README.md` di folder repository Anda dengan isi ZIP ini.
   `js/config.js` ikut di ZIP dengan URL /exec Anda yang sama (tidak berubah), jadi aman ditimpa.
2. Verifikasi: `dir` (PowerShell) harus menampilkan `index.html` di baris atas.
3. Kirim:
```bash
git add .
git commit -m "Update v3.0: perbaiki nama ber-tanda-kutip, percepat, amankan token"
git push
```
4. Vercel otomatis deploy. Buka situs, tekan **Ctrl+Shift+R**.

## B. Backend (Apps Script)
1. Buka proyek Apps Script → tempel seluruh isi `Kode.gs` baru (ganti yang lama) → Simpan.
2. Jalankan **`pasangTrigger`** (sekali): memasang pengurasan antrean notifikasi tiap 5 menit.
3. Jalankan **`pindahkanRahasia`** (sekali): token WA dipindah dari sheet Pengaturan ke Script Properties.
4. Jalankan **`cekKeamanan`** lalu baca Execution Log. Perbaiki semua baris berawalan ❌.
5. **Deploy → Manage deployments → ikon pensil → Version: New version → Deploy.** URL /exec tetap sama.
6. Buka `URL/exec` di browser: harus tampil `"versi":"3.0.0"`.

## Yang TIDAK berubah
Struktur sheet, kolom, URL /exec, sesi login yang masih berlaku, hasil JSON lama (hanya ditambah field `ms`, `v`, `nq`).

## Bila ada masalah
- Foto belum muncul: tunggu beberapa detik (dimuat di latar belakang), atau pastikan langkah B.5 sudah dilakukan.
- WA otomatis tidak terkirim: Pengaturan → isi ulang Token WhatsApp (tersimpan aman di server, tidak ditampilkan lagi).

## Tambahan: Kartu pelajar ukuran standar (CR80)
Cetak kartu per kelas (menu Data Siswa → Cetak Kartu Per Kelas) kini berukuran 85,6 × 54 mm, 10 kartu per lembar A4.
Di dialog cetak browser: Scale 100%, kertas A4, matikan "Headers and footers". Hanya file `css/style.css` dan `js/app.js` yang berubah (frontend saja).

## v3.1.1: Cetak kartu lewat jendela bersih
Tombol "Cetak Sekarang" pada Cetak Kartu Per Kelas kini membuka jendela baru berisi kartu saja, lalu dialog cetak muncul otomatis.
Bila peramban memblokir pop-up, izinkan pop-up untuk situs ini (ikon di sisi kanan bilah alamat). Hanya `index.html`, `css/style.css`, `js/app.js` yang berubah.
