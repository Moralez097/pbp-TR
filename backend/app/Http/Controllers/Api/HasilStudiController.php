<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\KartuStudiDetail;
use App\Models\Semester;
use Illuminate\Http\Request;

class HasilStudiController extends Controller
{
    // Menyusun nilai dan ringkasan capaian mahasiswa untuk semester yang dipilih.
    public function index(Request $request)
    {
        $validated = $request->validate([
            'id_semester' => ['nullable', 'integer', 'exists:semester,id_semester'],
        ]);

        $mahasiswa = $request->user()->mahasiswa;

        if (! empty($validated['id_semester'])) {
            $semester = Semester::findOrFail($validated['id_semester']);
        } else {
            // Mencari semester yang memiliki KST mahasiswa terkait.
            $semester = Semester::whereHas('kartuStudi', function ($query) use ($mahasiswa) {
                    $query->where('nim', $mahasiswa->nim)
                        // Membatasi pencarian semester pada KST yang memiliki nilai.
                        ->whereHas('detail', function ($detail) {
                            $detail->whereNotNull('nilai_huruf');
                        });
                })
                ->orderByDesc('tahun_ajaran')
                ->orderByDesc('periode')
                ->first();
        }

        if (! $semester) {
            return response()->json([
                'semester' => null,
                'data' => [],
                'total_sks' => 0,
                'total_ak' => 0,
                'ipsem' => 0,
            ]);
        }

        $detail = KartuStudiDetail::with('kelasKuliah.mataKuliah')
            // Memastikan detail yang dipilih berasal dari mahasiswa dan semester terkait.
            ->whereHas('kartuStudi', function ($query) use ($mahasiswa, $semester) {
                $query->where('nim', $mahasiswa->nim)
                    ->where('id_semester', $semester->id_semester);
            })
            ->get();

        // Membentuk baris hasil studi dari detail dan mata kuliah terkait.
        $data = $detail->map(function ($item) {
            $kelas = $item->kelasKuliah;

            return [
                'kode' => $kelas->kode_kelas,
                'matakuliah' => $kelas->nama_kelas,
                'status_ambil' => $item->status_ambil,
                'sks' => $kelas->mataKuliah->sks_akademik,
                'nilai' => $item->nilai_huruf ?? '-',
                'ak' => $item->angka_kualitas,
            ];
        });

        $dinilai = $detail->whereNotNull('nilai_huruf');

        // Menjumlahkan SKS dari mata kuliah yang sudah mendapat nilai.
        $totalSks = $dinilai->sum(fn ($item) => $item->kelasKuliah->mataKuliah->sks_akademik);
        $totalAk = $dinilai->sum('angka_kualitas');

        return response()->json([
            'semester' => $semester,
            'data' => $data,
            'total_sks' => $totalSks,
            'total_ak' => (float) $totalAk,
            'ipsem' => $totalSks > 0 ? round($totalAk / $totalSks, 2) : 0,
        ]);
    }
}
