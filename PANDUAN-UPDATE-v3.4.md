# Panduan Update: Backend v3.4.0 + Frontend v3.5.0

Absen SMP Negeri 2 Ulubongka · Desember 2026

## Urutan yang aman

**Pulihkan login dulu, baru update kode.** Fungsi `pulihkanSaltLama` di Code.gs lama masih berisi sandi yang Anda isi. Jalankan dulu dari Code.gs yang terpasang sekarang. Di v3.4.0 isian sandinya sengaja dikosongkan.

### 1. Pulihkan login (Code.gs lama)
1. Di editor Apps Script, pilih fungsi `pulihkanSaltLama` lalu klik **Run**.
2. Hasil **✅ SALT lama dipulihkan**: semua akun bisa login dengan sandi lamanya. Lanjut ke langkah 2.
3. Hasil **❌ tidak cocok**: SALT lama sudah hilang. Setel ulang sandinya:
   - `resetPasswordAkun`: isi `PASSWORD_BARU` (sandi baru untuk admin), lalu Run.
   - `resetSandiMassal`: isi `SANDI_SEMENTARA`, lalu Run. Semua akun guru memakai sandi sementara ini, lalu admin bisa menggantinya per akun lewat Kelola Akun.
   - Setelah selesai, kosongkan lagi semua isian sandi di kode.

### 2. Pasang backend v3.4.0
1. Buka `Code.gs` di editor Apps Script, hapus semua isinya, lalu tempel isi **Code.gs v3.4.0**. Simpan.
2. Pilih fungsi `cekKeamanan`, klik **Run**, lalu baca log-nya (fungsi ini hanya membaca, tidak mengubah apa pun).
3. **Deploy → Manage deployments → ikon pensil → Version: New version → Deploy.** URL /exec tetap sama, jadi `js/config.js` tidak perlu diubah.
4. Semua pengguna akan diminta **login ulang satu kali**. Ini normal karena token sesi sekarang ditandatangani kunci baru (`SESSION_SECRET`, dibuat otomatis di Script Properties).

> **JANGAN** menjalankan `setupAppEnvironment` pada aplikasi yang sudah berjalan. Mulai v3.4.0 fungsi ini sudah aman (memakai SSID yang ada dan tidak mengganti SALT), tetapi tetap tidak dibutuhkan.

### 3. Pasang frontend v3.5.0 (Vercel dari GitHub)
ZIP `absen-smpn2-ulubongka-v3.5.0.zip` berisi folder repo lengkap (termasuk `.git`). Perubahan v3.5.0 **sudah di-commit**.

- **Cara termudah:** salin `index.html`, `sw.js`, dan folder `js/` dari ZIP, lalu timpa file yang sama di folder repo Anda. Kemudian jalankan di folder itu (folder yang berisi `index.html`):
  ```
  git add .
  git commit -m "v3.5.0 perbaikan bug"
  git push
  ```
- Vercel otomatis men-deploy ulang setelah push. Di HP yang sudah memasang aplikasi, tutup lalu buka lagi aplikasinya (atau tekan Ctrl+Shift+R di laptop) supaya versi baru dimuat. Lencana di atas akan menunjukkan **App v3.5.0 • Server v3.4.0**.

## Yang diperbaiki

