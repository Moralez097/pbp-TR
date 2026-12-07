<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\KartuStudiDetail;
use App\Models\PengumpulanTugas;
use App\Models\Semester;
use App\Models\Tugas;
use App\Services\TugasService;
use Illuminate\Http\Request;

class TugasController extends Controller
{
    // Menggabungkan tugas kelas yang diambil mahasiswa dengan riwayat pengumpulannya.
    public function index(Request $request)
    {
        $mahasiswa = $request->user()->mahasiswa;
        $semester = Semester::aktif();

        // Memilih detail kelas mahasiswa untuk semester aktif.
        $detailPerKelas = KartuStudiDetail::whereHas('kartuStudi', function ($query) use ($mahasiswa, $semester) {
                $query->where('nim', $mahasiswa->nim)
                    ->where('id_semester', $semester->id_semester);
            })
            ->pluck('id_detail', 'id_kelas');

        $pengumpulan = PengumpulanTugas::whereIn('id_detail', $detailPerKelas->values())
            ->get()
            // Membuat indeks pengumpulan berdasarkan gabungan id tugas dan id detail peserta.
            ->keyBy(fn ($item) => $item->id_tugas . '-' . $item->id_detail);

        $tugas = Tugas::with('kelasKuliah')
            ->whereIn('id_kelas', $detailPerKelas->keys())
            ->orderBy('batas_pengumpulan')
            ->get()
            // Mencocokkan setiap tugas dengan detail peserta dan pengumpulannya.
            ->map(function ($item) use ($detailPerKelas, $pengumpulan) {
                $idDetail = $detailPerKelas[$item->id_kelas];
                $kumpul = $pengumpulan->get($item->id_tugas . '-' . $idDetail);

                return [
                    'id_tugas' => $item->id_tugas,
                    'kode_kelas' => $item->kelasKuliah->kode_kelas,
                    'nama_kelas' => $item->kelasKuliah->nama_kelas,
                    'judul' => $item->judul,
                    'deskripsi' => $item->deskripsi,
                    'batas_pengumpulan' => $item->batas_pengumpulan,
                    'status' => $kumpul ? 'Sudah Dikumpulkan' : 'Belum Dikumpulkan',
                    'jawaban' => $kumpul?->jawaban,
                ];
            });

        return response()->json([
            'data' => $tugas,
        ]);
    }

    // Memastikan mahasiswa peserta kelas sebelum meneruskan jawaban ke layanan tugas.
    public function kumpul(Request $request, Tugas $tugas, TugasService $service)
    {
        $validated = $request->validate([
            'jawaban' => ['required', 'string'],
        ]);

        $mahasiswa = $request->user()->mahasiswa;

        // Memastikan pencarian peserta terbatas pada KST milik mahasiswa.
        $detail = KartuStudiDetail::whereHas('kartuStudi', function ($query) use ($mahasiswa) {
                $query->where('nim', $mahasiswa->nim);
            })
            ->where('id_kelas', $tugas->id_kelas)
            ->firstOrFail();

        $pengumpulan = $service->kumpulkan($tugas, $detail, $validated['jawaban']);

        return response()->json([
            'message' => 'Tugas berhasil dikumpulkan',
            'data' => $pengumpulan,
        ], 201);
    }
}
