# Autentikasi dan kontrak API

**PHASE 2 COMPLETED — HOLD FOR BACKEND API CONTRACT**

Acuan kontrak adalah `Backend/routes/api.php`, `AuthController.php`, model `User`, dan audit Phase 0. Status implementasi di bawah berdasarkan inspeksi source. Verifikasi runtime Laravel masih tertunda.

| Method | Path relatif ke /api/v1 | Request dan respons yang teramati | Status |
|---|---|---|---|
| POST | /auth/login | JSON `username`, `password` → `{message, token, user}`. Password salah dan akun nonaktif menghasilkan validasi pada `errors.username`. | Kode controller tersedia dan dihubungkan |
| GET | /auth/me | Bearer → `{user}`. | Kode controller tersedia dan dihubungkan |
| POST | /auth/logout | Bearer → `{message}`. Controller menghapus current access token. Client juga menerima 204. | Kode controller tersedia dan dihubungkan |
| PUT | /auth/password | Bearer dan `password_lama`, `password_baru`, `password_baru_confirmation`. | Kode controller tersedia. UI tetap placeholder |
| — | Refresh token / expiry metadata | Belum ada route atau respons yang menunjukkan dukungan fitur ini. | Kandidat diskusi bila diperlukan |

Keempat endpoint autentikasi yang terdaftar memiliki method controller di snapshot. Tidak ada endpoint auth yang hanya berupa deklarasi route. Rute akademik dan kontrak Admin tetap mengikuti status dokumen Phase 0.

User memuat `id_user`, `username`, `role` dan `semester_aktif`. Semester dapat `null` atau berisi `id_semester`, `periode`, `tahun_ajaran`. Role yang dikenali adalah `admin`, `mahasiswa`, `dosen`. Admin dapat hadir tanpa `profil`. Profil mahasiswa memakai NIM, nama, email, prodi, fakultas dan batas SKS. Profil dosen memakai NID dan tanpa batas SKS. Adapter memberi fallback nama ke username, menolak role asing, dan memetakan field yang dibutuhkan layout. UI tidak mengurai isi token.

## Alur untuk responsi

1. LoginPage memvalidasi field wajib. AuthProvider menjaga satu operasi sesi aktif dan mengendalikan loading.
2. AuthService memilih HTTP atau mock sesuai build. Keduanya menghasilkan respons dengan format yang diproses oleh HTTP client dan adapter. Setelah login, provider memanggil `me` dengan Bearer sebelum membuka sesi UI. Tambahan request ini memverifikasi token dan mengambil profil yang menjadi sumber role.
3. Token berada pada ref privat di provider, profil pada state Context. `useAuth` menyediakan profil dan aksi sesi. `RequireSession` mengarahkan tamu ke login. `GuestOnly` mengarahkan akun ke beranda sesuai role. `RolePage` menampilkan 403 pada rute milik role lain. URL `/` berfungsi sebagai pintu masuk sesuai role.
4. Header dan sidebar mengambil role/sesi dari Context. Logout meminta pencabutan token lalu membersihkan sesi lokal. 401 logout diperlakukan sebagai sesi server yang sudah tidak valid. Jika percobaan pencabutan gagal dengan status lain atau karena jaringan, pengguna diberi tahu.
5. Refresh penuh dan tab baru meminta login. Karena token lokal hanya berada dalam memori, refresh tidak mengirim logout ke server. Token Laravel dapat tetap valid di server hingga kedaluwarsa atau dicabut. Memory mengurangi persistensi token di perangkat. Skrip berbahaya yang berjalan selama sesi tetap menjadi risiko. Pada tahap integrasi, otorisasi endpoint dan kepemilikan data tetap harus diperiksa Laravel.

`services/http.js` menyusun JSON, Bearer, dan timeout 10 detik serta menormalkan pesan 401, 403, 404, 422, 500 dan kegagalan jaringan. 422 dapat menyertakan error per field. Fetch tidak memakai cookie atau mengikuti redirect. Pada jalur autentikasi, 401 saat profil diverifikasi mencegah sesi terbentuk. Modul berikutnya perlu menghubungkan 401 dari request domain aktif ke invalidasi sesi. Saat ini hanya logout dan verifikasi profil memakai token.

`services/auth.js` menyimpan path, method, pilihan transport, serta pembatas demo. `services/authAdapter.js` mengisolasi perubahan bentuk profil dan login. `mocks/authMock.js` hanya menangani login, me, dan logout melalui token sementara pada Map di memori. Pemilih portal pratinjau telah digantikan oleh menu berbasis sesi. Panduan komponen dengan contoh tabel Admin dibatasi untuk Admin.

## Sebelum melanjutkan Phase 3

| Konfirmasi dari pengembang backend | Dampak jika berubah |
|---|---|
| URL origin yang bisa dijangkau browser, prefix versi, CORS untuk JSON dan Authorization, akun uji per role | Konfigurasi dan konektivitas dev |
| Contoh request dan respons aktual login/me/logout untuk tiga role, casing enum, nullability profil, semester, format 422 | Mapping service, adapter, dan pesan form |
| Provisioning tabel token Sanctum, TTL, pencabutan saat logout dan akun nonaktif, respons 401 atau 403 | Kebijakan sesi dan cara menguji akses |
| Perbaikan relasi profil mahasiswa/prodi/fakultas dan namespace middleware yang dicatat pada audit | Login/me dan akses endpoint role dapat terhambat |
| Kontrak CRUD Admin per resource termasuk method, ID, body, status, pagination/filter, aturan hapus data berelasi, dan cara memilih semester aktif | Bentuk service dan form Phase 3 |
| Akun, data uji dan contoh respons untuk uji persistensi serta policy role/kepemilikan | Verifikasi integrasi dan penerimaan fitur |

Saat tim menyediakan API, gunakan build real, masuk dengan akun backend, cocokkan payload terhadap adapter, lalu uji keberhasilan, error, logout dan otorisasi langsung pada lingkungan uji. Perubahan wire format semestinya dimulai di service atau adapter. Perubahan autentikasi yang lebih mendasar seperti beralih ke cookie atau refresh token memerlukan keputusan baru pada state sesi. Perubahan role/ownership juga perlu diuji pada backend. Phase 3 baru dimulai setelah kontrak dikonfirmasi dan pengguna menyetujui kelanjutan.
