# Database dan ERD SIAKAD

Sumber model fisik adalah 19 file pada \`database/migrations\`. Nama tabel dan FK di bawah mengikuti migration. Database utama MySQL. MariaDB 10.4.32 digunakan sebagai database uji terisolasi.

```mermaid
erDiagram
    USERS ||--o{ MAHASISWA : id_user
    USERS ||--o{ DOSEN : id_user
    USERS ||..o{ PERSONAL_ACCESS_TOKENS : tokenable
    FAKULTAS ||--o{ PROGRAM_STUDI : id_fakultas
    PROGRAM_STUDI ||--o{ MAHASISWA : id_prodi
    PROGRAM_STUDI ||--o{ DOSEN : id_prodi
    PROGRAM_STUDI ||--o{ MATA_KULIAH : id_prodi
    MATA_KULIAH ||--o{ KELAS_KULIAH : kode_mk
    DOSEN ||--o{ KELAS_KULIAH : nid
    SEMESTER ||--o{ KELAS_KULIAH : id_semester
    MAHASISWA ||--o{ KARTU_STUDI : nim
    SEMESTER ||--o{ KARTU_STUDI : id_semester
    KARTU_STUDI ||--o{ KARTU_STUDI_DETAIL : id_krs
    KELAS_KULIAH ||--o{ KARTU_STUDI_DETAIL : id_kelas
    KARTU_STUDI_DETAIL ||--o{ PRESENSI : id_detail
    MAHASISWA ||--o{ TAGIHAN : nim
    SEMESTER ||--o{ TAGIHAN : id_semester
    KATEGORI_PKM ||--o{ PENGAJUAN_PKM : id_kategori
    MAHASISWA ||--o{ PENGAJUAN_PKM : nim
    KELAS_KULIAH ||--o{ TUGAS : id_kelas
    TUGAS ||--o{ PENGUMPULAN_TUGAS : id_tugas
    KARTU_STUDI_DETAIL ||--o{ PENGUMPULAN_TUGAS : id_detail
```

| Tabel | Primary key | Foreign key atau aturan unik |
|---|---|---|
| users | id_user | username unik. Role dan status ada pada akun. |
| personal_access_tokens | id | token unik. tokenable_type dan tokenable_id adalah relasi polimorfik, tanpa FK fisik ke users. |
| fakultas | id_fakultas | — |
| program_studi | id_prodi | id_fakultas → fakultas |
| mahasiswa | nim | id_user → users, id_prodi → program_studi |
| dosen | nid | id_user → users, id_prodi → program_studi |
| mata_kuliah | kode_mk | id_prodi → program_studi |
| semester | id_semester | Duplikasi tahun ajaran dan periode divalidasi di controller. |
| kelas_kuliah | id_kelas | kode_mk → mata_kuliah, nid → dosen, id_semester → semester |
| kartu_studi | id_krs | nim → mahasiswa dan id_semester → semester. Pasangan nim dan id_semester unik. |
| kartu_studi_detail | id_detail | id_krs → kartu_studi dan id_kelas → kelas_kuliah. Pasangan unik. |
| presensi | id_presensi | id_detail → kartu_studi_detail. Pasangan id_detail dan pertemuan_ke unik. |
| tagihan | id_tagihan | nim → mahasiswa dan id_semester → semester. Migration tidak menetapkan unique gabungan. |
| kategori_pkm | id_kategori | kode_kategori unik. |
| pengajuan_pkm | id_pengajuan | nim → mahasiswa, id_kategori → kategori_pkm |
| tugas | id_tugas | id_kelas → kelas_kuliah |
| pengumpulan_tugas | id_pengumpulan | id_tugas → tugas, id_detail → kartu_studi_detail. Pasangan unik. |

ERD menunjukkan kardinalitas fisik. Profil dibentuk per akun sesuai controller dan model relasi, tetapi migration tidak menambahkan unique pada id_user profil. Tabel infrastruktur terpisah adalah sessions (PK id), password_reset_tokens (email), cache dan cache_locks (key), jobs dan failed_jobs (id), serta job_batches (id). Kolom sessions.user_id terindeks tanpa FK.

## Normalisasi yang terlihat

- Fakultas dan program studi terpisah. Nama fakultas tidak disalin ke tabel profil.
- Mata kuliah, dosen, dan semester direferensikan oleh kelas. KST menghadirkan relasi mahasiswa ke kelas melalui tabel detail.
- Presensi dan pengumpulan menyimpan satu kejadian atau catatan per kunci pasangan. Kolom PKM dan berkas referensi dipisahkan dari profil.
- Nilai huruf disimpan sebagai fakta. Bobot, angka kualitas, IPS, dan IPK dihitung dari data yang relevan di Laravel. Kolom biaya memakai desimal. Ini menjelaskan pemisahan dependensi utama dan bukan klaim bahwa setiap tabel lulus audit formal 3NF.

## Reproduksi

Buat schema MySQL atau MariaDB baru, UTF-8 utf8mb4 dan InnoDB. Isi DB_CONNECTION=mysql dan DB_* melalui .env milik sendiri, lalu jalankan migration dan seeder. Seeder menciptakan tiga role, periode, peserta, presensi, tagihan, dan kategori contoh. Source migration dan seeder ada di ZIP backend. Database uji dan data unggahan tidak ikut dikemas.

