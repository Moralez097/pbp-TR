<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Dosen;
use App\Models\Mahasiswa;
use App\Models\ProgramStudi;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class AdminProgramStudiController extends Controller
{
    // Mengambil data program studi beserta fakultas yang menaunginya.
    public function index()
    {
        $prodi = ProgramStudi::with('fakultas:id_fakultas,nama_fakultas')
            ->orderBy('nama_prodi')
            ->get();

        return response()->json([
            'data' => $prodi,
        ]);
    }

    // Menambahkan program studi setelah referensi fakultas dan input lolos validasi.
    public function store(Request $request)
    {
        $validated = $request->validate([
            'id_fakultas' => ['required', 'integer', 'exists:fakultas,id_fakultas'],
            'nama_prodi' => ['required', 'string', 'max:255'],
            'jenjang' => ['required', 'string', 'max:10'],
        ]);

        $prodi = ProgramStudi::create($validated);

        return response()->json([
            'message' => 'Program studi berhasil ditambahkan',
            'data' => $prodi,
        ], 201);
    }

    // Memperbarui data program studi dan rujukan fakultasnya.
    public function update(Request $request, ProgramStudi $programStudi)
    {
        $validated = $request->validate([
            'id_fakultas' => ['required', 'integer', 'exists:fakultas,id_fakultas'],
            'nama_prodi' => ['required', 'string', 'max:255'],
            'jenjang' => ['required', 'string', 'max:10'],
        ]);

        $programStudi->update($validated);

        return response()->json([
            'message' => 'Program studi berhasil diperbarui',
            'data' => $programStudi,
        ]);
    }

    // Menghapus program studi yang dipilih setelah memeriksa pemakaian datanya.
    public function destroy(ProgramStudi $programStudi)
    {
        $masihDipakai = $programStudi->mataKuliah()->exists()
            || Mahasiswa::where('id_prodi', $programStudi->id_prodi)->exists()
            || Dosen::where('id_prodi', $programStudi->id_prodi)->exists();

        if ($masihDipakai) {
            throw ValidationException::withMessages([
                'program_studi' => ['Program studi masih dipakai oleh mata kuliah, mahasiswa, atau dosen.'],
            ]);
        }

        $programStudi->delete();

        return response()->json([
            'message' => 'Program studi berhasil dihapus',
        ]);
    }
}

