<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Dosen;
use App\Models\KelasKuliah;
use App\Models\MataKuliah;
use App\Models\Semester;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class AdminKelasKuliahController extends Controller
{
    // Mengirim kelas beserta data terkait untuk tabel dan filter semester.
    public function index(Request $request)
    {
        $validated = $request->validate([
            'id_semester' => ['nullable', 'integer', 'exists:semester,id_semester'],
        ]);

        $idSemester = $validated['id_semester'] ?? Semester::aktif()->id_semester;

        $kelas = KelasKuliah::with(['mataKuliah:kode_mk,nama_mk', 'dosen:nid,nama'])
            ->withCount('kartuStudiDetail')
            ->where('id_semester', $idSemester)
            ->orderBy('nama_kelas')
            ->get();

        return response()->json([
            'data' => $kelas,
        ]);
    }

    // Data dropdown untuk form tambah dan ubah kelas
    public function opsi()
    {
        return response()->json([
            'data' => [
                'dosen' => Dosen::orderBy('nama')->get(['nid', 'nama']),
                'mata_kuliah' => MataKuliah::orderBy('kode_mk')->get(['kode_mk', 'nama_mk']),
                'semester' => Semester::orderByDesc('tahun_ajaran')->orderByDesc('periode')->get(),
            ],
        ]);
    }

    // Memeriksa jadwal dan duplikasi sebelum memasukkan kelas ke database.
    public function store(Request $request)
    {
        $validated = $request->validate($this->aturan());

        $this->cekJam($validated['jam']);
        $this->cekDuplikat($validated);

        $kelas = KelasKuliah::create($validated);

        return response()->json([
            'message' => 'Kelas berhasil ditambahkan',
            'data' => $kelas,
        ], 201);
    }

    // Memvalidasi perubahan kelas dengan mengecualikan baris yang sedang diedit saat cek duplikasi.
    public function update(Request $request, KelasKuliah $kelasKuliah)
    {
        $validated = $request->validate($this->aturan());

        $this->cekJam($validated['jam']);
        $this->cekDuplikat($validated, $kelasKuliah);

        $jumlahPeserta = $kelasKuliah->kartuStudiDetail()->count();

        if ($validated['kapasitas'] < $jumlahPeserta) {
            throw ValidationException::withMessages([
                'kapasitas' => ['Kapasitas tidak boleh lebih kecil dari jumlah peserta (' . $jumlahPeserta . ').'],
            ]);
        }

        $dosen = Dosen::findOrFail($validated['nid']);

        $kelasKuliah->update($validated + [
            'kode_pengampu' => $dosen->nid,
            'nama_pengampu' => $dosen->nama,
        ]);

        return response()->json([
            'message' => 'Kelas berhasil diperbarui',
            'data' => $kelasKuliah,
        ]);
    }

    // Menghapus kelas setelah memeriksa penggunaan datanya.
    public function destroy(KelasKuliah $kelasKuliah)
    {
        if ($kelasKuliah->kartuStudiDetail()->exists()) {
            throw ValidationException::withMessages([
                'kelas' => ['Kelas sudah memiliki peserta dan tidak dapat dihapus.'],
            ]);
        }

        if ($kelasKuliah->file_rps) {
            Storage::disk('public')->delete($kelasKuliah->file_rps);
        }

        $kelasKuliah->delete();

        return response()->json([
            'message' => 'Kelas berhasil dihapus',
        ]);
    }

    // Membagikan aturan validasi formulir antara tambah dan ubah kelas.
    private function aturan()
    {
        return [
            'kode_mk' => ['required', 'string', 'exists:mata_kuliah,kode_mk'],
            'nid' => ['required', 'string', 'exists:dosen,nid'],
            'id_semester' => ['required', 'integer', 'exists:semester,id_semester'],
            'nama_kelas' => ['required', 'string', 'max:255'],
            'hari' => ['required', 'in:Senin,Selasa,Rabu,Kamis,Jumat,Sabtu'],
            'jam' => ['required', 'regex:/^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$/'],
            'ruang' => ['required', 'string', 'max:50'],
            'kapasitas' => ['required', 'integer', 'min:1'],
        ];
    }

    // Jam selesai harus setelah jam mulai (format HH:MM bisa dibandingkan sebagai teks)
    private function cekJam(string $jam)
    {
        [$mulai, $selesai] = explode('-', $jam);

        if ($mulai >= $selesai) {
            throw ValidationException::withMessages([
                'jam' => ['Jam selesai harus setelah jam mulai.'],
            ]);
        }
    }

    // Nama kelas tidak boleh kembar di semester yang sama
    private function cekDuplikat(array $data, ?KelasKuliah $kecuali = null)
    {
        $kembar = KelasKuliah::where('id_semester', $data['id_semester'])
            ->where('nama_kelas', $data['nama_kelas'])
            // Mengecualikan id kelas yang diedit dari pemeriksaan duplikasi.
            ->when($kecuali, function ($query) use ($kecuali) {
                $query->where('id_kelas', '!=', $kecuali->id_kelas);
            })
            ->exists();

        if ($kembar) {
            throw ValidationException::withMessages([
                'nama_kelas' => ['Nama kelas sudah dipakai pada semester ini.'],
            ]);
        }
    }
}

