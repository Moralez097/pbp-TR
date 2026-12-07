# Kontrak API backend SIAKAD

Snapshot 5 Desember 2026 dari lampiran `pbp-TR.rar` (disebut `pbp-TR(2).rar` dalam permintaan). Root yang diperiksa adalah `pbp-TR/Backend/`. Sumber kontrak ialah `routes/api.php`, controller, service dan model pada root tersebut. Tutorial DOCX membantu setup. Collection Bruno di `siakad-api/` adalah referensi pengujian berurutan dan mengubah data, sehingga tidak dijalankan penuh pada Phase 2.1.

Prefix `/api/v1`. Header `Accept: application/json` dianjurkan. Operasi JSON memakai `Content-Type: application/json`. File memakai multipart. Selain `/check` dan `/auth/login`, rute di bawah memerlukan `Authorization: Bearer <token>`. Rute role juga dipagari middleware Laravel. Validasi gagal umumnya 422 dengan `{message, errors:{field:[pesan]}}`. Tanpa token valid menghasilkan 401. Role disallowed semestinya 403. Record model binding atau record milik orang lain yang tidak ditemukan menghasilkan 404. Rincian verifikasi ada di docs/PHASE-7-VERIFICATION.md.

## Koneksi dan autentikasi

| Method / path | Body | Respons sukses |
|---|---|---|
| GET `/check` | — | 200 `{message}` |
| POST `/auth/login` | `username`, `password` string wajib | 200 `{message,token,user}`, token Sanctum plaintext dikirim sekali |
| GET `/auth/me` | — | 200 `{user}` |
| POST `/auth/logout` | — | 200 `{message}`, menghapus token yang dipakai |
| PUT `/auth/password` | `password_lama`, `password_baru` min. 8, `password_baru_confirmation` | 200 `{message}`. Form tersedia bagi Admin, Mahasiswa, dan Dosen |

Kredensial salah dan akun nonaktif menghasilkan 422 di `errors.username`; password lama salah memakai `errors.password_lama`. `user` membawa `id_user`, `username`, `role` dan `semester_aktif` yang nullable dengan `id_semester,tahun_ajaran,periode`. Admin dapat tanpa `profil`. Mahasiswa mendapat `nim,nama,email,prodi,fakultas,batas_sks_maks`, dosen mendapat `nid,nama,email,prodi,fakultas`. Tidak ada endpoint refresh. Operasi status/reset akun pada Admin mencabut token sesuai controller. `auth/password` sendiri tidak mencabut token.

Dibanding audit Phase 0, payload autentikasi tetap kompatibel dengan adapter Phase 2. Relasi mahasiswa ke prodi dan prodi ke fakultas serta migration token sudah tersedia. `RegistrasiController` sekarang sesuai PSR-4. Alias role telah dikoreksi menjadi namespace Middleware.

## Admin dan data master

Semua path tabel ini relatif ke `/api/v1/admin`. Rute list umumnya 200 `{data}` dan memakai koleksi, belum ada kontrak pagination umum. Buat umumnya 201 `{message,data}`. Ubah/aksi umumnya 200 `{message,data}`; hapus 200 `{message}`. Parameter path memakai primary key yang dicatat. Validasi lebih rinci ada pada controller bernama sesuai modul. Rute master tidak menyediakan GET detail terpisah.

