<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\KartuStudi;
use App\Models\KartuStudiDetail;
use App\Models\Mahasiswa;
use App\Models\Semester;
use App\Services\RegistrasiService;
use Illuminate\Http\Request;

class AdminKstController extends Controller
{
    // Menyusun daftar KST dan detail kelas untuk tampilan pengelolaan Admin.
    public function index(Request $request)
    {
        $validated = $request->validate([
            'nim' => ['required', 'string', 'exists:mahasiswa,nim'],
            'id_semester' => ['nullable', 'integer', 'exists:semester,id_semester'],
        ]);

        $mahasiswa = Mahasiswa::with('programStudi:id_prodi,nama_prodi')
            ->findOrFail($validated['nim']);

        $semester = ! empty($validated['id_semester'])
            ? Semester::findOrFail($validated['id_semester'])
            : Semester::aktif();

        $krs = KartuStudi::where('nim', $mahasiswa->nim)
            ->where('id_semester', $semester->id_semester)
            ->first();

        $data = collect();

        if ($krs) {
            $data = $krs->detail()
                ->with('kelasKuliah.mataKuliah')
                ->get()
                // Menyiapkan ringkasan KST dan detail kelas untuk respons tabel.
                ->map(function ($item) {
                    $kelas = $item->kelasKuliah;

                    return [
                        'id_detail' => $item->id_detail,
                        'kode' => $kelas->kode_kelas,
                        'matakuliah' => $kelas->nama_kelas,
                        'status_ambil' => $item->status_ambil,
                        'sks' => $kelas->mataKuliah->sks_akademik,
                        'hari' => $kelas->hari,
                        'jam' => $kelas->jam,
                        'ruang' => $kelas->ruang,
                        'nilai_huruf' => $item->nilai_huruf,
                    ];
                });
        }

        return response()->json([
            'mahasiswa' => [
                'nim' => $mahasiswa->nim,
                'nama' => $mahasiswa->nama,
                'prodi' => $mahasiswa->programStudi->nama_prodi,
                'batas_sks_maks' => $mahasiswa->batas_sks_maks,
            ],
            'semester' => $semester,
            'data' => $data,
            'total_sksa' => $krs ? $krs->hitungTotalSKSA() : 0,
            'total_sksb' => $krs ? $krs->hitungTotalSKSB() : 0,
        ]);
    }

    // Meneruskan pilihan mahasiswa dan kelas ke aturan registrasi yang juga dipakai portal mahasiswa.
    public function store(Request $request, RegistrasiService $registrasi)
    {
        $validated = $request->validate([
            'nim' => ['required', 'string', 'exists:mahasiswa,nim'],
            'id_kelas' => ['required', 'integer', 'exists:kelas_kuliah,id_kelas'],
        ]);

        $mahasiswa = Mahasiswa::findOrFail($validated['nim']);

        $detail = $registrasi->tambahKelas($mahasiswa, $validated['id_kelas']);

        $detail->load('kelasKuliah.mataKuliah');

        return response()->json([
            'message' => 'Kelas berhasil ditambahkan ke KST ' . $mahasiswa->nama,
            'data' => $detail,
        ], 201);
    }

    // Meminta layanan registrasi menghapus detail kelas berdasarkan idDetail.
    public function destroy(int $idDetail, RegistrasiService $registrasi)
    {
        $detail = KartuStudiDetail::findOrFail($idDetail);

        $registrasi->hapusKelas($detail);

        return response()->json([
            'message' => 'Kelas berhasil dihapus dari KST',
        ]);
    }
}
