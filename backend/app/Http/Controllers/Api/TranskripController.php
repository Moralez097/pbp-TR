<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\KartuStudiDetail;
use Illuminate\Http\Request;

class TranskripController extends Controller
{
    // Menggabungkan nilai lintas semester untuk menampilkan riwayat dan ringkasan transkrip.
    public function index(Request $request)
    {
        $mahasiswa = $request->user()->mahasiswa;

        $detail = KartuStudiDetail::with('kelasKuliah.mataKuliah', 'kartuStudi.semester')
            // Memilih riwayat nilai dari KST milik mahasiswa yang login.
            ->whereHas('kartuStudi', function ($query) use ($mahasiswa) {
                $query->where('nim', $mahasiswa->nim);
            })
            ->whereNotNull('nilai_huruf')
            ->get()
            // Mengurutkan riwayat berdasarkan tahun ajaran dan periode semester.
            ->sortBy(fn ($item) => $item->kartuStudi->semester->tahun_ajaran
                . '/' . $item->kartuStudi->semester->periode)
            ->values();

        // Membentuk baris transkrip dari detail nilai dan data semester.
        $data = $detail->map(function ($item) {
            $semester = $item->kartuStudi->semester;

            return [
                'kode' => $item->kelasKuliah->kode_kelas,
                'matakuliah' => $item->kelasKuliah->mataKuliah->nama_mk,
                'sks' => $item->kelasKuliah->mataKuliah->sks_akademik,
                'nilai' => $item->nilai_huruf,
                'ak' => $item->angka_kualitas,
                'tahun_ambil' => str_replace('/', '-', $semester->tahun_ajaran)
                    . '/' . $semester->periode,
            ];
        });

        $totalSks = $data->sum('sks');
        $totalAk = $data->sum('ak');

        return response()->json([
            'data' => $data,
            'total_sks' => $totalSks,
            'ipk' => $totalSks > 0 ? round($totalAk / $totalSks, 2) : 0,
        ]);
    }
}
