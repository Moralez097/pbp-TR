<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\KartuStudiDetail;
use App\Models\Tugas;
use App\Services\TugasService;
use Illuminate\Http\Request;

class AdminTugasController extends Controller
{
    // Memuat tugas beserta informasi kelas dan jumlah pengumpulan.
    public function index(Request $request)
    {
        $validated = $request->validate([
            'id_kelas' => ['nullable', 'integer', 'exists:kelas_kuliah,id_kelas'],
        ]);

        $tugas = Tugas::with('kelasKuliah')
            ->withCount('pengumpulan')
            // Memfilter tugas berdasarkan kelas yang dipilih.
            ->when(! empty($validated['id_kelas']), function ($query) use ($validated) {
                $query->where('id_kelas', $validated['id_kelas']);
            })
            ->orderByDesc('batas_pengumpulan')
            ->get()
            // Menyiapkan baris tugas dan informasi terkait untuk tabel.
            ->map(function ($item) {
                return [
                    'id_tugas' => $item->id_tugas,
                    'id_kelas' => $item->id_kelas,
                    'kode_kelas' => $item->kelasKuliah->kode_kelas,
                    'nama_kelas' => $item->kelasKuliah->nama_kelas,
                    'judul' => $item->judul,
                    'deskripsi' => $item->deskripsi,
                    'batas_pengumpulan' => $item->batas_pengumpulan,
                    'jumlah_pengumpulan' => $item->pengumpulan_count,
                ];
            });

        return response()->json([
            'data' => $tugas,
        ]);
    }

    // Membuat tugas kelas dengan isi dan tenggat yang lolos validasi.
    public function store(Request $request)
    {
        $validated = $request->validate([
            'id_kelas' => ['required', 'integer', 'exists:kelas_kuliah,id_kelas'],
            'judul' => ['required', 'string', 'max:255'],
            'deskripsi' => ['nullable', 'string'],
            'batas_pengumpulan' => ['required', 'date', 'after:now'],
        ]);

        $tugas = Tugas::create($validated);

        return response()->json([
            'message' => 'Tugas berhasil dibuat',
            'data' => $tugas,
        ], 201);
    }

    // Memperbarui isi atau tenggat tugas yang dipilih.
    public function update(Request $request, Tugas $tugas)
    {
        $validated = $request->validate([
            'judul' => ['required', 'string', 'max:255'],
            'deskripsi' => ['nullable', 'string'],
            'batas_pengumpulan' => ['required', 'date'],
        ]);

        $tugas->update($validated);

        return response()->json([
            'message' => 'Tugas berhasil diperbarui',
            'data' => $tugas,
        ]);
    }

    // Menghapus tugas yang dipilih melalui endpoint Admin.
    public function destroy(Tugas $tugas)
    {
        $tugas->delete();

        return response()->json([
            'message' => 'Tugas berhasil dihapus',
        ]);
    }

    // Menggabungkan peserta kelas dan catatan pengumpulan untuk tampilan Admin.
    public function peserta(Tugas $tugas)
    {
        $pengumpulan = $tugas->pengumpulan()
            ->get()
            ->keyBy('id_detail');

        $peserta = KartuStudiDetail::with('kartuStudi.mahasiswa:nim,nama')
            ->where('id_kelas', $tugas->id_kelas)
            ->get()
            // Mencocokkan setiap peserta dengan catatan jawabannya.
            ->map(function ($item) use ($pengumpulan) {
                $kumpul = $pengumpulan->get($item->id_detail);

                return [
                    'id_detail' => $item->id_detail,
                    'nim' => $item->kartuStudi->mahasiswa->nim,
                    'nama' => $item->kartuStudi->mahasiswa->nama,
                    'status' => $kumpul ? 'Sudah Dikumpulkan' : 'Belum Dikumpulkan',
                    'tanggal_kumpul' => $kumpul?->tanggal_kumpul,
                    'jawaban' => $kumpul?->jawaban,
                ];
            });

        return response()->json([
            'tugas' => $tugas,
            'data' => $peserta,
        ]);
    }

    // Meneruskan catatan pengumpulan peserta ke layanan tugas untuk diperiksa dan disimpan.
    public function pengumpulan(Request $request, Tugas $tugas, TugasService $service)
    {
        $validated = $request->validate([
            'id_detail' => ['required', 'integer', 'exists:kartu_studi_detail,id_detail'],
            'jawaban' => ['nullable', 'string'],
        ]);

        $detail = KartuStudiDetail::findOrFail($validated['id_detail']);

        $pengumpulan = $service->kumpulkan($tugas, $detail, $validated['jawaban'] ?? null);

        return response()->json([
            'message' => 'Pengumpulan tugas berhasil dicatat',
            'data' => $pengumpulan,
        ], 201);
    }
}
