# Arsitektur dan responsi — Phase 1

## Struktur dan tanggung jawab

```text
src/
  main.jsx                    mount React, StrictMode, stylesheet
  App.jsx                     RouterProvider
  app/
    router.jsx                route tree, layout, 404, error boundary
    navigation.js             metadata menu dan direktori modul
    config.js                 parser env, disiapkan untuk Phase 2
  layouts/                    AppLayout dan AuthLayout
  components/
    navigation/               Header dan Sidebar
    common/                   Button, Icon, PageHeader, DataTable, ConfirmDialog
    forms/                    FormField
    feedback/                 LoadingState, EmptyState, ErrorState, StatusMessage
  pages/
    HomePage.jsx              direktori modul berdasarkan metadata navigasi
    ModulePage.jsx            kerangka shared, belum fitur CRUD
    GuidePage.jsx             demonstrasi komponen lokal
    auth/LoginPage.jsx        keterangan login belum tersedia
    errors/                   NotFoundPage dan RouteErrorPage
  hooks/useCurrentDate.js     tanggal dengan timer/cleanup
  utils/format.js             format tanggal Indonesia
  styles/                    tokens.css dan global.css
tests/                        unit config/date, browser foundation
```

Struktur dibuat sesuai kebutuhan saat ini. `services/`, `mocks/`, auth session/guards dan page domain lengkap akan ditambahkan saat Phase 2–6, bukan diisi implementasi semu. Belum diperlukan providers/state global karena belum ada sesi atau data API. Halaman umum memakai metadata yang sama untuk mencegah menu dan direktori menyimpang. `navigation.js` bukan fixture data akademik: isinya judul, URL, kategori dan penjelasan modul.

## Alur render dan navigasi

`main.jsx → App → router → AppLayout → Outlet → page → reusable components`.

React Router memilih page berdasarkan URL. AppLayout menampilkan header, sidebar, pratinjau portal, dan Outlet. `NavLink` menyediakan `aria-current="page"` dan class active. Route SRS dipertahankan. Memilih portal hanya berpindah URL beranda; tidak menerbitkan token atau mengubah role pengguna. Pada Phase 2, auth server menjadi sumber role dan pemilih pratinjau ini perlu dilepas dari alur pengguna normal.

`AppLayout` menggunakan state lokal untuk membuka drawer dan ref untuk native dialog. `showModal()` menjadikan latar inert dan browser mengelola fokus; Escape memanggil close, pemilihan menu menutup drawer, resize ke desktop menutup drawer agar fokus tidak terjebak pada elemen tersembunyi. Route berubah memindahkan fokus ke h1 dan mengembalikan scroll ke atas. Skip link menuju main tersedia untuk keyboard.

## Komponen yang perlu dipahami

| File | Input dan perilaku | Mengapa dipisahkan |
|---|---|---|
| DataTable.jsx | columns, rows, rowKey, caption; render cell opsional; loading/error/empty | Tabel domain tidak mengulang markup/state; tidak menyimpan aturan akademik |
| FormField.jsx | label/hint/error + input props; useId menghubungkan label dan pesan | Aksesibilitas serta gaya form konsisten; value/onChange tetap milik page |
| ConfirmDialog.jsx | open, title, description, onClose/onConfirm | Presentasi dialog reusable; mutasi domain nanti berada di page/service |
| Button.jsx | variant, busy, disabled, type | Tombol submit/aksi konsisten dan mencegah klik saat busy |
| States.jsx | pesan/action/retry sebagai props | Kegagalan, kosong dan sukses dijelaskan jelas; retry tidak diasumsikan HTTP |
| PageHeader.jsx | eyebrow, title, description, action | Satu hierarki h1 per halaman dengan titik fokus route |
| useCurrentDate.js | state Date, interval 60 detik, cleanup | Tanggal dapat berganti ketika tab terbuka; mencegah interval ganda pada StrictMode |

Native dialog dipakai untuk mengurangi dependency dan menyediakan focus containment. `FormField` dapat merender select bila diberikan children option. `DataTable` menggunakan key stabil (path pada contoh navigasi; id entitas nanti), bukan indeks baris.

## Contoh alur data lokal

Di GuidePage, mengetik pencarian mengubah `query` melalui onChange. Daftar metadata difilter lalu dikirim ke DataTable. Pencarian tidak memanggil API dan tidak merupakan CRUD. Form contoh memakai controlled input `name`: submit kosong memberi error dan fokus input; submit valid membuka dialog; konfirmasi menampilkan status sukses di state lokal. Reload menghapus contoh tersebut.

Halaman modul sengaja membedakan “modul belum tersedia” dari “data kosong dari API”. Itu mencegah pratinjau dianggap fitur yang sudah selesai. Tidak ada statistik mahasiswa atau semester yang dibuat-buat.

## Autentikasi dan API

Belum ada autentikasi, tokenStore, HTTP client, mock handler, atau otorisasi. Semua route pratinjau publik. Label portal tidak memberi jaminan keamanan. `/login` hanya halaman informasi, tidak menerima kredensial. Tidak ada kredensial/token dalam source.

Alur yang disiapkan untuk tahap berikutnya tetap `page → domain service → transport → mock/HTTP → normalized response → state`. Service kelak membaca config API base URL dan boolean useMock, menambahkan Bearer serta menangani 401/422/403. Config belum dihubungkan ke router pada Phase 1; hasil mock=false bukan bukti API berjalan. Endpoint Admin/tugas tetap usulan Phase 0 dan belum dibuat sebagai kontrak final.

## Desain dan CSS

Tokens menyimpan warna, font, spacing scale, radius dan sidebar width. CSS komponen/layout memakai variabel; nilai spesifik seperti padding yang berbeda pada mobile berada pada global.css. Header tetap gelap dengan identitas putih kapital dan sidebar krem-kuning/tautan biru sesuai SRS. Tidak ada kartu statistik, angka fiktif, gradient tambahan, animasi berlebihan, atau library ikon. Mark “S” adalah penanda aplikasi, bukan logo resmi UKSW.

Dashboard adalah direktori modul dengan pembatas garis. Struktur alur dipisahkan melalui typography/spacing. Pada 390px sidebar menjadi drawer, konten satu kolom, tombol sekitar 44px. Tabel memakai scroll lokal, sehingga kolom tidak dihapus untuk memaksakan muat. Tidak ada custom dark theme karena baseline SRS light.

## Latihan responsi

1. Telusuri klik Fakultas dari NavLink sampai ModulePage dan jelaskan mengapa browser tidak reload penuh.
2. Tambahkan satu metadata menu latihan, lalu jelaskan mengapa perubahan tercermin pada sidebar dan direktori. Jangan mengarang endpoint backend dari URL UI.
3. Jelaskan perbedaan state lokal form, props komponen, dan data server yang belum tersedia.
4. Tunjukkan `rowKey` dan jelaskan mengapa key stabil penting ketika filter berubah.
5. Jalankan contoh form kosong, valid, Batal/Escape, konfirmasi dan Reset; jelaskan error field dan pengembalian fokus.
6. Ubah token warna pada branch/salinan latihan dan lihat komponen yang terpengaruh.
7. Jelaskan `'false'` string JavaScript tetap truthy, sehingga parser harus membandingkan `=== 'true'`.
8. Jelaskan mengapa menu Admin yang dapat dibuka saat ini belum berarti otorisasi Admin tersedia.
9. Jalankan lint/build/test; tunjukkan perbedaan bukti kompilasi, tes browser dan uji integrasi backend.