| # | Masalah | Perbaikan |
|---|---|---|
| 1 | **R-01: semua akun gagal login.** Saat spreadsheet gagal dibuka sesaat, server diam-diam pindah ke file lain atau membuat database baru (memanggil `setupAppEnvironment`), yang bisa memasang SALT acak. `setupAppEnvironment` juga mencari database berdasarkan nama saja. | Server tidak pernah lagi membuat atau berpindah database dari permintaan web. Setup memakai SSID yang sudah ada dan tidak pernah membuat SALT acak bila SSID pernah ada. |
| 2 | Login menampilkan "sandi salah" padahal database yang gagal dibuka (dan menambah hitungan gagal). | Pesan error yang sebenarnya ditampilkan. Ada keterangan sisa percobaan. |
| 3 | **Keamanan:** token sesi ditandatangani dengan SALT. Bila SALT bernilai bawaan `SALT2026`, token admin bisa dipalsukan. | HMAC dengan `SESSION_SECRET` terpisah. Fungsi `rotasiSecretSesi` tersedia untuk keadaan darurat. |
| 4 | Akun yang dinonaktifkan/dihapus masih bisa dipakai hingga 8 jam. Perubahan peran tidak langsung berlaku. | Setiap permintaan memeriksa akun masih aktif. Peran dibaca dari sheet Guru. |
| 5 | Logout tidak memblokir token (kunci cache melebihi 250 karakter, gagal diam-diam). | Kunci blokir memakai hash token. |
| 6 | Hash sandi yang terlihat di sheet bisa dipakai sebagai sandi. | Teks biasa hanya diterima bila nilai di sheet bukan hash. |
| 7 | **Sandi admin tertulis di kode** (`pulihkanSaltLama`). | Dihapus. **Ganti sandi admin** setelah login. |
| 8 | Catat pelanggaran & Alpa otomatis menulis tanpa kunci (baris bisa saling menimpa dengan scan / Terlambat otomatis). | Ditulis di dalam kunci. |
| 9 | Kelola Akun menulis ke nomor kolom tetap (hash sandi bisa masuk ke kolom yang salah bila kolom bergeser). Sandi < 6 karakter baru ditolak setelah data lain terlanjur tertulis. | Kolom dicari dari header. Validasi dilakukan sebelum menulis. |
| 10 | Tombol aktif/nonaktif akun tanpa status. Status siswa jatuh ke kolom 9 (`pin_hash`) bila header hilang. | Diperbaiki. |
| 11 | Jam di Pengaturan yang diketik langsung di sheet (jadi format waktu, atau "7:15") membuat perbandingan jam scan salah. Scan pulang menulis ke kolom 5 tetap. | Jam dinormalkan ke HH:mm. Kolom jam_pulang dicari dari header. |
| 12 | **R-04:** status email "Ya" padahal baru masuk antrean. | Status "Antre", lalu "Ya"/"Gagal" setelah benar-benar terkirim. |
| 13 | **R-07:** catatan Terlambat otomatis mendesak pelanggaran manual. | Tab **Dicatat Guru / Terlambat Otomatis / Semua** di halaman Pelanggaran. |
| 14 | Foto siswa > 50.000 karakter gagal dengan pesan teknis. | Pesan jelas sebelum menyimpan. |
| 15 | Frontend: setelah keluar lalu masuk lagi, setiap klik menu memanggil halaman dua kali. | Diperbaiki. |
| 16 | Header Code.gs masih menulis v2.9. | Disamakan dengan v3.4.0. |

## Opsi (belum aktif): hash sandi yang lebih kuat
`const HASH_SANDI_V2 = false;` di bagian atas Code.gs. Bila diubah ke `true`, sandi disimpan sebagai hash iteratif dengan salt unik per akun dan dimigrasi otomatis saat pemiliknya login. Kelemahannya: setelah aktif, **kembali ke Code.gs versi lama membuat akun yang sudah termigrasi tidak bisa login**. Aktifkan hanya setelah v3.4.0 terbukti stabil.

## Script Properties (Setelan Proyek → Script Properties)
| Kunci | Isi | Catatan |
|---|---|---|
| `SSID` | ID spreadsheet database | Jangan diubah kecuali memindahkan database |
| `SALT` | Kunci hash sandi | **Jangan diubah/dihapus.** Catat nilainya di tempat aman |
| `SESSION_SECRET` | Kunci token sesi | Dibuat otomatis. Boleh dirotasi (`rotasiSecretSesi`) |
| `WA_API_TOKEN` | Token Fonnte | Diisi lewat menu Pengaturan |

Batasi editor proyek Apps Script hanya untuk orang tepercaya, karena siapa pun yang bisa mengedit proyek bisa melihat nilai-nilai di atas.
