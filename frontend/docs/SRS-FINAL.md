# Draft SRS revisi — SIAKAD PBP 2026

## Pendahuluan dan ruang lingkup

SIAKAD membantu administrasi data induk dan proses perkuliahan. React menyediakan tiga portal. Laravel menjalankan otorisasi dan aturan bisnis. Database utama menggunakan MySQL. Dokumen ini memperbarui SRS PBP NEW, yang sebelumnya menyebut Admin menjalankan sebagian pekerjaan lewat Seeder atau Artisan. Seeder sekarang menyiapkan data contoh dan Admin melanjutkan pekerjaan melalui UI dan API.

Bagian resmi yang dipakai adalah cakupan tugas yang disampaikan pengguna, termasuk interpretasi Update User pada 3.A. PDF resmi, Tugas13.pdf, PRD terpisah, dan ZIP perpustakaan belum tersedia di workspace ini. Draft perlu dicocokkan dengan format pengumpulan resmi bagian 5, 7, dan 8.

## Pengguna

| Aktor | Tanggung jawab |
|---|---|
| Admin akademik | Data master, periode aktif, KST, tugas, dan nilai. |
| Mahasiswa | Registrasi, data studi sendiri, pengumpulan tugas, tagihan dan PKM. |
| Dosen | Kelas yang diampu, peserta, RPS, presensi, dan nilai. |

```mermaid
flowchart LR
    A[Admin] --> U((Login dan ganti password))
    M[Mahasiswa] --> U
    D[Dosen] --> U
    A --> A1((Kelola delapan data master))
    A --> A2((Kelola KST dan tugas))
    A --> A3((Kelola nilai))
    M --> M1((Registrasi dan KST sendiri))
    M --> M2((Jadwal, presensi, hasil studi dan PDF))
    M --> M3((Kumpulkan tugas dan ajukan PKM))
    D --> D1((Lihat kelas sendiri dan peserta))
    D --> D2((Unggah RPS dan catat presensi))
    D --> D3((Simpan nilai kelas sendiri))
```

## Kebutuhan dan traceability

