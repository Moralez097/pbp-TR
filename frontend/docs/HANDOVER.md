# Handover Phase 1

Status: menunggu review pengguna sebelum Phase 2. Jangan menganggap paket ini memenuhi seluruh tugas akhir.

## Selesai

Routing dan navigasi pratinjau, layout utama/akses, design tokens, sidebar desktop/drawer mobile, reusable components, state feedback, konfigurasi env contoh, pengujian foundation dan screenshot aktual.

## Belum dikerjakan

AuthContext, token Sanctum, protected/role routes, service HTTP, mock API, CRUD, data akademik, PDF/unggah, perhitungan KST/nilai, integrasi database, dan deployment. Tidak ada tombol pengelolaan data palsu. Modul yang belum ada menampilkan penjelasan. Pemilih portal hanya alat review Phase 1 dan harus dilepas/dibatasi saat autentikasi diimplementasikan.

## Menggabungkan dengan pekerjaan kelompok

1. Simpan backup/review diff frontend tim yang terbaru; audit awal memakai ZIP, bukan checkout Git.
2. Gunakan isi folder `frontend/` pada ZIP ini untuk root `Backend/frontend/` yang telah disetujui. Jangan menimpa `Backend/app`, `routes`, `database`, atau `Backend/Backend`.
3. Jika Git asli tersedia, buat branch frontend terpisah lalu review perubahan sebelum merge. Tidak ada merge/push yang dilakukan pada Phase 1 ini.
4. Jalankan `npm ci`, salin `.env.example` menjadi `.env.local`, lalu lint/build/test. File env tidak mengaktifkan fitur Phase 2 yang belum ada.
5. Buka `/admin`, `/`, `/dosen`, dan `/panduan-antarmuka` untuk review. Route UI bukan endpoint API.
6. Jangan memakai preview pemilih portal sebagai implementasi role-based access atau bukti keamanan.

Perubahan dependency: React Router runtime dan Playwright dev-only. Versi React/Vite existing dipertahankan. Alat formatter sementara tidak menjadi dependency. Aset starter/counter yang tidak terpakai dibersihkan; ZIP asli Phase 0 menjadi backup. Salinan `pbp-TR/frontend/` tidak diubah.

## Koordinasi sebelum Phase 2

Lanjutkan temuan audit: root Laravel aktif, perbaikan ejaan PSR-4/middleware/relasi profil, provisioning token Sanctum, akun uji 3 role, payload auth/error, URL API yang dapat dijangkau browser dan CORS. Memory token dengan login ulang saat full refresh tetap usulan Phase 0. Kebijakan tersebut belum diimplementasikan. Tidak ada endpoint baru yang disepakati sepihak pada Phase 1.

## Isi paket

Source JSX/CSS/config, lockfile, README, env contoh, tests, docs, screenshot dan bukti verifikasi. Tidak menyertakan node_modules, dist, `.env` nyata, secret, backend, atau database. Screenshot dihasilkan dari Vite production preview melalui Chromium headless, bukan gambar generatif.