| Resource dan PK | Method | Query/body dan aturan utama |
|---|---|---|
| `/fakultas`, `id_fakultas` | GET, POST, PUT/DELETE `/{id}` | `nama_fakultas`; hapus terikat prodi ditolak |
| `/program-studi`, `id_prodi` | GET, POST, PUT/DELETE `/{id}` | `id_fakultas,nama_prodi,jenjang`; hapus jika bebas dari MK/profil |
| `/mata-kuliah`, `kode_mk` string | GET, POST, PUT/DELETE `/{kode}` | create `kode_mk` unik; `id_prodi,nama_mk,sks_akademik,sks_beban`; kode tidak diubah; hapus bila tanpa kelas |
| `/semester`, `id_semester` | GET, POST, PUT/DELETE `/{id}`, PUT `/{id}/aktifkan` | `tahun_ajaran` YYYY/YYYY dan `periode` 1–3; aktifkan terpisah; hapus periode aktif/terpakai ditolak |
| `/kelas-kuliah`, `id_kelas` | GET, POST, PUT/DELETE `/{id}`, GET `/opsi` | GET filter opsional `id_semester`; opsi MK/dosen/semester; body `kode_mk,nid,id_semester,nama_kelas,hari,jam,ruang,kapasitas`; jam HH:MM-HH:MM; peserta memengaruhi hapus dan kapasitas |
| `/mahasiswa`, `nim` string | GET, POST, PUT/DELETE `/{nim}`, PUT `/{nim}/status`, PUT `/{nim}/reset-password` | GET `q?`; body profil `nama,email,id_prodi,angkatan,batas_sks_maks`; create tambah NIM dan password opsional; default username/password dari NIM; status `aktif` boolean; reset `password_baru?`; data akademik mencegah hapus |
| `/dosen`, `nid` string | GET, POST, PUT/DELETE `/{nid}`, PUT `/{nid}/status`, PUT `/{nid}/reset-password` | GET `q?`; body `nama,email,id_prodi`; create tambah NID, password opsional default NID; status `aktif`, reset `password_baru?`; kelas yang diampu mencegah hapus |
| `/user`, `id_user` | GET, POST, PUT `/{id}/status`, PUT `/{id}/reset-password`, DELETE `/{id}` | GET `role?`; POST `username,password` membuat Admin; status `aktif`; reset `password_baru`; pembatasan akun sendiri dan penghapusan akun profil. Tidak ada PUT umum /{id} |
| `/pkm/pengajuan`, `id_pengajuan` | GET, PUT `/{id}/verifikasi` | GET `status?`; verifikasi `status: setujui\|tolak`; pengajuan sudah diproses ditolak |
| `/tagihan`, `id_tagihan` | GET, POST `/generate` | GET `id_semester?`; generate `id_semester,uang_kuliah,spp_bpp,layanan_kemahasiswaan,jatuh_tempo,jatuh_tempo_pelunasan`; respons berisi ringkasan |

## Proses akademik Admin

| Endpoint | Input | Keluaran dan aturan |
|---|---|---|
| GET `/admin/kst` | query `nim`, `id_semester?` | `mahasiswa,semester,data` dan total SKS |
| POST `/admin/kst` | `nim,id_kelas` | 201 `{message,data}`; memakai RegistrasiService dengan aturan kelas, kuota, waktu dan SKS |
| DELETE `/admin/kst/{idDetail}` | PK detail | `{message}`; aturan hapus di RegistrasiService |
| GET `/admin/nilai` | query `id_kelas` | `{kelas,data}` peserta |
| PUT `/admin/nilai/{idDetail}` | `nilai_huruf` A/AB/B/BC/C/D/E | `{message,data}`; bobot/angka kualitas dari NilaiService |
| GET/POST `/admin/tugas` | filter GET `id_kelas?`; POST `id_kelas,judul,deskripsi?,batas_pengumpulan` | GET `{data}`; POST 201 `{message,data}`; batas pengumpulan harus di masa depan saat create |
| PUT/DELETE `/admin/tugas/{tugas}` | PUT `judul,deskripsi?,batas_pengumpulan` | 200 `{message,data}` untuk update dan `{message}` untuk hapus |
| GET `/admin/tugas/{tugas}/peserta` | PK tugas | `{tugas,data}` peserta dan status pengumpulan |
| POST `/admin/tugas/{tugas}/pengumpulan` | `id_detail,jawaban?` | 201 `{message,data}`; validasi peserta lewat TugasService |

## Mahasiswa dan Dosen

