# Phase 6 — Portal Dosen

Chrome dengan Laravel aktual dan MariaDB 10.4.32, database uji baru dengan 19 migration dan seeder. Build lulus dan skenario Dosen lulus.

| Alur | Hasil |
|---|---|
| Kelas ampuan | Hanya kelas dosen aktif. Peserta menampilkan bobot dan angka kualitas dari Laravel. |
| RPS | PDF berhasil diunggah dan diganti. Mahasiswa membuka PDF baru. File palsu dan ukuran lebih dari 5 MB menerima 422. |
| Presensi | Tanpa pilihan ditolak oleh form. Satu peserta dicatat Hadir lalu diperbarui Izin. Mahasiswa menerima satu baris dengan status terakhir. |
| Nilai | BC tersimpan. Admin menerima bobot dan angka kualitas 2,5 pada kelas 1 SKS, Mahasiswa melihat BC pada transkrip. Nilai tidak sah 422. |
| Otorisasi | Dosen lain tidak melihat kelas dan ditolak 404 untuk peserta, RPS, presensi, dan nilai. Peserta di luar kelas ditolak 422. Admin dan Mahasiswa ditolak 403 untuk rute Dosen yang diuji. |
| Password | Dosen dan Admin dapat mengganti password, lalu mengembalikan password seeder pada data uji. Form bersama juga dipakai Mahasiswa. |

RPS baru disimpan sebelum referensi kelas diubah dan berkas lama dihapus. Kegagalan penyimpanan tidak menghapus RPS lama. Form presensi hanya mengirim peserta yang sengaja dipilih. Laravel belum menyediakan pembacaan presensi dari portal Dosen dan belum menyediakan pengelolaan tugas Dosen. Tugas tetap dikelola oleh Admin.

Bukti Playwright: `laravel-lecturer.spec.js`, 1 lulus (18,5 detik) pada checkpoint Phase 6.

