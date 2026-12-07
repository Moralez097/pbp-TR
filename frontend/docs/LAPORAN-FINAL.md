# Laporan Final SIAKAD PBP 2026

## Hasil Batch 2

**Phase 6–8 selesai untuk independent review.** Seluruh fitur wajib yang disebutkan pengguna dapat didemonstrasikan pada Laravel dan MariaDB lokal. Portal Mahasiswa dan Dosen juga telah diuji. Oracle MySQL belum diuji dan format pengumpulan masih perlu dicocokkan dengan PDF resmi dosen.

| Cakupan | Expected | Actual |
|---|---|---|
| Data master | Delapan modul Admin dan Update User sesuai keputusan bagian 3.A | CRUD sesuai kontrak. Status dan reset password menjadi Update User. Username dan role tidak diubah melalui endpoint baru. |
| Akademik Admin | KST, tugas, pengumpulan dan nilai melalui API | Lulus pengujian browser dan alur lintas role. |
| Portal Dosen | Kelas, peserta, RPS, presensi, nilai, password | Lulus termasuk pembaruan presensi, penggantian RPS, otorisasi kepemilikan dan hasil terlihat pada portal lain. |
| Portal Mahasiswa | KST, registrasi, tugas, hasil studi, nilai, presensi, RPS, tagihan, PKM dan PDF | Lulus pada skenario integrasi. Dua PDF diuji sebagai file dan data peserta lain ditolak. |
| Backend dan dependensi | PHP kompatibel, arsip bersih | Lima file patch lulus syntax check, 82 rute, Composer platform check lulus. npm audit produksi dan Composer audit produksi tanpa advisori yang dilaporkan. |
| Frontend | Build produksi, lint, dan unit | Lulus. Lint tanpa warning, unit 4/4, frontend lockfile tetap. |
| Browser dan database | Alur utama dan kasus gagal teruji | 11/11 Chrome + Laravel aktual + MariaDB 10.4.32, 12/12 mock, 8/8 HTTP simulasi. 19 migration dan seeder lulus di database uji baru. Delapan screenshot aktual desktop/mobile. |
| Oracle MySQL | Uji bila tersedia | Tidak tersedia. Konfigurasi utama MySQL dipertahankan. |

## Perubahan backend kumulatif

| File relatif root Laravel | Perubahan |
|---|---|
| bootstrap/app.php | Namespace middleware role mengikuti nama sebenarnya. |
| app/Http/Controllers/Api/KartuStudiController.php | Impor RegistrasiService dan Pdf dibetulkan. |
| app/Http/Controllers/Api/AdminKelasKuliahController.php | store() menyimpan kelas setelah validasi sebelum respons 201. |
| app/Http/Controllers/Api/TagihanController.php | Casing impor Pdf dibetulkan. |
| app/Http/Controllers/Api/DosenKelasController.php | Penggantian RPS menyimpan file baru dan memperbarui kelas sebelum menghapus file lama. File baru dibersihkan jika penyimpanan referensi gagal. |

Frontend menambah portal Dosen, form password bersama bagi tiga role, dan pengujian Playwright fase 6 dan 7. URL file publik memakai pemeriksaan origin yang sama dengan API. Tidak ada framework, dependency, atau migration baru. Dua warning lint Batch 1 diselesaikan dengan memindahkan komponen password dari file router dan menjadwalkan load awal MasterPage dengan cleanup.

## Paket dan keterbatasan

- **Frontend Final** memuat React, Vite, lockfile, test, dan dokumentasi. **Backend Final** memuat root Laravel yang digunakan dalam tes, termasuk controller, model, service, migration, seeder, Blade PDF, config contoh, dan Composer lock. Jika memakai Backend Final, patch tidak perlu diterapkan lagi. **Backend Final Patch** untuk membawa koreksi kumulatif ke backend yang sudah ada.
- Paket handover memuat draft SRS siap diperiksa, ERD, API dan contoh Postman, README setup, panduan demo/responsi, checklist, bukti, dan screenshot. Gunakan file laporan ini untuk ringkasan. Arsip Phase 6 dan Phase 7 adalah checkpoint historis.
- Tugas Dosen dan baca histori presensi pada portal Dosen belum memiliki endpoint. Input presensi hanya mengirim status yang dipilih. Pengelolaan tugas tetap melalui Admin.
- Dokumen yang tersedia adalah SRS PBP NEW, tutorial, kontrak backend, dan laporan Batch 1. PDF resmi, Tugas13.pdf, PRD terpisah, dan ZIP perpustakaan tidak ditemukan pada lampiran yang dapat diakses. Draft SRS memakai cakupan dosen yang dijelaskan pengguna. Pembagian kontribusi kelompok disediakan sebagai bagian yang perlu diisi.
- Integrasi dilakukan dengan data sintetis pada lingkungan lokal. Bukti PKM masih menggunakan penyimpanan publik dan perlu perlindungan akses sebelum dipakai dengan dokumen pribadi. Tidak ada deployment atau perubahan pada database proyek.

Pengerjaan dihentikan setelah Phase 8 untuk independent review.

