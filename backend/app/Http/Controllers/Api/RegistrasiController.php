<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\KartuStudi;
use App\Models\KartuStudiDetail;
use App\Models\KelasKuliah;
use App\Models\MataKuliah;
use App\Models\ProgramStudi;
use App\Models\Semester;
use App\Services\RegistrasiService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RegistrasiController extends Controller
{

    // Mengambil mata kuliah yang membuka kelas pada semester aktif.
    public function matakuliah(Request $request)
    {
        $mahasiswa = $request->user()->mahasiswa;
        $semester = Semester::aktif();

        $prodiUmum = ProgramStudi::where('nama_prodi', 'Umum')
            ->value('id_prodi');

        $matakuliah = MataKuliah::whereIn('id_prodi', array_filter([
            $mahasiswa->id_prodi,
            $prodiUmum,
        ]))
            // Memilih mata kuliah dengan kelas pada semester aktif.
            ->whereHas('kelasKuliah', function ($query) use ($semester) {
                $query->where('id_semester', $semester->id_semester);
            })
            ->orderBy('kode_mk')
            ->get(['kode_mk', 'nama_mk', 'sks_akademik']);

        return response()->json([
            'data' => $matakuliah,
        ]);
    }

    // Mengambil pilihan kelas untuk kode mata kuliah yang diminta.
    public function kelas(string $kodeMK)
    {
        $semester = Semester::aktif();
        $matakuliah = MataKuliah::findOrFail($kodeMK);

        $kelas = KelasKuliah::withCount('kartuStudiDetail')
            ->where('kode_mk', $matakuliah->kode_mk)
            ->where('id_semester', $semester->id_semester)
            ->orderBy('nama_kelas')
            ->get();

        return response()->json([
            'data' => $kelas,
        ]);
    }

    // Meneruskan mahasiswa dari sesi dan id kelas tervalidasi ke layanan registrasi.
    public function store(Request $request, RegistrasiService $registrasi)
    {
        $validated = $request->validate([
            'id_kelas' => ['required', 'integer', 'exists:kelas_kuliah,id_kelas'],
        ]);

        $detail = $registrasi->tambahKelas(
            $request->user()->mahasiswa,
            $validated['id_kelas']
        );

        $detail->load('kelasKuliah.mataKuliah');

        return response()->json([
            'message' => 'Kelas berhasil ditambahkan ke Kartu Studi',
            'data' => $detail,
        ], 201);
    }
}