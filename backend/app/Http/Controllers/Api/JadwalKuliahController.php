<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\KartuStudi;
use App\Models\KartuStudiDetail;
use App\Models\Semester;
use Illuminate\Http\Request;

class JadwalKuliahController extends Controller
{
    // Menyusun jadwal dari detail KST mahasiswa beserta ringkasan kehadiran.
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
            ]);
        }

        $detail = $krs->detail()
            ->with('kelasKuliah.mataKuliah')
            ->withCount([
                'presensi',
                // Menghitung hanya catatan yang memenuhi kondisi hadir.
                'presensi as hadir_count' => function ($query) {
                    $query->where('status_hadir', 'Hadir');
                },
            ])
            ->get();

        // Menyatukan jadwal kelas dan statistik kehadiran menjadi satu baris.
        $data = $detail->map(function ($item) {
            $kelas = $item->kelasKuliah;

            return [
                'id_detail' => $item->id_detail,
                'kode' => $kelas->kode_kelas,
                'matakuliah' => $kelas->nama_kelas,
                'kode_dosen' => $kelas->kode_pengampu,
                'nama_dosen' => $kelas->nama_pengampu,
                'hari' => $kelas->hari,
                'jam' => $kelas->jam_singkat,
                'ruang' => $kelas->ruang,
                'hadir' => $item->hadir_count,
                'pertemuan' => $item->presensi_count,
                'rps_url' => $kelas->rps_url,
            ];
        });

        return response()->json([
            'data' => $data,
        ]);
    }

    // Mengambil riwayat presensi setelah memastikan detail KST milik mahasiswa yang login.
    public function presensi(Request $request, int $idDetail)
    {
        $mahasiswa = $request->user()->mahasiswa;

        // Membatasi pencarian detail presensi pada KST milik mahasiswa.
        $detail = KartuStudiDetail::whereHas('kartuStudi', function ($query) use ($mahasiswa) {
                $query->where('nim', $mahasiswa->nim);
            })
            ->where('id_detail', $idDetail)
            ->firstOrFail();

        $presensi = $detail->presensi()
            ->orderBy('pertemuan_ke')
            ->get();

        return response()->json([
            'data' => $presensi,
        ]);
    }
}

