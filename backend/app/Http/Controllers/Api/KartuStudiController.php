<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\KartuStudi;
use App\Models\KartuStudiDetail;
use App\Models\Semester;
use App\Services\RegistrasiService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Barryvdh\DomPDF\Facade\Pdf;

class KartuStudiController extends Controller
{
    // Memuat daftar kelas KST dan total SKS untuk portal mahasiswa.
    public function index(Request $request)
    {
        $mahasiswa = $request->user()->mahasiswa;
        $semester = Semester::aktif();

        $krs = KartuStudi::where('nim', $mahasiswa->nim)
            ->where('id_semester', $semester->id_semester)
            ->first();

        if (! $krs) {
            return response()->json([
                'data' => [],
                'total_sksa' => 0,
                'total_sksb' => 0,
            ]);
        }

        $detail = $krs->detail()->with('kelasKuliah.mataKuliah')->get();

        // Menggabungkan detail KST dan informasi kelas untuk tabel.
        $data = $detail->map(function ($item) {
            $kelas = $item->kelasKuliah;

            return [
                'id_detail' => $item->id_detail,
                'kode' => $kelas->kode_kelas,
                'matakuliah' => $kelas->nama_kelas,
                'status_ambil' => $item->status_ambil,
                'sksa' => $kelas->mataKuliah->sks_akademik,
                'sksb' => $kelas->mataKuliah->sks_beban,
                'keterangan' => [
                    'kode_dosen' => $kelas->kode_pengampu,
                    'nama_dosen' => $kelas->nama_pengampu,
                    'ruang' => $kelas->ruang,
                    'hari' => $kelas->hari,
                    'jam' => $kelas->jam_singkat,
                ],
            ];
        });

        return response()->json([
            'data' => $data,
            'total_sksa' => $krs->hitungTotalSKSA(),
            'total_sksb' => $krs->hitungTotalSKSB(),
        ]);
    }

    // Memastikan detail KST milik mahasiswa sebelum meneruskan penghapusan ke layanan registrasi.
    public function destroy(Request $request, int $idDetail, RegistrasiService $registrasi)
    {
        $mahasiswa = $request->user()->mahasiswa;

        // Memastikan detail KST berasal dari mahasiswa yang sedang login.
        $detail = KartuStudiDetail::whereHas('kartuStudi', function ($query) use ($mahasiswa) {
                $query->where('nim', $mahasiswa->nim);
            })
            ->where('id_detail', $idDetail)
            ->firstOrFail();

        $registrasi->hapusKelas($detail);

        return response()->json([
            'message' => 'Kelas berhasil dihapus dari Kartu Studi',
        ]);
    }

    // Merender data KST sebagai PDF yang bisa diunduh.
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