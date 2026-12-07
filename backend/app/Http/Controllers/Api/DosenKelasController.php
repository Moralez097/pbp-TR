<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\KartuStudiDetail;
use App\Models\KelasKuliah;
use App\Models\Presensi;
use App\Models\Semester;
use App\Services\NilaiService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class DosenKelasController extends Controller
{

    // Mengembalikan daftar kelas yang diampu pengguna Dosen.
    public function index(Request $request)
    {
        $dosen = $request->user()->dosen;
        $semester = Semester::aktif();

        $kelas = KelasKuliah::withCount('kartuStudiDetail')
            ->where('nid', $dosen->nid)
            ->where('id_semester', $semester->id_semester)
            ->orderBy('nama_kelas')
            ->get()
            // Membentuk ringkasan kelas dari model dan relasinya.
            ->map(function ($item) {
                return [
                    'id_kelas' => $item->id_kelas,
                    'kode' => $item->kode_kelas,
                    'nama_kelas' => $item->nama_kelas,
                    'hari' => $item->hari,
                    'jam' => $item->jam,
                    'ruang' => $item->ruang,
                    'jumlah_mahasiswa' => $item->kartu_studi_detail_count,
                    'rps_url' => $item->rps_url,
                ];
            });

        return response()->json([
            'data' => $kelas,
        ]);
    }

 
    // Memvalidasi file RPS lalu menyimpannya untuk kelas milik dosen yang login.
    public function uploadRps(Request $request, int $idKelas)
    {
        $validated = $request->validate([
            'rps' => ['required', 'file', 'mimes:pdf', 'max:5120'],
        ]);

        $kelas = $this->kelasMilikDosen($request, $idKelas);

        $disk = Storage::disk('public');
        $sebelumnya = $kelas->file_rps;
        $path = $request->file('rps')->store('rps', 'public');

        if ($path === false) {
            throw new \RuntimeException('RPS tidak dapat disimpan.');
        }

        try {
            $kelas->update(['file_rps' => $path]);
        } catch (\Throwable $error) {
            $disk->delete($path);
            throw $error;
        }

        if ($sebelumnya) {
            $disk->delete($sebelumnya);
        }

        return response()->json([
            'message' => 'RPS berhasil diunggah',
            'data' => $kelas,
        ]);
    }

    // Memuat peserta kelas milik dosen melalui layanan penilaian.
    public function mahasiswa(Request $request, int $idKelas, NilaiService $nilai)
    {
        $kelas = $this->kelasMilikDosen($request, $idKelas);

        return response()->json([
            'data' => $nilai->peserta($kelas),
        ]);
    }
    // Memvalidasi presensi dan menyimpan catatan peserta kelas dalam transaksi.
    public function presensi(Request $request, int $idKelas)
    {
        $validated = $request->validate([
            'pertemuan_ke' => ['required', 'integer', 'min:1'],
            'tanggal_pertemuan' => ['required', 'date'],
            'presensi' => ['required', 'array', 'min:1'],
            'presensi.*.id_detail' => ['required', 'integer'],
            'presensi.*.status_hadir' => ['required', 'in:Hadir,Izin,Sakit,Alpa'],
        ]);

        $kelas = $this->kelasMilikDosen($request, $idKelas);

        $idDetailKelas = KartuStudiDetail::where('id_kelas', $kelas->id_kelas)
            ->pluck('id_detail')
            ->all();

        // Mencatat presensi peserta yang sesuai sebagai satu transaksi.
        DB::transaction(function () use ($validated, $idDetailKelas) {
            foreach ($validated['presensi'] as $baris) {
                if (! in_array($baris['id_detail'], $idDetailKelas)) {
                    throw ValidationException::withMessages([
                        'presensi' => ['Ada mahasiswa yang bukan peserta kelas ini.'],
                    ]);
                }

                Presensi::updateOrCreate(
                    [
                        'id_detail' => $baris['id_detail'],
                        'pertemuan_ke' => $validated['pertemuan_ke'],
                    ],
                    [
                        'tanggal_pertemuan' => $validated['tanggal_pertemuan'],
                        'status_hadir' => $baris['status_hadir'],
                    ]
                );
            }
        });

        return response()->json([
            'message' => 'Presensi berhasil dicatat',
        ]);
    }

 
    // Memeriksa kepemilikan kelas sebelum menyimpan nilai peserta.
    public function inputNilai(Request $request, int $idDetail, NilaiService $nilai)
    {
        $validated = $request->validate([
            'nilai_huruf' => ['required', 'in:A,AB,B,BC,C,D,E'],
        ]);

        $dosen = $request->user()->dosen;

        // Membatasi pencarian detail KST pada kelas yang diampu dosen ini.
        $detail = KartuStudiDetail::whereHas('kelasKuliah', function ($query) use ($dosen) {
                $query->where('nid', $dosen->nid);
            })
            ->where('id_detail', $idDetail)
            ->firstOrFail();

        return response()->json([
            'message' => 'Nilai berhasil disimpan',
            'data' => $nilai->simpan($detail, $validated['nilai_huruf']),
        ]);
    }

    // Mengambil kelas berdasarkan idKelas dan identitas dosen dari sesi.
    private function kelasMilikDosen(Request $request, int $idKelas)
    {
        return KelasKuliah::where('nid', $request->user()->dosen->nid)
            ->where('id_kelas', $idKelas)
            ->firstOrFail();
    }
}