| ID | Kebutuhan dan hasil yang diharapkan | Bukti aktual yang harus diperiksa |
|---|---|---|
| AUTH-01 | Tiga role dapat masuk. Akses tanpa sesi ditolak dan logout mencabut token aktif. | Suite auth dan real HTTP. |
| AUTH-02 | Ketiga role dapat mengganti password, password lama salah mendapat 422. | Suite Student dan Lecturer. |
| ADM-01 | CRUD Fakultas dan Prodi, relasi sah dan hapus jika tidak terpakai. | Kernel Batch 1, workflow final membuat keduanya dan menampilkan relasi. |
| ADM-02 | CRUD Mata Kuliah dan Semester serta aktivasi satu semester menurut aturan. | Kernel Batch 1, workflow final dan tes pembatasan relasi. |
| ADM-03 | CRUD Mahasiswa, Dosen, dan Kelas, dengan akun aktif/nonaktif dan reset. | Kernel Batch 1, kelas browser, workflow final dan tes aturan. |
| ADM-04 | User dapat dibuat, dilihat, dinonaktifkan/diaktifkan, direset dan dihapus sesuai aturan akun. | CRUD kernel dan tes aturan final. Update berarti status/reset. Username dan role tidak dapat diubah. |
| ADM-05 | KST dapat dimuat per mahasiswa dan periode. Tambah/hapus mengikuti aturan Laravel. | Tes Admin akademik, tes aturan dan alur final. |
| ADM-06 | Admin dapat menambah, melihat, mengubah, menghapus tugas dan melihat pengumpulan. | Tes Admin akademik dan alur final. |
| ADM-07 | Admin dapat mengubah nilai valid dan melihat bobot/angka kualitas. | Tes Admin akademik dan Dosen. |
| MHS-01 | Mahasiswa memilih MK dan kelas, mencatat KST dan melihat hasil per semester serta transkrip. | Tes Student dan alur final. |
| MHS-02 | Mahasiswa melihat jadwal, RPS dan presensi kelas sendiri. | Tes Student, Dosen dan alur final. |
| MHS-03 | Mahasiswa melihat tagihan dan mengunduh PDF KST/tagihan melalui sesi yang sah. | Tes Student dan PDF KST pada alur final. |
| MHS-04 | Mahasiswa mengumpulkan tugas serta mengajukan PKM dan melihat riwayat. | Tes Student dan pengumpulan lintas role. |
| DSN-01 | Daftar kelas ampuan aktif menampilkan jadwal, ruang, jumlah peserta, RPS, dan tautan detail. | Tes Lecturer dan alur final. |
| DSN-02 | Unggah RPS PDF maksimal 5 MiB. File baru tampil pada portal Mahasiswa. | Tes Lecturer dan alur final. |
| DSN-03 | Catat/perbarui presensi per pertemuan dengan empat pilihan status. | Tes Lecturer, Student dan alur final. |
| DSN-04 | Nilai huruf A, AB, B, BC, C, D, E. Bobot dan angka kualitas dari Laravel. | Tes Lecturer dan hasil lintas role. |
| DSN-05 | Dosen tidak dapat membaca atau mengubah kelas milik dosen lain. | Tes Lecturer dengan akun kedua, respons 404, dan 403 untuk role lain. |
| NF-01 | Lint keluar 0, build produksi dari lockfile berhasil, dan unit lulus. | Bukti lint/build/unit final. |
| NF-02 | Pada 1440 dan 390 px, halaman yang diuji tidak menambah overflow dokumen. Tabel dapat digeser dalam region dan drawer dapat ditutup. | Screenshot dan asersi alur final, ditambah suite layout mock. |
| NF-03 | Integrasi lintas tiga role berjalan dengan database terisolasi. Konfigurasi MySQL proyek tetap. | Chrome, Laravel, MariaDB 10.4.32; Oracle MySQL belum diuji. |
| NF-04 | Arsip tanpa env nyata, token, database, berkas pribadi, vendor atau node_modules. | Pemeriksaan daftar entri arsip dan kecocokan dengan source lokal. |

Status rinci, expected result, actual result, dan keterbatasan ada di laporan final dan bukti Phase 7. Kebutuhan tambahan berupa tugas Dosen dan pembacaan histori presensi dari portal Dosen belum didukung endpoint Laravel.

## Alur utama dan kondisi gagal

1. Admin membuat fakultas, prodi, akun, MK, periode dan kelas. PUT aktivasi menentukan semester yang tampil. Record berelasi ditolak sesuai controller.
2. Admin atau Mahasiswa menambahkan kelas ke KST. Laravel mengecek status mahasiswa, semester aktif, kuota, MK ganda, jam bentrok, dan batas SKS. Kelas yang sudah memiliki nilai atau presensi tidak dapat dihapus dari KST.
3. Admin memberi tugas dan Mahasiswa mengirim jawaban. Laravel mengecek keanggotaan kelas dan tenggat. Status peserta terlihat dari sisi Admin.
4. Dosen mengunggah RPS, mencatat peserta yang dipilih, dan menyimpan nilai. Presensi pada nomor pertemuan yang sama memperbarui catatan peserta. Mahasiswa melihat hasil dan dokumen.
5. Respons gagal harus dapat dipahami. 401 mengakhiri sesi aktif di UI, 403 adalah role terlarang, 404 untuk record yang tidak ditemukan/dimiliki, dan 422 membawa validasi atau aturan bisnis.

## Antarmuka dan data

Tabel menyajikan hasil dari API dengan state memuat, kosong, gagal, dan sukses. Dialog mengonfirmasi tindakan yang relevan. Form memakai label, respons validasi server, dan pilihan relasi aktual. Data dan FK dijabarkan di DATABASE-ERD.md. Metode, payload, hasil, token dan file dijabarkan di BACKEND-API-CONTRACT.md. Bukti tangkapan layar berasal dari aplikasi yang terhubung ke Laravel.

