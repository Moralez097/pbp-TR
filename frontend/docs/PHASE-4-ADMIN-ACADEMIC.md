# Phase 4 — Proses Akademik Admin

Checkpoint Phase 3 disetujui. Status dan reset password diterima sebagai Update User berdasarkan interpretasi bagian 3.A yang diberikan pengguna. Username dan role tetap mengikuti kontrak sebelumnya. MariaDB diterima sebagai bukti untuk lingkungan XAMPP, bukan Oracle MySQL.

| Area | Endpoint di bawah /api/v1/admin | Verifikasi Chrome dan Laravel |
|---|---|---|
| KST | GET/POST kst, DELETE kst/{idDetail} | Pilih mahasiswa, daftar dan total backend, tambah, hapus, tambah ulang. Duplikat dan hapus kelas bernilai → 422. |
| Tugas | GET/POST tugas, PUT/DELETE tugas/{id}, GET tugas/{id}/peserta, POST tugas/{id}/pengumpulan | Tambah, muat ulang, ubah, catat pengumpulan peserta, hapus. |
| Nilai | GET nilai?id_kelas=…, PUT nilai/{idDetail} | Daftar peserta, simpan AB, bobot dan angka kualitas 3,5 dari backend, nilai tidak valid → 422. |
| Otorisasi | Ketiga grup Admin | Request Mahasiswa → 403. |

Build produksi lulus. PHP 8.5 dan MariaDB 10.4.32 memakai database uji baru dengan 19 migration dan seeder. Lint exit 0 dengan satu warning lama dari MasterPage. Pengujian belum mencakup seluruh kombinasi kuota, bentrok, dan SKS. Aturannya tetap dijalankan oleh RegistrasiService Laravel.

```text
[WebServer] (node:6704) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 1 test using 1 worker

(node:9336) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ok 1 tests\laravel-admin-academic.spec.js:4:1 › Admin manages KST, tasks and grades through Laravel (6.1s)

  1 passed (8.7s)
```

