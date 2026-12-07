<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Fakultas;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class AdminFakultasController extends Controller
{
    // Mengirim daftar fakultas untuk tabel Admin dan pilihan formulir.
    public function index()
    {
        $fakultas = Fakultas::withCount('programStudi')
            ->orderBy('nama_fakultas')
            ->get();

        return response()->json([
            'data' => $fakultas,
        ]);
    }

    // Memvalidasi dan menambahkan fakultas baru ke data master.
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama_fakultas' => ['required', 'string', 'max:255'],
        ]);

        $fakultas = Fakultas::create($validated);

        return response()->json([
            'message' => 'Fakultas berhasil ditambahkan',
            'data' => $fakultas,
        ], 201);
    }

    // Memvalidasi perubahan nama pada data fakultas.
    public function update(Request $request, Fakultas $fakultas)
    {
        $validated = $request->validate([
            'nama_fakultas' => ['required', 'string', 'max:255'],
        ]);

        $fakultas->update($validated);

        return response()->json([
            'message' => 'Fakultas berhasil diperbarui',
            'data' => $fakultas,
        ]);
    }

    // Menghapus fakultas yang dipilih setelah pemeriksaan relasi.
    public function destroy(Fakultas $fakultas)
    {
        if ($fakultas->programStudi()->exists()) {
            throw ValidationException::withMessages([
                'fakultas' => ['Fakultas masih memiliki program studi.'],
            ]);
        }

        $fakultas->delete();

        return response()->json([
            'message' => 'Fakultas berhasil dihapus',
        ]);
    }
}
