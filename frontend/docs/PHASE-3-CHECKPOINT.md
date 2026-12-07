# Laporan Batch 1 — Checkpoint Phase 3

## Status checkpoint

Perbaikan tambah Kelas Kuliah selesai. Fitur yang didukung kontrak Admin telah diuji di kernel Laravel. Checkpoint penerimaan Phase 3 masih terbuka karena syarat resmi fitur ubah User belum bisa diverifikasi. Phase 4 dan Phase 5 belum dimulai.

| Kriteria | Bukti | Status |
|---|---|---|
| Hotfix Phase 2.1 | Namespace role, impor RegistrasiService, dan impor/pemanggilan Pdf masih benar. Laravel mendaftarkan 82 rute API. | Lulus |
| Tambah Kelas | POST valid 201. GET memuat kelas baru, PUT 200, DELETE 200. Input kosong, jam terbalik, dan duplikasi mendapat 422. | Lulus |
| CRUD delapan modul | Kernel Laravel pada database SQLite uji terpisah. Fakultas, Prodi, Mata Kuliah, Semester, Mahasiswa, Dosen, Kelas Kuliah, dan operasi User yang tersedia. | Lulus untuk kontrak saat ini |
| Ubah User sesuai ketentuan | Laravel menyediakan status dan reset password. Tidak ada endpoint untuk mengubah username atau role. Dokumen resmi belum ditemukan. | Terbuka |
| Dependency dan build | npm ci berhasil setelah akses registry sementara diberikan untuk instalasi. SHA-256 package-lock.json sama dengan Phase 3. Build produksi mode Laravel, mock, dan konfigurasi simulasi lulus. | Lulus |
| Lint dan unit | Lint exit 0 dengan satu peringatan lama react(set-state-in-effect) pada MasterPage. Unit 4/4. | Lulus dengan catatan |
| Browser mock dan HTTP simulasi | 12/12 mock dan 8/8 simulasi. Simulasi memakai intersepsi Playwright. | Lulus |
| Browser dengan Laravel aktual | 5/5 pada Chrome, PHP 8.5, dan MariaDB 10.4.32 terisolasi. Tiga role, logout dan pencabutan token, kredensial salah 422, serta CRUD kelas dengan pilihan relasi. | Lulus pada MariaDB |
| Oracle MySQL | PDO MySQL tersedia. Server lokal yang ditemukan adalah MariaDB dari XAMPP. Database proyek tidak digunakan. | Belum diuji |

## Perubahan source

- `app/Http/Controllers/Api/AdminKelasKuliahController.php` pada `store()` sekarang menyimpan `$kelas = KelasKuliah::create($validated);` setelah validasi request, jam, dan duplikasi. Sebelumnya variabel dikembalikan tanpa pernah diisi. Field tervalidasi sesuai fillable dan migration. Status 201 dan bentuk respons dipertahankan.
- `src/pages/admin/MasterPage.jsx` mengaktifkan kembali tombol tambah kelas. Form memakai kandidat semester, mata kuliah, dan dosen dari `GET /api/v1/admin/kelas-kuliah/opsi`.
- `tests/laravel-class.spec.js` dan `playwright.config.js` menambahkan pengujian browser CRUD kelas ke suite Laravel. Pada percobaan pertama, pencocokan status terlalu luas karena UI juga menampilkan indikator muat. Setelah pencocokan dipersempit ke pesan sukses, 5/5 tes Laravel lulus.
- Patch backend juga menyertakan `bootstrap/app.php` dan `app/Http/Controllers/Api/KartuStudiController.php` dari hotfix sebelumnya. Migration, konfigurasi proyek, dan aturan bisnis tidak berubah.

## Kontrak, alur, dan cara menjalankan

- Frontend memakai Bearer Sanctum melalui `AuthProvider`, `adminRequest`, dan Fetch. Untuk kelas, `GET/POST /api/v1/admin/kelas-kuliah` dan `PUT/DELETE /api/v1/admin/kelas-kuliah/{id_kelas}`. GET dapat menggunakan `id_semester` sebagai filter. Setelah mutasi, daftar dimuat ulang untuk melihat data tersimpan.
- Kontrak tujuh modul lainnya ada di `BACKEND-API-CONTRACT.md` dan `docs/PHASE-3-ADMIN.md` pada arsip frontend. Referensi yang tersedia meliputi ZIP Phase 3, backend dan hotfix, laporan Phase 3, SRS, tutorial, dan kontrak API. `Tugas13.pdf`, `Tugas_Rancang_SIAKAD_PBP_2026.pdf`, PRD terpisah, dan ZIP perpustakaan belum ditemukan.
- Terapkan ketiga file patch menurut struktur root Laravel. Ikuti README untuk PHP, Composer, dan driver PDO MySQL. Buat database pengujian terpisah sebelum `php artisan migrate --seed`. Jalankan `php artisan serve`, lalu dari root React jalankan `npm ci`, salin `.env.example` ke `.env.local`, atur mode real dan URL API, lalu `npm run dev`. Konfigurasi final proyek tidak dialihkan ke SQLite atau MariaDB.
- Lengkapi verifikasi syarat ubah User sebelum menutup Phase 3. Jika dokumen mengharuskan perubahan username atau role, perlu memetakan dampak identitas, otorisasi, dan token sebelum menambah endpoint.

