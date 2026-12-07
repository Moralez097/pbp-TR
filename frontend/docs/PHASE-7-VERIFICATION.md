# Phase 7 — Verifikasi integrasi final

Chrome, PHP 8.5, Laravel, MariaDB 10.4.32 dari XAMPP, database uji terpisah. Seluruh 19 migration dan seeder berhasil. Oracle MySQL tidak tersedia sebagai server uji. Konfigurasi proyek masih menggunakan driver MySQL.

| Pemeriksaan | Expected | Actual |
|---|---|---|
| Build dan lint | Selesai dari lockfile tanpa error | Build sukses, lint tanpa peringatan, lockfile tetap. |
| Unit | 4 lulus | 4/4. |
| Mock | 12 lulus | 12/12, tanpa Laravel. |
| HTTP simulasi | 8 lulus | 8/8, respons disediakan oleh Playwright. |
| Suite integrasi aktual | Fitur wajib dan portal dosen serta mahasiswa berfungsi | 11/11 Playwright dengan Laravel dan MariaDB. Suite mencakup satu skenario akademik lengkap dan skenario tambahan. |
| Koneksi dan rute | Laravel mendaftar API dan memenuhi kebutuhan platform | Health 200, 82 rute, Composer check-platform-reqs lulus, 5/5 file patch lulus php -l. |
| Login/logout tiga role | 200 untuk alur valid, token bekas logout 401 | Sesuai. Kredensial salah 422. |
| Data master dan User | Operasi sesuai kontrak, relasi tidak bisa dihapus sembarangan, reset/status berfungsi | Dibuktikan lewat kernel Laravel Batch 1 dan regresi browser final. Hapus kelas/MK berelasi → 422. Status akun menonaktifkan sesi yang masih berjalan, reset dan reaktivasi berhasil. |
| KST | Tambah hapus sesuai aturan, pesan gagal dapat dipahami | Duplikat, bentrok, kuota, SKS, dan semester tidak aktif → 422 dan pesan backend sesuai. Duplikat juga terlihat pada UI. |
| Tugas dan nilai | Konsisten antarrole | Jawaban dari Mahasiswa dibaca Admin. Dosen menyimpan nilai dan Mahasiswa melihat nilai yang sama. Nilai tidak dikenal → 422. |
| RPS, presensi, PDF | File valid dan status terlihat pada portal yang tepat | Unggah/ganti RPS berhasil, tipe palsu dan lewat batas ditolak, akses peserta lihat RPS dan presensi, kedua PDF berawal dengan header PDF. |
| Akses milik orang lain | Endpoint backend memblokir lintas role/pemilik | 403 untuk role berbeda. 404 untuk kelas dosen lain dan detail akademik mahasiswa lain. |
| Desktop/mobile | Tidak ada overflow halaman dan drawer dapat dibuka/tutup | Asersi 1440 dan 390 px lulus pada capture nyata, 8 PNG dari workflow. Layout mock juga lulus pada 360, 390, 768, dan 1440 px. |

Alur final membuat Fakultas, Prodi, Mahasiswa, Dosen, MK, Semester dan Kelas dari React. Admin mencatat KST dan tugas, Mahasiswa mengisi tugas, Admin melihat pengumpulan, Dosen memasang RPS, presensi, dan nilai, Mahasiswa membuka data yang tersimpan dan mengunduh KST. Semua memakai backend dan database yang sama. Tes memulihkan semester aktif awal pada database uji. Validasi aturan tambahan memanggil HTTP Laravel aktual lewat Playwright tanpa mengintersepsi respons.

Pemeriksaan awal final menemukan dua locator yang ambigu karena label periode dan nama kelas uji mirip. Setelah data dan selector dibuat spesifik, suite penuh lulus pada database uji baru. Uji simulasi diulang tersendiri karena Vite mendeteksi proses build paralel.

## Pemeriksaan keamanan terfokus

- Bearer Sanctum dikirim ke base URL Laravel. Token dalam memori React, logout mencabut token aktif. Password memakai hashed cast Eloquent. Penggantian password sendiri memakai endpoint existing dan tidak mencabut perangkat lain. Status/reset Admin mencabut token akun sesuai controller.
- Role dicek pada middleware. Kepemilikan peserta, nilai, kelas, presensi dan PDF yang diuji diperiksa oleh Laravel. Form dan dialog mengunci mutasi ketika berlangsung. Pesan 422 ditampilkan tanpa memakai HTML dari API. Frontend memakai pesan generik untuk 500.
- RPS memakai validasi MIME dan ukuran serta nama penyimpanan dari Laravel. Penggantian menyimpan file baru sebelum menghapus file lama. RPS memang disajikan lewat storage publik. Bukti PKM lama memakai penyimpanan publik dengan URL acak, sehingga data uji harus sintetis. Sebelum pemakaian dengan bukti pribadi, perlu penyimpanan privat dan akses unduhan per role. Ini di luar demo wajib.
- npm audit --omit=dev melaporkan 0 advisori, composer audit --locked --no-dev melaporkan tidak ada advisori atau paket abandoned. Ini pemeriksaan dependensi produksi saat pengujian, bukan audit keamanan menyeluruh.
- Tidak ada deployment. Untuk pemakaian selain demo lokal, tinjau pembatasan percobaan login dan umur token, gunakan HTTPS dan nonaktifkan debug.

## Bukti browser Laravel

```text
[WebServer] (node:14868) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 11 tests using 1 worker

(node:16308) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ok  1 tests\laravel-admin-academic.spec.js:4:1 › Admin manages KST, tasks and grades through Laravel (5.8s)
  ok  2 tests\laravel-auth.spec.js:11:3 › Laravel login, profile, redirect, logout and revocation for admin (948ms)
  ok  3 tests\laravel-auth.spec.js:11:3 › Laravel login, profile, redirect, logout and revocation for mahasiswa (788ms)
  ok  4 tests\laravel-auth.spec.js:11:3 › Laravel login, profile, redirect, logout and revocation for dosen (846ms)
  ok  5 tests\laravel-auth.spec.js:47:1 › Laravel 422 is displayed in the login form (688ms)
  ok  6 tests\laravel-class.spec.js:3:1 › Admin creates, filters, updates and deletes a class in Laravel (1.9s)
  ok  7 tests\laravel-final.spec.js:30:1 › Complete academic workflow in React across Admin, Dosen, and Mahasiswa (19.2s)
  ok  8 tests\laravel-lecturer.spec.js:17:1 › Dosen manages assigned classes and other roles see persisted RPS, attendance and grades (11.1s)
  ok  9 tests\laravel-rules.spec.js:4:1 › Laravel enforces registration, account and relational constraints (4.1s)
  ok 10 tests\laravel-student.spec.js:19:1 › Student registers, views studies, opens RPS and downloads official PDFs (6.1s)
  ok 11 tests\laravel-student.spec.js:99:1 › Student submits coursework and PKM evidence, and changes their password (4.5s)

  11 passed (60.0s)
```

