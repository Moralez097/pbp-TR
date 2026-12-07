<?php

namespace App\Services;

use App\Models\KartuStudiDetail;
use App\Models\KelasKuliah;
use Illuminate\Validation\ValidationException;

class NilaiService
{
    // Memastikan nilai huruf dikenal, menyimpannya pada detail KST, lalu mengembalikan data kelas terkait.
    public function simpan(KartuStudiDetail $detail, string $nilaiHuruf)
    {
        if (! array_key_exists($nilaiHuruf, KartuStudiDetail::BOBOT)) {
            throw ValidationException::withMessages([
                'nilai_huruf' => ['Nilai tidak valid.'],
            ]);
        }

        $detail->nilai_huruf = $nilaiHuruf;
        $detail->save();

        return $detail->load('kelasKuliah.mataKuliah');
    }

    // Daftar peserta kelas beserta nilainya (dipakai halaman dosen dan admin)
    public function peserta(KelasKuliah $kelas)
    {
        return KartuStudiDetail::with(['kartuStudi.mahasiswa:nim,nama', 'kelasKuliah.mataKuliah'])
            ->withCount('presensi')
            ->where('id_kelas', $kelas->id_kelas)
            ->get()
            // Menyiapkan baris peserta dari detail KST dan relasi yang telah dimuat.
            ->map(function ($item) {
                return [
                    'id_detail' => $item->id_detail,
                    'nim' => $item->kartuStudi->mahasiswa->nim,
                    'nama' => $item->kartuStudi->mahasiswa->nama,
                    'status_ambil' => $item->status_ambil,
                    'nilai_huruf' => $item->nilai_huruf,
                    'bobot' => $item->bobot,
                    'angka_kualitas' => $item->angka_kualitas,
                    'jumlah_presensi' => $item->presensi_count,
                ];
            });
    }
}
