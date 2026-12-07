# Phase 3 — Admin dan Data Master

## Status

Source frontend Phase 2.1 dilanjutkan di salinan lokal. Backend yang dipakai ialah `pbp-TR.rar` dengan ketiga koreksi hotfix Phase 2.1, menggunakan salinan SQLite khusus uji. Fitur akademik di luar data master tetap berada di luar cakupan.

| Modul | Endpoint di bawah `/api/v1/admin` | Hasil kernel Laravel |
|---|---|---|
| Fakultas | `fakultas`, `fakultas/{id_fakultas}` | GET 200, POST 201, PUT 200, DELETE 200. Isian kosong dan hapus Fakultas yang masih punya Prodi mendapat 422. |
| Program Studi | `program-studi`, `program-studi/{id_prodi}` | CRUD lulus. Form mengambil daftar Fakultas dari API. |
| Mata Kuliah | `mata-kuliah`, `mata-kuliah/{kode_mk}` | CRUD lulus, hapus saat masih memiliki kelas mendapat 422. Form memakai pilihan Prodi. |
| Periode Kuliah | `semester`, `semester/{id_semester}`, PUT `semester/{id_semester}/aktifkan` | CRUD dan aktivasi lulus. Hapus semester aktif mendapat 422. |
| Mahasiswa | `mahasiswa`, `mahasiswa/{nim}`, PUT `mahasiswa/{nim}/status` dan `/reset-password` | CRUD, nonaktif, reset, dan aktifkan kembali lulus. Akun nonaktif ditolak saat login. |
| Dosen | `dosen`, `dosen/{nid}`, PUT `dosen/{nid}/status` dan `/reset-password` | CRUD, nonaktif, reset, dan aktifkan kembali lulus. Hapus pengampu kelas mendapat 422. |
| Kelas Kuliah | `kelas-kuliah`, `kelas-kuliah/{id_kelas}`, GET `kelas-kuliah/opsi` | Daftar dengan filter semester, pilihan relasi, ubah, dan hapus lulus dengan fixture. POST valid gagal 500. |
| User | `user`, `user/{id_user}`, PUT `user/{id_user}/status` dan `/reset-password` | Daftar, buat akun Admin, status, reset, hapus Admin uji lulus. Backend tidak menyediakan perubahan username atau role. Hapus akun yang terhubung melalui menu profil. |

GET memuat `{ data }`, POST sukses memberi 201 dan perubahan atau hapus umumnya memberi 200. PUT dan DELETE memakai primary key pada tabel. Semua request memakai Bearer Sanctum. Validasi dan pembatasan bisnis yang diterima dari Laravel muncul sebagai pesan form atau operasi.

## Blocker dan keterbatasan

- `app/Http/Controllers/Api/AdminKelasKuliahController.php:56` mengembalikan `$kelas` yang belum didefinisikan. Metode `store()` memvalidasi input tetapi belum menyimpan model. Perbaikan yang diusulkan adalah menyimpan `KelasKuliah::create($validated)` ke `$kelas` setelah validasi, verifikasi POST 201 dan kemunculan data pada GET, lalu aktifkan aksi Tambah Kelas di frontend. Backend belum diubah dalam Phase 3.
- `npm test` lulus 4 tes. Pemeriksaan sintaks Node untuk dua file JavaScript baru lulus. `npm ci` gagal karena DNS registry npm. Lint, build, dan Playwright tidak berjalan karena executable proyek belum tersedia. MySQL, browser, tampilan tabel/form, alur kedaluwarsa sesi pada UI, mock browser, dan simulated HTTP browser belum diverifikasi pada Phase 3. Angka tabel adalah respons kernel Laravel aktual, bukan hasil browser.
- Kontrak backend, tutorial, dan SRS tersedia. PRD terpisah, dokumen ketentuan resmi asli, dan ZIP proyek perpustakaan tidak ditemukan di salinan kerja. Daftar delapan modul mengikuti permintaan Phase 3. Tutorial dipakai sebagai rujukan gaya yang tersedia. SRS lama masih menyebut pengelolaan master via Seeder/Artisan, sementara routes Laravel dan scope Phase 3 menyediakan operasi melalui API. Ketentuan resmi asli masih diperlukan untuk memverifikasi apakah aksi status dan reset memenuhi definisi ubah User.

## Menjalankan dan menjelaskan kode

Di root Laravel yang sudah di-hotfix, gunakan langkah README Phase 2.1 untuk menyiapkan database pengujian, jalankan migration dan seeder hanya pada database baru, lalu jalankan `php artisan serve`. Dari root frontend jalankan `npm ci`, salin `.env.example` menjadi `.env.local`, pastikan `VITE_USE_MOCK=false` dengan URL API aktual, dan jalankan `npm run dev`. Login sebagai Admin. Mode demo Phase 2.1 tetap tersedia dengan modul master placeholder dan tidak melakukan CRUD.

1. `src/app/router.jsx` mengarahkan delapan halaman Admin ke `MasterPage` dalam mode Laravel dan memakai guard role lama.
2. `src/auth/AuthProvider.jsx` menyediakan `adminRequest` dengan token yang tetap di memori. 401 pada token sesi yang masih aktif menghapus sesi dan guard mengarahkan ke login.
3. `src/services/admin.js` memakai HTTP client Fetch lama dan menambahkan awalan `/admin/`.
4. `src/pages/admin/modules.js` berisi endpoint, primary key, dan daftar field per modul. `MasterPage.jsx` memakai tabel, form, dan dialog lama, lalu memuat ulang daftar setelah perubahan.
5. `docs/PHASE-3-ADMIN.md` mencatat status ini. Arsip asli Phase 2.1 tetap menjadi checkpoint awal.

## Bukti pilot Fakultas

```text
POST /auth/login (Admin, Mahasiswa) → 200
GET /admin/fakultas (tanpa token) → 401
GET /admin/fakultas (Mahasiswa) → 403
GET /admin/fakultas (Admin) → 200
POST /admin/fakultas (kosong) → 422
POST /admin/fakultas → 201
PUT /admin/fakultas/2 → 200
GET /admin/fakultas → 200, nama baru terverifikasi
DELETE /admin/fakultas/2 → 200, baris tidak ditemukan saat muat ulang
DELETE /admin/fakultas/1 (masih punya prodi) → 422
POST /auth/logout → 200; token bekas → 401
```

## Log verifikasi modul lanjutan

```text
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
POST /admin/kelas-kuliah 500 expected 500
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

Phase 4 belum dimulai.

