<?php

namespace App\Services;

use App\Models\KartuStudi;
use App\Models\KartuStudiDetail;
use App\Models\KelasKuliah;
use App\Models\Mahasiswa;
use App\Models\Semester;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RegistrasiService
{
    // Mendaftarkan mahasiswa pada idKelas setelah aturan registrasi dan kuota terpenuhi.
    public function tambahKelas(Mahasiswa $mahasiswa, int $idKelas)
    {
        $semester = Semester::aktif();

        // Menjalankan pemeriksaan dan penyimpanan dalam satu transaksi agar perubahan dibatalkan jika registrasi gagal.
        return DB::transaction(function () use ($mahasiswa, $idKelas, $semester) {
            // REG-07: kunci baris kelas agar kuota tidak terlewati saat akses bersamaan
            $kelas = KelasKuliah::with('mataKuliah')
                ->where('id_kelas', $idKelas)
                ->lockForUpdate()
                ->firstOrFail();

            if ($kelas->id_semester != $semester->id_semester) {
                $this->tolak('Kelas ini bukan kelas pada semester aktif.');
            }

            if (strtolower($mahasiswa->status_mhs) !== 'aktif') {
                $this->tolak('Status mahasiswa tidak aktif.');
            }

            // Memakai KST pada semester aktif atau membuatnya jika ini pengambilan pertama.
            $krs = KartuStudi::firstOrCreate(
                [
                    'nim' => $mahasiswa->nim,
                    'id_semester' => $semester->id_semester,
                ],
                [
                    'tgl_pengisian' => now()->toDateString(),
                    'status_krs' => 'Aktif',
                ]
            );

            if (! $kelas->cekKetersediaanKuota()) {
                $this->tolak('Kursi kelas ' . $kelas->kode_kelas . ' sudah penuh.');
            }

            // Memuat kelas dan mata kuliah yang sudah ada di KST untuk semua pemeriksaan berikutnya.
            $kelasDiambil = KartuStudiDetail::with('kelasKuliah.mataKuliah')
                ->where('id_krs', $krs->id_krs)
                ->get()
                // Mengambil model kelas dari setiap baris detail KST.
                ->map(fn ($item) => $item->kelasKuliah);

            if ($kelasDiambil->contains('kode_mk', $kelas->kode_mk)) {
                $this->tolak('Mata kuliah ini sudah ada di Kartu Studi.');
            }

            foreach ($kelasDiambil as $kelasLain) {
                if ($kelas->cekBentrokJadwal($kelasLain)) {
                    $this->tolak(
                        'Jadwal bentrok dengan kelas ' . $kelasLain->kode_kelas
                        . ' (' . $kelasLain->hari . ' ' . $kelasLain->jam . ').'
                    );
                }
            }

            // Memakai SKS akademik untuk mengecek batas pengambilan mahasiswa.
            $totalSksa = $kelasDiambil->sum(fn ($item) => $item->mataKuliah->sks_akademik);

            if ($totalSksa + $kelas->mataKuliah->sks_akademik > $mahasiswa->batas_sks_maks) {
                $this->tolak('Total SKS melebihi batas maksimal ' . $mahasiswa->batas_sks_maks . ' sks.');
            }

            // Memilih riwayat KST mahasiswa terkait.
            $pernahDiambil = KartuStudiDetail::whereHas('kartuStudi', function ($query) use ($mahasiswa) {
                    $query->where('nim', $mahasiswa->nim);
                })
                // Mencocokkan kode mata kuliah kelas lama dan kelas pilihan.
                ->whereHas('kelasKuliah', function ($query) use ($kelas) {
                    $query->where('kode_mk', $kelas->kode_mk);
                })
                ->exists();

            // Menyimpan status U untuk pengulangan dan B untuk pengambilan pertama.
            return KartuStudiDetail::create([
                'id_krs' => $krs->id_krs,
                'id_kelas' => $kelas->id_kelas,
                'status_ambil' => $pernahDiambil ? 'U' : 'B',
            ]);
        });
    }

    // Menghapus detail KST jika belum memiliki nilai atau riwayat presensi.
    public function hapusKelas(KartuStudiDetail $detail)
    {
        if ($detail->nilai_huruf !== null || $detail->presensi()->exists()) {
            throw ValidationException::withMessages([
                'id_detail' => ['Kelas tidak dapat dihapus karena sudah memiliki nilai atau presensi.'],
            ]);
        }

        // Menghapus detail KST di dalam transaksi database.
        DB::transaction(function () use ($detail) {
            $detail->delete();
        });
    }

    // Mengubah alasan penolakan registrasi menjadi kesalahan validasi pada field id_kelas.
    private function tolak(string $pesan)
    {
        throw ValidationException::withMessages([
            'id_kelas' => [$pesan],
        ]);
    }
}
