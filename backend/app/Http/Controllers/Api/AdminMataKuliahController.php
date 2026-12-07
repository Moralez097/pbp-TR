<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MataKuliah;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class AdminMataKuliahController extends Controller
{
    // Memuat daftar mata kuliah bersama program studi untuk tabel Admin.
    public function index()
    {
        $matakuliah = MataKuliah::with('programStudi:id_prodi,nama_prodi')
            ->withCount('kelasKuliah')
            ->orderBy('kode_mk')
            ->get();

        return response()->json([
            'data' => $matakuliah,
        ]);
    }

    // Memvalidasi data akademik sebelum membuat mata kuliah baru.
    public function store(Request $request)
    {
        $validated = $request->validate([
            'kode_mk' => ['required', 'string', 'max:20', 'unique:mata_kuliah,kode_mk'],
            'id_prodi' => ['required', 'integer', 'exists:program_studi,id_prodi'],
            'nama_mk' => ['required', 'string', 'max:255'],
            'sks_akademik' => ['required', 'integer', 'min:0', 'max:6'],
            'sks_beban' => ['required', 'integer', 'min:0', 'max:8'],
        ]);

        $matakuliah = MataKuliah::create($validated);

        return response()->json([
            'message' => 'Mata kuliah berhasil ditambahkan',
            'data' => $matakuliah,
        ], 201);
    }

    // Memperbarui atribut mata kuliah yang dipilih berdasarkan data yang lolos validasi.
    public function update(Request $request, MataKuliah $mataKuliah)
    {
        $validated = $request->validate([
            'id_prodi' => ['required', 'integer', 'exists:program_studi,id_prodi'],
            'nama_mk' => ['required', 'string', 'max:255'],
            'sks_akademik' => ['required', 'integer', 'min:0', 'max:6'],
            'sks_beban' => ['required', 'integer', 'min:0', 'max:8'],
        ]);

        $mataKuliah->update($validated);

        return response()->json([
            'message' => 'Mata kuliah berhasil diperbarui',
            'data' => $mataKuliah,
        ]);
    }

    // Menghapus mata kuliah setelah memeriksa pemakaian data terkait.
    public function destroy(MataKuliah $mataKuliah)
    {
        if ($mataKuliah->kelasKuliah()->exists()) {
            throw ValidationException::withMessages([
                'kode_mk' => ['Mata kuliah masih memiliki kelas.'],
            ]);
        }

        $mataKuliah->delete();

        return response()->json([
            'message' => 'Mata kuliah berhasil dihapus',
        ]);
    }
}

