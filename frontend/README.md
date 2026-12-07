# SIAKAD PBP 2026 — Source final

Aplikasi React dan Laravel untuk demonstrasi Admin, Mahasiswa, dan Dosen. Database utama MySQL. Integrasi lokal diverifikasi pada MariaDB 10.4.32.

## Menjalankan di Windows

1. Ekstrak ZIP backend dan frontend ke folder terpisah. Jalankan perintah Laravel dari folder yang memiliki artisan, dan perintah React dari folder yang memiliki package-lock.json.
2. Siapkan PHP 8.5 seperti lingkungan yang diuji, Composer 2, Node ^20.19.0 atau >=22.12.0, dan MySQL atau MariaDB. Aktifkan pdo_mysql, fileinfo, DOM, mbstring, serta ekstensi yang dilaporkan Composer. Jika versi PHP XAMPP terlalu lama, jalankan XAMPP untuk database saja dan gunakan PHP yang cocok dari PATH.
3. Buat database baru dari phpMyAdmin atau klien MySQL. Gunakan utf8mb4, InnoDB, dan akun database lokal dengan hak ke schema tersebut. Jangan arahkan seeder ke database yang berisi data penting.
4. Dari root backend jalankan perintah berikut. Setelah Copy-Item, buka .env dan isi DB_CONNECTION=mysql, DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME, dan DB_PASSWORD. Atur APP_URL=http://localhost:8000 dan APP_DEBUG=false untuk demonstrasi.

~~~powershell
composer install
composer check-platform-reqs
Copy-Item .env.example .env
php artisan key:generate
php artisan config:clear
php artisan migrate --seed
php artisan storage:link
php -d upload_max_filesize=6M -d post_max_size=8M artisan serve --host=127.0.0.1 --port=8000
~~~

5. Dari root frontend siapkan konfigurasi publik. Jika port backend berbeda, gunakan URL aktual dan restart Vite.

~~~powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
~~~

Isi .env.local dengan VITE_API_BASE_URL=http://localhost:8000/api/v1 dan VITE_USE_MOCK=false. Buka alamat Vite. Jalankan npm run lint, npm test, dan npm run build dari root frontend untuk pemeriksaan dan build produksi. Untuk browser integrasi gunakan database yang dibuat khusus bagi tes, karena suite membuat dan memutasi data. Petunjuk singkatnya ada di bawah.

## Akun demo pada database seeder

| Role | Username |
|---|---|
| Admin | admin |
| Mahasiswa | 672024001 |
| Dosen | dosen1 atau dosen2 |

Password seeder adalah password untuk database demo saja. Dengan database sendiri buat kredensial lokal dan jangan masukkan password atau token nyata ke arsip atau screenshot.

## Troubleshooting

- Coba GET /api/v1/check pada origin Laravel. Periksa base URL, CORS dan port apabila browser gagal menghubungi server.
- RPS membutuhkan public/storage yang menunjuk storage/app/public dan APP_URL yang cocok dengan origin API. Buat direktori target dulu jika belum ada. Pada Windows cek hasil storage:link sebelum membuka RPS. PDF KST dan tagihan dilayani oleh Laravel setelah autentikasi.
- Ukuran unggahan juga bergantung pada PHP dan server. Atur upload_max_filesize minimal 5 MiB serta post_max_size lebih besar dari ukuran file dan multipart overhead. Gunakan file sintetis untuk PKM.
- Jika cache Laravel tidak bisa dibangun, cek izin tulis bootstrap/cache dan storage. Setelah perubahan .env, jalankan php artisan config:clear dan mulai ulang server.
- Gunakan .env.example sebagai contoh. VITE_* dibaca browser dan tidak untuk rahasia. Target Laravel local demo, bukan deployment.
- Rute web root Laravel adalah halaman default. Aplikasi SIAKAD dibuka melalui Vite atau hasil build React.

## Mengulang Playwright

Dengan backend dan database demo terpisah sudah berjalan, dari root frontend:

~~~powershell
npx playwright install chromium
$env:VITE_USE_MOCK='false'
$env:VITE_API_BASE_URL='http://localhost:8000/api/v1'
npm run build -- --outDir dist-laravel-test
$env:SIAKAD_TEST_REAL='actual'
$env:SIAKAD_SEED_PASSWORD='password'
npm run test:e2e
Remove-Item Env:SIAKAD_SEED_PASSWORD, Env:SIAKAD_TEST_REAL
~~~

Gunakan PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH bila ingin memakai Chrome lokal. Suite mock memakai build default dengan VITE_USE_MOCK=true dan tanpa SIAKAD_TEST_REAL. Suite HTTP simulasi memakai VITE_USE_MOCK=false, build ke dist-real-test, base URL localhost:8000/api/v1, dan SIAKAD_TEST_REAL=true. Jalankan build bertahap supaya Vite tidak mendeteksi lock proses lain.

## Dokumen

- [SRS usulan revisi](docs/SRS-FINAL.md)
- [Database dan ERD](docs/DATABASE-ERD.md)
- [Kontrak API](BACKEND-API-CONTRACT.md)
- [Panduan demo, responsi, dan checklist](docs/HANDOVER-FINAL.md)
- [Verifikasi integrasi](docs/PHASE-7-VERIFICATION.md)