| Method / path | Input | Keluaran |
|---|---|---|
| GET `/registrasi/matakuliah`, GET `/registrasi/matakuliah/{kodeMK}/kelas` | kode MK pada rute kedua | `{data}` |
| POST `/registrasi/kelas` | `id_kelas` | 201 `{message,data}`, validasi RegistrasiService |
| GET `/kartu-studi`, DELETE `/kartu-studi/detail/{idDetail}`, GET `/kartu-studi/download` | PK detail pada hapus | daftar dan total SKS, pesan hapus, PDF |
| GET `/semester`, GET `/hasil-studi` | hasil studi `id_semester?` | semester terkait mahasiswa; hasil berisi semester, data dan ringkasan |
| GET `/jadwal-kuliah`, GET `/jadwal-kuliah/{idDetail}/presensi` | PK detail | `{data}` dan detail presensi |
| GET `/transkrip`, GET `/tagihan`, GET `/tagihan/download` | — | daftar nilai, total SKS dan IPK; rincian tagihan nullable; PDF |
| GET `/pkm`, GET/POST `/pkm/pengajuan` | POST `id_kategori,nama_kegiatan,tanggal_kegiatan,poin_diajukan,bukti?` (2 MiB, JPG/PNG/PDF) | rekap, riwayat, 201 `{message,data}` |
| GET `/tugas`, POST `/tugas/{tugas}/kumpul` | `jawaban` wajib saat kumpul | daftar tugas kelas peserta; 201 `{message,data}` |
| GET `/dosen/kelas`, GET `/dosen/kelas/{idKelas}/mahasiswa` | ID kelas pada daftar peserta | `{data}`, kepemilikan kelas oleh dosen |
| POST `/dosen/kelas/{idKelas}/rps` | multipart `rps` PDF maks. 5 MiB | `{message,data}` dan informasi RPS |
| POST `/dosen/kelas/{idKelas}/presensi` | `pertemuan_ke,tanggal_pertemuan,presensi[]` dengan `id_detail,status_hadir` | pesan; status Hadir/Izin/Sakit/Alpa |
| PUT `/dosen/detail/{idDetail}/nilai` | `nilai_huruf` A/AB/B/BC/C/D/E | `{message,data}` |

Relasi utama: fakultas → program studi → mahasiswa/dosen/MK. Profil mahasiswa/dosen merujuk `users.id_user`. Kelas menghubungkan MK, dosen, semester melalui `kode_mk,nid,id_semester`. KST menghubungkan NIM dan semester, detail `id_detail` menghubungkan KST dengan kelas dan menyimpan nilai. Presensi `id_presensi` merujuk detail. Tagihan menghubungkan NIM dan semester. Pengajuan PKM menghubungkan NIM dan `id_kategori`. `id_tugas` merujuk kelas. `id_pengumpulan` menghubungkan tugas dan detail KST.

## Catatan final dan contoh

- Hotfix namespace role dan impor RegistrasiService/Pdf sudah diterapkan. Tambah kelas sekarang menyimpan record sebelum respons 201. Penggantian RPS menyimpan PDF baru, memperbarui record, lalu menghapus berkas lama.
- Admin mengubah User melalui status dan reset password sesuai ketentuan 3.A yang dikonfirmasi pengguna. Username/role tidak memiliki operasi ubah. Mahasiswa dan Dosen dikelola dari menu profil terpisah.
- Dosen hanya melihat kelas sendiri pada semester aktif. Untuk detail dan mutasi, Laravel mengambil record berdasarkan NID. Kelas lain menghasilkan 404. Presensi POST mengubah baris untuk pasangan peserta dan pertemuan yang sama. Endpoint pengambilan histori presensi dari sisi Dosen dan tugas Dosen belum tersedia.
- GET /admin/tagihan, POST /admin/tagihan/generate, dan rute verifikasi PKM Admin tersedia pada backend. UI Admin final berfokus pada delapan master, KST, tugas dan nilai.
- PDF KST atau Tagihan memakai Bearer dan MIME application/pdf. RPS diambil dari rps_url Laravel, dengan public storage dan APP_URL yang benar. Bukti PKM disimpan oleh kontrak existing di public storage, sehingga jangan menggunakan dokumen pribadi untuk demo.
- Hasil final diuji dengan MariaDB 10.4.32. Baseline dan hasil Oracle MySQL tidak disamakan.

### Contoh minimum

~~~http
POST /api/v1/admin/kst
Authorization: Bearer <TOKEN_ADMIN>
Accept: application/json
Content-Type: application/json

{"nim":"<NIM_UJI>","id_kelas":1}
~~~

Expected 201 dengan struktur {"message":"…","data":{"id_detail":1,"id_krs":1,"id_kelas":1}}. Duplikat memberi 422 dan errors.id_kelas.

~~~http
POST /api/v1/dosen/kelas/1/presensi
Authorization: Bearer <TOKEN_DOSEN>
Content-Type: application/json

{"pertemuan_ke":1,"tanggal_pertemuan":"2026-12-01","presensi":[{"id_detail":3,"status_hadir":"Hadir"}]}
~~~

Expected 200 dengan {"message":"Presensi berhasil dicatat"}. Role lain menerima 403. Untuk RPS, pilih form-data field rps bertipe File dan biarkan klien mengatur Content-Type multipart. Impor SIAKAD.postman_collection.json untuk contoh request yang tidak menulis token ke koleksi.
