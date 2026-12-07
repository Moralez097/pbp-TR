# Laporan Batch 1 — Phase 3 sampai Phase 5

## Ringkasan penerimaan

| Cakupan | Status dan bukti |
|---|---|
| Phase 3 — delapan modul data master | Disetujui pengguna. Kernel Laravel memverifikasi operasi kontrak pada delapan modul. Uji browser regresi tambah, ubah, hapus Kelas Kuliah kembali lulus. |
| Phase 3 — Update User, bagian 3.A | Sesuai interpretasi resmi yang disampaikan pengguna, aktivasi/nonaktivasi dan reset password memenuhi Update User. Username dan role tidak diubah melalui UI atau endpoint baru. Akun Mahasiswa dan Dosen tetap dikelola lewat menu profil masing-masing. |
| Phase 4 — KST, tugas, dan penilaian Admin | Lulus checkpoint terpisah dan regresi final. Role Mahasiswa mendapat 403 di ketiga grup Admin. Duplikat KST, nilai tidak valid, dan hapus kelas bernilai mendapat 422. |
| Phase 5 — Portal Mahasiswa | Pendaftaran, KST, hasil studi, transkrip, jadwal, presensi, RPS, tagihan, PKM, tugas, password dan PDF diuji di Chrome melalui Laravel. Akses ke detail KST/presensi mahasiswa lain ditolak 404. |
| PHP dan route | Empat file patch lolos `php -l`. Route list menampilkan 82 rute pada checkpoint Batch 1. Patch kumulatif tidak menambah rute. |
| Build, lint, dan unit | Lockfile SHA-256 tetap. Build produksi lulus. Lint exit 0 dengan peringatan set-state-in-effect lama di MasterPage dan peringatan Fast Refresh di router. Unit 4/4. |
| Regresi | Browser Laravel/MariaDB 8/8, mock 12/12, HTTP simulasi 8/8. Mock dan simulasi tidak digunakan sebagai bukti integrasi database. |
| Database | MariaDB 10.4.32 melalui XAMPP, 19 migration dan seeder berjalan pada database terpisah. Oracle MySQL belum tersedia untuk pengujian ini. Konfigurasi MySQL proyek tidak diubah. |

## Source dan batasan

- Phase 4 menambah `src/pages/admin/AcademicPage.jsx` untuk KST, tugas dan nilai. Phase 5 menambah `src/pages/student/StudentPage.jsx` untuk alur mahasiswa.
- `src/hooks/useAcademic.js`, `src/components/common/AcademicData.jsx`, dan `src/utils/academic.js` menangani pemuatan, penyimpanan, dan tampilan data. `FormField.jsx` sekarang juga mendukung textarea. CSS, routing, dan beranda disesuaikan hanya untuk fitur tersebut.
- `src/services/sessionApi.js` menggantikan pemanggil khusus Admin. `AuthProvider.jsx` tetap menyimpan token dalam memori, menerapkan pembersihan sesi untuk 401, dan mempertahankan `adminRequest` untuk halaman Admin. `http.js` membiarkan browser mengisi boundary FormData dan mengunduh PDF sebagai Blob.
- `tests/academic-fixture.js`, `laravel-admin-academic.spec.js`, dan `laravel-student.spec.js` menambah fixture dan tes browser. `playwright.config.js` mengenali suite Laravel baru.
- Patch kumulatif berisi `bootstrap/app.php` dan `KartuStudiController.php` dari hotfix 2.1, `AdminKelasKuliahController.php` dari Phase 3 Completion, serta koreksi casing impor PDF di `TagihanController.php` dari Phase 5. Migration dan aturan akademik tetap memakai implementasi asal.
- SRS, tutorial, kontrak API, laporan lama, dan ringkasan bagian 3.A dari pengguna tersedia. Dokumen ketentuan dan PRD terpisah tidak muncul pada lampiran yang dapat diakses di chat ini. Matriks mencatat hasil berdasarkan cakupan master prompt, kontrak aktual, dan keputusan pengguna, tanpa mengklaim pembacaan dokumen yang tidak tersedia.
- Tidak semua kombinasi batas kuota, SKS, dan bentrok diuji. Backend tetap menegakkan aturan tersebut. Tinjauan tampilan responsif rinci untuk form baru dan pengujian pada Oracle MySQL masih terbuka sebelum rilis final.

## Menjalankan dan responsi

1. Terapkan empat file patch pada root backend Laravel yang sesuai. Gunakan database uji baru, `php artisan migrate --seed`, dan `php artisan serve`. Siapkan `storage/app/public` dan jalankan `php artisan storage:link` untuk RPS. `APP_URL` harus memakai origin Laravel yang sama dengan URL API frontend.
2. Pada frontend, jalankan `npm ci`, salin `.env.example` ke `.env.local`, isi URL backend dan gunakan `VITE_USE_MOCK=false`, lalu jalankan `npm run dev`.
3. Untuk responsi, mulai dari router dan guard role, lanjut ke halaman modul yang memakai `useResource` untuk GET dan `useAcademicAction` untuk mutasi. Tunjukkan bagaimana adapter menggunakan Bearer Sanctum, lalu tunjukkan bahwa SKS, nilai, dan tagihan ditampilkan dari respons backend tanpa rumus tambahan.
4. Rincian endpoint dan bukti lengkap per phase ada di `docs/PHASE-3-CHECKPOINT.md`, `docs/PHASE-4-ADMIN-ACADEMIC.md`, dan `docs/PHASE-5-MAHASISWA.md` di ZIP frontend.

Pengerjaan Batch 1 berhenti setelah Phase 5. Phase 6–8 belum dimulai.

