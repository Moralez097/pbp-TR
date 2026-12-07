<?php

namespace App\Services;

use App\Models\KartuStudiDetail;
use App\Models\PengumpulanTugas;
use App\Models\Tugas;
use Illuminate\Validation\ValidationException;

class TugasService
{
    // Mencatat atau memperbarui jawaban tugas untuk detail KST yang sesuai selama tenggat belum lewat.
    public function kumpulkan(Tugas $tugas, KartuStudiDetail $detail, ?string $jawaban)
    {
        if ($detail->id_kelas != $tugas->id_kelas) {
            throw ValidationException::withMessages([
                'id_tugas' => ['Mahasiswa bukan peserta kelas ini.'],
            ]);
        }

        if (now()->greaterThan($tugas->batas_pengumpulan)) {
            throw ValidationException::withMessages([
                'id_tugas' => ['Batas pengumpulan sudah lewat.'],
            ]);
        }

        // Pasangan tugas dan detail KST menentukan satu catatan pengumpulan yang diperbarui.
        return PengumpulanTugas::updateOrCreate(
            [
                'id_tugas' => $tugas->id_tugas,
                'id_detail' => $detail->id_detail,
            ],
            [
                'tanggal_kumpul' => now(),
                'jawaban' => $jawaban,
            ]
        );
    }
}