## Bukti kernel Laravel

```text
Showing [82] routes

POST /auth/login 200 expected 200
POST /auth/login 200 expected 200
POST /admin/fakultas 201 expected 201
POST /admin/program-studi 201 expected 201
PUT /admin/program-studi/3 200 expected 200
GET /admin/program-studi 200 expected 200
DELETE /admin/fakultas/2 422 expected 422
POST /admin/mata-kuliah 201 expected 201
PUT /admin/mata-kuliah/QA001 200 expected 200
GET /admin/mata-kuliah 200 expected 200
GET /admin/semester 200 expected 200
POST /admin/semester 201 expected 201
PUT /admin/semester/3 200 expected 200
PUT /admin/semester/3/aktifkan 200 expected 200
GET /admin/semester 200 expected 200
DELETE /admin/semester/3 422 expected 422
POST /admin/mahasiswa 201 expected 201
PUT /admin/mahasiswa/000QA1 200 expected 200
GET /admin/mahasiswa 200 expected 200
POST /admin/dosen 201 expected 201
PUT /admin/dosen/000QA2 200 expected 200
GET /admin/dosen 200 expected 200
GET /admin/kelas-kuliah/opsi 200 expected 200
POST /admin/kelas-kuliah 422 expected 422
POST /admin/kelas-kuliah 422 expected 422
POST /admin/kelas-kuliah 201 expected 201
GET /admin/kelas-kuliah?id_semester=3 200 expected 200
POST /admin/kelas-kuliah 422 expected 422
PUT /admin/kelas-kuliah/6 200 expected 200
GET /admin/kelas-kuliah?id_semester=3 200 expected 200
DELETE /admin/dosen/000QA2 422 expected 422
DELETE /admin/mata-kuliah/QA001 422 expected 422
POST /admin/user 201 expected 201
GET /admin/user 200 expected 200
PUT /admin/mahasiswa/000QA1/status 200 expected 200
PUT /admin/mahasiswa/000QA1/reset-password 200 expected 200
POST /auth/login 422 expected 422
PUT /admin/mahasiswa/000QA1/status 200 expected 200
POST /auth/login 200 expected 200
POST /auth/logout 200 expected 200
PUT /admin/dosen/000QA2/status 200 expected 200
PUT /admin/dosen/000QA2/reset-password 200 expected 200
POST /auth/login 422 expected 422
PUT /admin/dosen/000QA2/status 200 expected 200
POST /auth/login 200 expected 200
POST /auth/logout 200 expected 200
PUT /admin/user/7/status 200 expected 200
PUT /admin/user/7/reset-password 200 expected 200
POST /auth/login 422 expected 422
PUT /admin/user/7/status 200 expected 200
POST /auth/login 200 expected 200
POST /auth/logout 200 expected 200
DELETE /admin/kelas-kuliah/6 200 expected 200
DELETE /admin/user/7 200 expected 200
DELETE /admin/mahasiswa/000QA1 200 expected 200
DELETE /admin/dosen/000QA2 200 expected 200
DELETE /admin/mata-kuliah/QA001 200 expected 200
DELETE /admin/program-studi/3 200 expected 200
DELETE /admin/fakultas/2 200 expected 200
PUT /admin/semester/2/aktifkan 200 expected 200
DELETE /admin/semester/3 200 expected 200
GET /auth/me 200 expected 200
POST /auth/logout 200 expected 200
GET /auth/me 401 expected 401
POST /auth/logout 200 expected 200
```

## Bukti browser Laravel dan MariaDB

```text
[WebServer] (node:16100) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 5 tests using 1 worker

(node:10600) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ok 1 tests\laravel-auth.spec.js:11:3 › Laravel login, profile, redirect, logout and revocation for admin (1.3s)
  ok 2 tests\laravel-auth.spec.js:11:3 › Laravel login, profile, redirect, logout and revocation for mahasiswa (944ms)
  ok 3 tests\laravel-auth.spec.js:11:3 › Laravel login, profile, redirect, logout and revocation for dosen (891ms)
  ok 4 tests\laravel-auth.spec.js:47:1 › Laravel 422 is displayed in the login form (747ms)
  ok 5 tests\laravel-class.spec.js:3:1 › Admin creates, filters, updates and deletes a class in Laravel (2.3s)

  5 passed (10.0s)
```

## Bukti HTTP simulasi

```text
(node:11636) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ok 1 tests\real-auth.spec.js:12:1 › real transport sends JSON credentials and Bearer for me/logout (752ms)
  ok 2 tests\real-auth.spec.js:47:3 › real transport maps HTTP 401 (460ms)
  ok 3 tests\real-auth.spec.js:47:3 › real transport maps HTTP 403 (471ms)
  ok 4 tests\real-auth.spec.js:47:3 › real transport maps HTTP 404 (458ms)
  ok 5 tests\real-auth.spec.js:47:3 › real transport maps HTTP 422 (443ms)
  ok 6 tests\real-auth.spec.js:47:3 › real transport maps HTTP 500 (468ms)
  ok 7 tests\real-auth.spec.js:63:1 › real mode rejects demo identity, handles unreachable API and rejects demo token (1.0s)
  ok 8 tests\real-auth.spec.js:85:1 › me 401 blocks session; failed logout clears local session with notice (1.1s)

  8 passed (8.8s)
```

