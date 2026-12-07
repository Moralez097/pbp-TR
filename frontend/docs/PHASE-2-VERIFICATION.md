# Verifikasi Phase 2

**PHASE 2 COMPLETED — HOLD FOR BACKEND API CONTRACT**

Pengujian 5 Desember 2026 memakai Node 24.22.3 dan Chromium headless. Screenshot berasal dari hasil production build mock yang dijalankan lewat Vite preview.

| Pemeriksaan | Hasil |
|---|---|
| Lint dan production build | Lulus untuk build mock dan real |
| Unit | 4 lulus. Default dan validasi env serta format tanggal |
| Browser mock | 12 lulus. Tiga login dan redirect, input wajib, kredensial salah, loading, guard tamu, akses role salah, logout, history, refresh, dan state penyimpanan |
| Regresi Phase 1 | Lulus. Rute modul dan detail, active state, 404, panduan tabel dan form, konfirmasi, skip link, drawer mobile, scroll tabel dan overflow pada lebar 360, 390, 768, 1440 px |
| Browser mode real | 8 lulus dengan respons HTTP simulasi. JSON, Bearer pada me/logout, 204, 401/403/404/422/500, kegagalan jaringan, pemisahan akun/token demo, dan pemberitahuan ketika pencabutan gagal |
| Isolasi mock | Tidak ada request HTTP API akademik pada alur mock. Build real tidak memuat handler atau password demo. Akun demo diblokir sebelum mengirim request real |
| Integritas source | Hash 212 file asli di luar root frontend sesuai manifest Phase 0. Manifest dependency dan lockfile sesuai paket Phase 1 |

Percobaan paralel pertama memicu konflik direktori artefak Playwright saat menutup browser. Output mock dan real kemudian dipisahkan dan kedua suite dijalankan ulang. Peringatan NO_COLOR/FORCE_COLOR berasal dari runner. Tidak ada temuan regresi pada suite akhir.

Verifikasi mode real memakai intersepsi Playwright terhadap request browser. Backend Laravel, CORS aktual, penerbitan/pencabutan token di database, dan policy server belum diuji. Mobile menggunakan viewport Chromium 390×844. Desktop menggunakan 1440×1000. Smartphone fisik, Safari iOS dan browser lain belum diuji.

## Tangkapan layar

| Halaman | Desktop | Mobile |
|---|---|---|
| Login | [1440 px](screenshots-phase-2/login-1440.png) | [390 px](screenshots-phase-2/login-390.png) |
| Admin | [1440 px](screenshots-phase-2/admin-1440.png) | [390 px](screenshots-phase-2/admin-390.png) |
| Mahasiswa | [1440 px](screenshots-phase-2/mahasiswa-1440.png) | [390 px](screenshots-phase-2/mahasiswa-390.png) |
| Dosen | [1440 px](screenshots-phase-2/dosen-1440.png) | [390 px](screenshots-phase-2/dosen-390.png) |

Log lint, unit, build, dan browser ada di `evidence-phase-2/`. Jalankan ulang dengan instruksi README.
