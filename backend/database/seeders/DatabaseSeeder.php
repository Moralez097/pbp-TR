<?php

namespace Database\Seeders;

use App\Models\Dosen;
use App\Models\Fakultas;
use App\Models\KartuStudi;
use App\Models\KartuStudiDetail;
use App\Models\KategoriPkm;
use App\Models\KelasKuliah;
use App\Models\Mahasiswa;
use App\Models\MataKuliah;
use App\Models\PengajuanPkm;
use App\Models\Presensi;
use App\Models\ProgramStudi;
use App\Models\Semester;
use App\Models\Tagihan;
use App\Models\User;
use App\Models\Tugas; 
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    // Mengisi data contoh yang saling terhubung agar aplikasi bisa dijalankan untuk pengujian lokal.
    public function run(): void
    {
        $fakultas = Fakultas::create([
            'nama_fakultas' => 'Fakultas Teknologi Informasi',
        ]);

        $prodiTi = ProgramStudi::create([
            'id_fakultas' => $fakultas->id_fakultas,
            'nama_prodi' => 'Teknik Informatika',
            'jenjang' => 'S1',
        ]);

        $prodiUmum = ProgramStudi::create([
            'id_fakultas' => $fakultas->id_fakultas,
            'nama_prodi' => 'Umum',
            'jenjang' => 'S1',
        ]);

        User::create([
            'username' => 'admin',
            'password_hash' => 'password',
            'role' => 'admin',
            'is_aktif' => true,
        ]);

        $userDosen1 = User::create([
            'username' => 'dosen1',
            'password_hash' => 'password',
            'role' => 'dosen',
            'is_aktif' => true,
        ]);

        $userDosen2 = User::create([
            'username' => 'dosen2',
            'password_hash' => 'password',
            'role' => 'dosen',
            'is_aktif' => true,
        ]);

        $userMhs = User::create([
            'username' => '672024001',
            'password_hash' => 'password',
            'role' => 'mahasiswa',
            'is_aktif' => true,
        ]);

        $dosen1 = Dosen::create([
            'nid' => '67001',
            'id_user' => $userDosen1->id_user,
            'id_prodi' => $prodiTi->id_prodi,
            'nama' => 'Danny Manongga',
            'email' => 'dosen1@example.com',
            'status_dosen' => 'Aktif',
        ]);

        $dosen2 = Dosen::create([
            'nid' => '67002',
            'id_user' => $userDosen2->id_user,
            'id_prodi' => $prodiTi->id_prodi,
            'nama' => 'Natalia Bayu',
            'email' => 'dosen2@example.com',
            'status_dosen' => 'Aktif',
        ]);

        $mahasiswa = Mahasiswa::create([
            'nim' => '672024001',
            'id_user' => $userMhs->id_user,
            'id_prodi' => $prodiTi->id_prodi,
            'nama' => 'Mahasiswa Contoh',
            'email' => 'mahasiswa@example.com',
            'angkatan' => 2024,
            'batas_sks_maks' => 20,
            'status_mhs' => 'Aktif',
        ]);

        $semesterLalu = Semester::create([
            'tahun_ajaran' => '2025/2026',
            'periode' => 2,
            'is_aktif' => false,
        ]);

        $semesterAktif = Semester::create([
            'tahun_ajaran' => '2026/2027',
            'periode' => 1,
            'is_aktif' => true,
        ]);

        $kalkulus = MataKuliah::create([
            'kode_mk' => 'TC373',
            'id_prodi' => $prodiTi->id_prodi,
            'nama_mk' => 'KALKULUS',
            'sks_akademik' => 3,
            'sks_beban' => 4,
        ]);

        $web = MataKuliah::create([
            'kode_mk' => 'TC612',
            'id_prodi' => $prodiTi->id_prodi,
            'nama_mk' => 'PEMROGRAMAN WEB',
            'sks_akademik' => 3,
            'sks_beban' => 3,
        ]);

        $sistemOperasi = MataKuliah::create([
            'kode_mk' => 'TC631',
            'id_prodi' => $prodiTi->id_prodi,
            'nama_mk' => 'SISTEM OPERASI',
            'sks_akademik' => 3,
            'sks_beban' => 3,
        ]);

        $pancasila = MataKuliah::create([
            'kode_mk' => 'MU114',
            'id_prodi' => $prodiUmum->id_prodi,
            'nama_mk' => 'PANCASILA',
            'sks_akademik' => 2,
            'sks_beban' => 2,
        ]);

        $kelasLalu = KelasKuliah::create([
            'kode_mk' => $sistemOperasi->kode_mk,
            'nid' => $dosen2->nid,
            'id_semester' => $semesterLalu->id_semester,
            'nama_kelas' => 'SISTEM OPERASI F',
            'hari' => 'Senin',
            'jam' => '08:00-10:00',
            'ruang' => 'FTI300',
            'kapasitas' => 35,
        ]);

        $kalkulusA = KelasKuliah::create([
            'kode_mk' => $kalkulus->kode_mk,
            'nid' => $dosen1->nid,
            'id_semester' => $semesterAktif->id_semester,
            'nama_kelas' => 'KALKULUS A',
            'hari' => 'Rabu',
            'jam' => '13:00-15:00',
            'ruang' => 'FTI308',
            'kapasitas' => 35,
        ]);

        KelasKuliah::create([
            'kode_mk' => $web->kode_mk,
            'nid' => $dosen2->nid,
            'id_semester' => $semesterAktif->id_semester,
            'nama_kelas' => 'PEMROGRAMAN WEB B',
            'hari' => 'Rabu',
            'jam' => '14:00-16:00',
            'ruang' => 'FTI306',
            'kapasitas' => 35,
        ]);

        KelasKuliah::create([
            'kode_mk' => $pancasila->kode_mk,
            'nid' => $dosen1->nid,
            'id_semester' => $semesterAktif->id_semester,
            'nama_kelas' => 'PANCASILA A',
            'hari' => 'Kamis',
            'jam' => '08:00-10:00',
            'ruang' => 'FTI225',
            'kapasitas' => 0,
        ]);

        KelasKuliah::create([
            'kode_mk' => $sistemOperasi->kode_mk,
            'nid' => $dosen2->nid,
            'id_semester' => $semesterAktif->id_semester,
            'nama_kelas' => 'SISTEM OPERASI G',
            'hari' => 'Jumat',
            'jam' => '08:00-10:00',
            'ruang' => 'FTI300',
            'kapasitas' => 35,
        ]);

        $krsLalu = KartuStudi::create([
            'nim' => $mahasiswa->nim,
            'id_semester' => $semesterLalu->id_semester,
            'tgl_pengisian' => '2026-02-10',
            'status_krs' => 'Aktif',
        ]);

        $detailLalu = KartuStudiDetail::create([
            'id_krs' => $krsLalu->id_krs,
            'id_kelas' => $kelasLalu->id_kelas,
            'status_ambil' => 'B',
            'nilai_huruf' => 'AB',
        ]);

        Presensi::create([
            'id_detail' => $detailLalu->id_detail,
            'pertemuan_ke' => 1,
            'tanggal_pertemuan' => '2026-02-16',
            'status_hadir' => 'Hadir',
        ]);

        Tagihan::create([
            'nim' => $mahasiswa->nim,
            'id_semester' => $semesterAktif->id_semester,
            'uang_kuliah' => 5250000,
            'denda' => 0,
            'spp_bpp' => 1500000,
            'layanan_kemahasiswaan' => 334000,      
            'terbayar' => 4000000,
            'jatuh_tempo' => '2026-08-07',
            'jatuh_tempo_pelunasan' => '2026-10-23',
        ]);

        $kategori = [
            ['01', 'ORIENTASI MAHASISWA BARU', 150],
            ['02', 'KETERAMPILAN PROFESIONAL', 300],
            ['03', 'KETERAMPILAN BERSIFAT KEMANUSIAAN', 250],
            ['04', 'KETERAMPILAN PENUNJANG', 0],
            ['05', 'PENGEMBANGAN KARIR', 0],
        ];

        foreach ($kategori as [$kode, $nama, $poinMinimal]) {
            KategoriPkm::create([
                'kode_kategori' => $kode,
                'nama_kategori' => $nama,
                'poin_minimal' => $poinMinimal,
            ]);
        }

        PengajuanPkm::create([
            'nim' => $mahasiswa->nim,
            'id_kategori' => 1,
            'nama_kegiatan' => 'Orientasi Mahasiswa Baru 2024',
            'tanggal_kegiatan' => '2024-08-20',
            'poin_diajukan' => 100,
            'status_pengajuan' => 'Disetujui',
        ]);
        PengajuanPkm::create([
            'nim' => $mahasiswa->nim,
            'id_kategori' => 2,
            'nama_kegiatan' => 'Pelatihan Laravel',
            'tanggal_kegiatan' => '2026-09-10',
            'poin_diajukan' => 50,
            'status_pengajuan' => 'Diajukan',
        ]);
        Tugas::create([
            'id_kelas' => $kalkulusA->id_kelas,
            'judul' => 'Tugas 1: Limit dan Turunan',
            'deskripsi' => 'Kerjakan soal nomor 1 sampai 10.',
            'batas_pengumpulan' => now()->addDays(7),
        ]);
    }
} 