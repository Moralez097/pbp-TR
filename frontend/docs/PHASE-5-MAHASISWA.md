# Phase 5 — Portal Mahasiswa

| Fitur | Endpoint di bawah /api/v1 | Hasil aktual |
|---|---|---|
| Beranda dan sesi | GET /auth/me | Identitas, prodi, dan semester aktif dari profil sesi. |
| Registrasi | GET /registrasi/matakuliah, GET /registrasi/matakuliah/{kode}/kelas, POST /registrasi/kelas | Daftar, pilihan kelas, POST 201, duplikat 422. |
| Kartu Studi | GET /kartu-studi, DELETE /kartu-studi/detail/{id}, GET /kartu-studi/download | Muat data dan total backend, hapus dan tambah kembali, PDF valid. Kelas bernilai atau berpresensi ditolak 422. |
| Hasil Studi | GET /semester, GET /hasil-studi?id_semester=… | Filter semester, tabel, IPS dan ringkasan dari respons Laravel. |
| Jadwal, presensi, RPS | GET /jadwal-kuliah, GET /jadwal-kuliah/{id}/presensi | Jadwal, data presensi, URL RPS HTTP 200 dan file PDF dari public storage. |
| Transkrip | GET /transkrip | Mata kuliah baru bernilai muncul dan IPK dari respons Laravel. |
| Tagihan | GET /tagihan, GET /tagihan/download | Rincian tagihan dan PDF valid. |
| PKM | GET /pkm, GET/POST /pkm/pengajuan | Poin dan riwayat tampil. Upload PDF multipart 201 dan riwayat memuat bukti. |
| Tugas | GET /tugas, POST /tugas/{id}/kumpul | Jawaban tersimpan dan muncul pada daftar peserta Admin. |
| Password | PUT /auth/password | Password lama salah 422. Perubahan 200, login lama 422, login dengan password baru 200. |
| Isolasi antar akun | Rute KST, presensi dan tagihan | Mahasiswa kedua ditolak 404 untuk detail presensi dan penghapusan KST milik mahasiswa pertama. Unduhan tanpa dokumen sendiri juga 404. |

## Lingkungan dan perbaikan

Chrome dan Laravel memakai MariaDB 10.4.32 dari XAMPP dengan database uji baru. PDO MySQL dipakai, Oracle MySQL belum diuji. Konfigurasi utama proyek tetap MySQL. Pada uji pertama, penyajian RPS mendapat 403 karena tautan public storage belum terpasang pada salinan uji Windows. Setelah tautan dibuat ke storage uji, URL RPS mengembalikan PDF. `TagihanController.php` memakai casing `Barryvdh\DomPDF\Facade\Pdf` sekarang. Endpoint, response, dan perhitungan tagihan tidak berubah.

## Bukti Playwright Laravel

```text
[WebServer] (node:3116) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 8 tests using 1 worker

(node:16500) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ok 1 tests\laravel-admin-academic.spec.js:4:1 › Admin manages KST, tasks and grades through Laravel (5.9s)
  ok 2 tests\laravel-auth.spec.js:11:3 › Laravel login, profile, redirect, logout and revocation for admin (936ms)
  ok 3 tests\laravel-auth.spec.js:11:3 › Laravel login, profile, redirect, logout and revocation for mahasiswa (882ms)
  ok 4 tests\laravel-auth.spec.js:11:3 › Laravel login, profile, redirect, logout and revocation for dosen (832ms)
  ok 5 tests\laravel-auth.spec.js:47:1 › Laravel 422 is displayed in the login form (582ms)
  ok 6 tests\laravel-class.spec.js:3:1 › Admin creates, filters, updates and deletes a class in Laravel (2.4s)
  ok 7 tests\laravel-student.spec.js:19:1 › Student registers, views studies, opens RPS and downloads official PDFs (6.2s)
  ok 8 tests\laravel-student.spec.js:99:1 › Student submits coursework and PKM evidence, and changes their password (3.8s)

  8 passed (25.8s)
```

