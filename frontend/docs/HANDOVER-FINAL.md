# Panduan demonstrasi, responsi, dan checklist

## Skenario demonstrasi

1. Siapkan database demo dari ZIP backend dan seeder. Buka sebelum presentasi, cek GET /api/v1/check serta login Admin.
2. Tunjukkan delapan menu data master. Tambah Fakultas dan Prodi, lalu akun Mahasiswa dan Dosen pada Prodi tersebut. Tambah mata kuliah, tentukan semester aktif, dan buat kelas dengan dosen pengampu. Pada User tunjukkan status atau reset password memakai akun uji terpisah dari Admin yang sedang login.
3. Pada KST Admin, pilih mahasiswa dan kelas tadi. Tampilkan SKS, tambahkan kelas, lalu tunjukkan pesan 422 apabila mencoba menambahkan mata kuliah yang sama.
4. Pada Tugas Admin, buat tugas dan pilih kelas. Login Mahasiswa dan kirim jawaban. Login Admin untuk menunjukkan status serta jawaban peserta.
5. Berikan nilai dari menu Penilaian Admin. Sebagai nilai tambah, login Dosen untuk unggah RPS, catat presensi satu peserta, dan ubah nilai. Tunjukkan bahwa mahasiswa menerima data yang sama di jadwal, presensi, hasil studi, dan transkrip. Unduh PDF KST. Dataset seeder yang memiliki tagihan dapat dipakai untuk demo PDF Tagihan.
6. Tunjukkan database uji dan kaitkan baris KST, detail, tugas, pengumpulan, dan presensi. Pakai data demo sintetis. Simpan screenshot hasil sesi, tanpa token atau kredensial.

## Panduan responsi

| Pertanyaan | Jawaban dan lokasi untuk dijelaskan |
|---|---|
| Bagaimana role ditentukan? | AuthProvider mengambil GET /auth/me setelah login dan menyimpan token dalam memori. Router dan RolePage menentukan portal. Laravel tetap memeriksa auth:sanctum, middleware role, dan kepemilikan record. |
| Mengapa request 401 memulangkan ke login? | AuthProvider menghapus sesi aktif bila request token sesi itu mendapat 401. Guard merender kembali dan mengarahkan ke login. 403 berbeda karena sesi bisa masih valid. |
| Di mana Fetch dipakai? | services/http.js menyiapkan Accept, token, JSON, FormData, dan Blob PDF. services/sessionApi.js mengikat base URL, AuthProvider menyuplai token. |
| Bagaimana CRUD mengetahui endpoint dan field? | src/pages/admin/modules.js mendefinisikan pemetaan resource, field, PK dan sumber opsi. MasterPage mengirim request dan memuat ulang daftar dari API. Backend dapat menolak hapus apabila ada relasi. |
| Apa beda master dengan proses KST? | KST bukan CRUD tabel mandiri. AdminKstController dan RegistrasiService memeriksa status, semester, kuota, bentrok, duplikasi dan SKS. UI menampilkan pesan Laravel. |
| Dari mana bobot dan IPK? | NilaiService dan model KartuStudiDetail menyediakan bobot dan angka kualitas. HasilStudi dan TranskripController memberi ringkasan. React hanya menampilkan hasil. |
| Mengapa file PKM/RPS tidak di-JSON-kan? | Browser menyusun batas multipart dari FormData. Laravel memeriksa MIME dan ukuran. PDF KST dan Tagihan diambil dengan token, lalu Blob diunduh. |
| Apa yang terjadi bila Dosen mengirim ulang presensi? | Controller memakai updateOrCreate berdasarkan ID detail dan nomor pertemuan. UI mengirim peserta yang statusnya sengaja dipilih dan tidak menunjukkan status lama yang belum dimuat. |
| Apa fungsi migration dan seeder? | Migration menetapkan struktur tabel dan relasi. Seeder menyediakan contoh pada schema baru. Model memetakan relasi, controller memvalidasi, service mengerjakan aturan bersama. |
| Apa saja perubahan backend kumulatif? | Perbaikan namespace role, impor layanan dan PDF KST, penyimpanan kelas, casing PDF tagihan, dan urutan penyimpanan penggantian RPS. Lihat laporan final dan ZIP patch. |

## Checklist pengumpulan

- [x] Source frontend React dan source Laravel lengkap, termasuk migration dan seeder.
- [x] Contoh konfigurasi, panduan setup, kontrak API, dan contoh request/response.
- [x] Draft SRS revisi, ERD berdasarkan migration, bukti pengujian, dan screenshot nyata.
- [x] Panduan demonstrasi dan responsi.
- [ ] Cocokkan format dan kelengkapan dengan dokumen resmi dosen bagian 5, 7, dan 8. Lampiran PDF asli tidak tersedia pada pemeriksaan ini.
- [ ] Lengkapi pembagian pekerjaan kelompok di tabel berikut.
- [ ] Lakukan independent review dan siapkan arsip sesuai kanal pengumpulan. Oracle MySQL belum diuji. Jika dosen memerlukan Oracle MySQL, ulangi workflow final pada schema uji engine tersebut.

| Anggota | NIM | Kontribusi aktual | Bukti/berkas |
|---|---|---|---|
| Isi nama | Isi NIM | Isi kontribusi yang benar | Isi referensi |

