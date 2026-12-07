<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Semester;
use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\pdf;


class SemesterController extends Controller
{
    // Memuat pilihan semester dari riwayat KST mahasiswa.
    public function index(Request $request){
        $mahasiswa = $request->user()->mahasiswa;
        // Memilih semester berdasarkan KST milik mahasiswa yang sedang login.
        $semester = Semester::whereHas('kartuStudi', function ($query) use ($mahasiswa){
            $query->where('nim', $mahasiswa->nim);
        })->orderByDesc('tahun_ajaran')->orderByDesc('periode')->get();
        return response()->json([
            'data'=> $semester,
        ]);
    }
    // Menyiapkan PDF KST semester aktif; method ini tidak didaftarkan di routes/api.php.
    public function download(Request $request)
    {
        $mahasiswa = $request->user()->mahasiswa->load('programStudi');
        $semester = Semester::aktif();

        $krs = KartuStudi::where('nim', $mahasiswa->nim)
            ->where('id_semester', $semester->id_semester)
            ->firstOrFail();

        $detail = $krs->detail()
            ->with('kelasKuliah.mataKuliah')
            ->get();

        return Pdf::loadView('pdf.kartu-studi', [
                'mahasiswa' => $mahasiswa,
                'semester' => $semester,
                'detail' => $detail,
                'totalSksa' => $krs->hitungTotalSKSA(),
                'totalSksb' => $krs->hitungTotalSKSB(),
            ])
            ->download('kartu-studi-' . $mahasiswa->nim . '.pdf');
    }
}
