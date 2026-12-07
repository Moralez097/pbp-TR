# Hasil verifikasi Phase 1

Tanggal: 4 Desember 2026. Scope: foundation frontend; bukan pengujian integrasi akademik.

## Hasil aktual

| Pemeriksaan | Hasil | Bukti/cakupan |
|---|---|---|
| Dependency installation | Lulus | React/Vite existing; React Router 7.18.7 dan Playwright 1.65.2 ditambah |
| Lint | Lulus tanpa warning lint | Oxlint, `npm run lint` exit 0 |
| Unit | 4 lulus | Parsing true/false/default/env invalid dan tanggal Asia/Jakarta melewati batas hari UTC |
| Production build | Lulus | Vite 8.4.0; 45 modules; JS 333.33 kB (gzip 104.50), CSS 14.73 kB (gzip 3.88) |
| E2E | 8 lulus, 0 gagal, 0 skipped | Chromium 156.0.8078.79, Playwright, production preview port 4173 |
| Direct route/reload/history | Lulus | Seluruh 22 route modul fixed, 2 route berparameter, Home 3 portal, login placeholder, 404 |
| Console/runtime | Lulus pada alur route yang diuji | Tidak ada pageerror/console error; tidak ada request `/api/` |
| Responsive | Lulus pada alur yang diuji | 360×844, 390×844, 768×1000, 1440×1000; tidak ada overflow body |
| State/form/dialog | Lulus | Loading/empty/error/success, search kosong/hasil, input wajib, cancel/Escape/confirm, fokus kembali |
| Keyboard/drawer | Lulus | Skip link, label, menu mobile tutup setelah navigasi, Escape dan resize desktop |
| Backend/source di luar root | Tidak berubah | SHA-256 212 file original di luar `Backend/frontend/` sesuai manifest Phase 0 |
| Clean handover install/build | Lulus | npm ci offline, lint dan build dari direktori source bersih; lihat log clean-* |

`npm test` menggunakan Node test runner. Output wrapper environment dapat merangkum satu file test; eksekusi langsung `node tests/config.test.js` juga dilakukan dan melaporkan empat kasus lulus. Delapan tes E2E adalah kelompok skenario dengan banyak assertion, bukan delapan halaman saja.

## Screenshot aktual

Capture dari production build yang dilayani Vite preview dan dibuka Chromium headless. Tidak ada screenshot dari mockup/gambar generatif. `fullPage` menyimpan seluruh panjang konten dari viewport dengan lebar yang tercantum.

- `screenshots/admin-1440-viewport.png`: viewport 1440×1000.
- `screenshots/admin-1440.png`: full page dari viewport desktop tersebut.
- `screenshots/admin-390-viewport.png`: viewport 390×844.
- `screenshots/admin-390.png`: full page dari viewport mobile tersebut.
- `screenshots/navigasi-390.png`: drawer mobile terbuka.
- `screenshots/komponen-1440.png` dan `komponen-390.png`: halaman panduan komponen full page.

Screenshot diperiksa visual untuk hierarki, keterbacaan, alignment dan overflow. Tes mobile adalah emulasi viewport Chromium, bukan perangkat smartphone fisik. Tidak mengklaim sudah diuji di Safari iOS, Firefox, Edge, pembaca layar, atau zoom browser 200%; verifikasi lintas browser penuh masih tahap berikutnya.

## Kendala yang ditemukan dan diselesaikan

1. Cache npm default tidak dapat ditulis pada sandbox; gunakan cache `/tmp/siakad-npm-cache`. Dependency terpasang tanpa mengubah versi React/Vite.
2. Lint mendeteksi `new Date()` langsung saat render. Dipindahkan ke hook state dengan interval/cleanup agar render menggunakan state yang konsisten.
3. Simbol tautan login tidak tampil baik pada font Chromium dan spasi judul hilang saat line break mobile disembunyikan. Simbol dihapus dan spasi diperbaiki.
4. Pengulangan test server menemukan lock proses preview yang sudah defunct. Status PID diverifikasi sebelum lock stale dibersihkan; `gracefulShutdown` ditambahkan pada konfigurasi Playwright.
5. Test console yang diperketat mendeteksi `/favicon.ico` 404 setelah aset starter dibersihkan. Favicon aplikasi SVG ditambahkan dengan link eksplisit; seluruh tes kemudian lulus. Pemeriksaan tidak dilemahkan untuk menutupi error.
6. Warning terminal `NO_COLOR/FORCE_COLOR` berasal dari runner, bukan console aplikasi. Tidak memengaruhi hasil tes.

## Batas verifikasi

Belum ada auth/token, guard role, mock API, endpoint CRUD, upload/download, nilai, atau persistensi database. Karena itu tidak ada klaim tes keamanan, kontrak API real, transaksi, atau proses akademik lulus. Pemilih portal hanya pratinjau, route masih publik. State error pada halaman panduan adalah simulasi lokal, bukan kegagalan backend sungguhan.

Phase 2 tidak dimulai. Pengguna meninjau tampilan dan paket Phase 1 terlebih dahulu.
