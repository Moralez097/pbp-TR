# Verifikasi Phase 2.1

Tanggal 5 Desember 2026. Workspace Codex Cloud, Linux Debian. Backend dari RAR dijalankan dengan vendor bawaan pada PHP 8.4.28 di Docker. Source backend dipasang read-only. Semua 19 migration dan seeder dijalankan pada file SQLite baru yang terpisah dari database bawaan arsip. Fixture akun nonaktif hanya ditambahkan ke SQLite pengujian. PHP 8.3 yang disebut tutorial tidak memenuhi pemeriksaan platform vendor arsip. Pengujian MySQL Windows masih perlu dilakukan oleh tim.

| Jenis | Hasil |
|---|---|
| Statis | 82 deklarasi route, 223 berkas Bruno termasuk metadata folder/environment, relasi dan kontrak controller dianalisis. Alias role dan impor KST bermasalah |
| Unit/lint/build | 4 tes unit lulus, lint lulus, build mock, real simulasi dan real aktual lulus. Fixture mock tidak ada di bundle real |
| Mock | 12 tes browser lulus termasuk regresi UI dan proteksi rute Phase 2 |
| HTTP simulasi | 8 tes browser lulus termasuk 401/403/404/422/500, jaringan gagal, pemisahan demo dan real |
| Laravel aktual melalui browser | 4 tes lulus. Tiga role login dan me 200, profil/semester, redirect, guard sebelum login, logout 200 dan token bekas 401. Password salah 422 tampil pada UI |
| Laravel aktual melalui HTTP | Health 200, me tanpa token 401, login/me/logout ketiga role 200, pemakaian token bekas 401, kredensial salah dan fixture nonaktif 422 |
| Laravel otorisasi role | Dua probe gagal memenuhi kontrak. Admin ke /admin/fakultas mendapat 500 (target 200). Mahasiswa mendapat 500 (target 403). Penyebab teramati adalah resolusi alias CheckRole |
| Inventaris Laravel | `route:list` gagal karena impor RegistrasiService tanpa `use` pada KartuStudiController. Dokumentasi endpoint memakai inspeksi statis |

Verifikasi browser menggunakan frontend origin `http://127.0.0.1:4175` dan backend origin `http://127.0.0.1:18000`. Dengan demikian browser benar-benar melewati HTTP/CORS di runtime Cloud. PHP developer server berjalan pada port internal kontainer 8000, dan Cloud port 8000 host tidak dipakai. Setup Windows, MySQL, upload/PDF, transaksi akademik dan 403 aktual setelah perbaikan backend masih tertunda. ZIP perpustakaan melewati batas transfer executor 32 MiB. Referensi gaya coding yang dapat dibaca ialah bagian 0.2 tutorial dan source Phase 2.

## Menjalankan ulang tes

Setiap build memakai env mode yang eksplisit. Perintah berikut memakai sintaks PowerShell.

```powershell
npm run lint
npm test
$env:VITE_USE_MOCK = 'true'
npm run build
npx playwright install chromium
npm run test:e2e

$env:VITE_USE_MOCK = 'false'
$env:VITE_API_BASE_URL = 'http://localhost:8000/api/v1'
npm run build -- --outDir dist-real-test
$env:SIAKAD_TEST_REAL = 'true'
npm run test:e2e

# Jalankan terhadap server Laravel pengujian yang sudah aktif dan di-seed.
npm run build -- --outDir dist-laravel-test
$env:SIAKAD_TEST_REAL = 'actual'
$env:SIAKAD_SEED_PASSWORD = 'password'
npm run test:e2e
Remove-Item Env:SIAKAD_SEED_PASSWORD, Env:SIAKAD_TEST_REAL
```

Untuk Cloud, ganti URL saat build suite aktual dan pada shell test dengan port lokal yang digunakan. `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` dapat dipakai bila Chromium telah tersedia. Suite aktual mematikan trace karena request autentikasi membawa token. Log ringkas ada di `evidence-phase-2.1/`.

## Penyesuaian frontend untuk responsi

- `src/app/config.js` mengubah default ke real. `.env.example` menunjukkan localhost Windows dan `VITE_USE_MOCK=false`. Pilihan mock eksplisit tetap memuat modul demo.
- `src/services/auth.js` memilih Fetch real atau transport mock saat build. Kontrak dan adapter profil Phase 2 sudah cocok dengan respons runtime sehingga mapping UI tidak memerlukan perubahan.
- `AuthProvider.jsx` meminta profil lewat me sebelum menetapkan sesi. Route guard memakai role dari Context. Session token berada di memori. Setelah logout, Laravel mencabut token aktif dan probe ulang mengembalikan 401. Frontend 403 dan middleware backend diuji secara terpisah.
- `tests/laravel-auth.spec.js` memakai browser sungguhan tanpa intersepsi HTTP. `tests/real-auth.spec.js` tetap mensimulasikan respons HTTP untuk skenario yang belum bisa direproduksi pada backend aktual.

Checkpoint Phase 2.1. Autentikasi aktual lulus pada stack Cloud terisolasi. Integrasi akademik masih menunggu perbaikan backend dan persetujuan Phase 3.
