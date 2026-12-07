<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\KartuStudiDetail;
use App\Models\KelasKuliah;
use App\Services\NilaiService;
use Illuminate\Http\Request;

class AdminNilaiController extends Controller
{
    // Menampilkan data kelas atau peserta untuk pengelolaan nilai Admin.
    public function index(Request $request, NilaiService $nilai)
    {
        $validated = $request->validate([
            'id_kelas' => ['required', 'integer', 'exists:kelas_kuliah,id_kelas'],
        ]);

        $kelas = KelasKuliah::with(['mataKuliah', 'semester'])
            ->findOrFail($validated['id_kelas']);

        return response()->json([
            'kelas' => [
                'id_kelas' => $kelas->id_kelas,
                'kode_kelas' => $kelas->kode_kelas,
                'nama_kelas' => $kelas->nama_kelas,
                'sks' => $kelas->mataKuliah->sks_akademik,
                'tahun_ajaran' => $kelas->semester->tahun_ajaran,
                'periode' => $kelas->semester->periode,
            ],
            'data' => $nilai->peserta($kelas),
        ]);
    }

    // Meneruskan nilai huruf tervalidasi dan detail KST ke layanan penilaian.
    public function update(Request $request, int $idDetail, NilaiService $nilai)
    {
        $validated = $request->validate([
            'nilai_huruf' => ['required', 'in:A,AB,B,BC,C,D,E'],
        ]);

        $detail = KartuStudiDetail::findOrFail($idDetail);

        return response()->json([
            'message' => 'Nilai berhasil disimpan',
            'data' => $nilai->simpan($detail, $validated['nilai_huruf']),
        ]);
    }
}
