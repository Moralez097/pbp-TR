<?php

namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Semester;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class AdminSemesterController extends Controller
{
    // Menampilkan daftar semester sebagai data master dan referensi filter.
    public function index()
    {
        $semester = Semester::orderByDesc('tahun_ajaran')
            ->orderByDesc('periode')
            ->get();

        return response()->json([
            'data' => $semester,
        ]);
    }

    // Membuat semester dari data periode dan tahun ajaran yang valid.
    public function store(Request $request)
    {
        $validated = $request->validate([
            'tahun_ajaran' => ['required', 'string', 'regex:/^\d{4}\/\d{4}$/'],
            'periode' => ['required', 'integer', 'in:1,2,3'],
        ]);

        $sudahAda = Semester::where('tahun_ajaran', $validated['tahun_ajaran'])
            ->where('periode', $validated['periode'])
            ->exists();

        if ($sudahAda) {
            throw ValidationException::withMessages([
                'periode' => ['Semester tersebut sudah ada.'],
            ]);
        }

        $semester = Semester::create([
            'tahun_ajaran' => $validated['tahun_ajaran'],
            'periode' => $validated['periode'],
            'is_aktif' => false,
        ]);

        return response()->json([
            'message' => 'Semester berhasil dibuat',
            'data' => $semester,
        ], 201);
    }
    // Memperbarui informasi semester setelah validasi.
    public function update(Request $request, Semester $semester)
    {
        $validated = $request->validate([
            'tahun_ajaran' => ['required', 'string', 'regex:/^\d{4}\/\d{4}$/'],
            'periode' => ['required', 'integer', 'in:1,2,3'],
        ]);

        $kembar = Semester::where('tahun_ajaran', $validated['tahun_ajaran'])
            ->where('periode', $validated['periode'])
            ->where('id_semester', '!=', $semester->id_semester)
            ->exists();

        if ($kembar) {
            throw ValidationException::withMessages([
                'periode' => ['Semester tersebut sudah ada.'],
            ]);
        }

        $semester->update($validated);

        return response()->json([
            'message' => 'Semester berhasil diperbarui',
            'data' => $semester,
        ]);
    }

    // Menghapus semester setelah pemeriksaan status dan ketergantungan data.
    public function destroy(Semester $semester)
    {
        if ($semester->is_aktif) {
            throw ValidationException::withMessages([
                'semester' => ['Semester aktif tidak dapat dihapus.'],
            ]);
        }

        $dipakai = $semester->kelasKuliah()->exists()
            || $semester->kartuStudi()->exists()
            || $semester->tagihan()->exists();

        if ($dipakai) {
            throw ValidationException::withMessages([
                'semester' => ['Semester sudah dipakai oleh kelas, KST, atau tagihan.'],
            ]);
        }

        $semester->delete();

        return response()->json([
            'message' => 'Semester berhasil dihapus',
        ]);
    }


    // Menjadikan semester pilihan sebagai periode aktif untuk proses akademik.
    public function aktifkan(Semester $semester)
    {
        $semester->aktifkanSemester();

        return response()->json([
            'message' => 'Semester ' . $semester->tahun_ajaran . ' periode ' . $semester->periode . ' sekarang aktif',
            'data' => $semester->fresh(),
        ]);
    }
}
