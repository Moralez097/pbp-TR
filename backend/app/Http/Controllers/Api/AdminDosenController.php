<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Dosen;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AdminDosenController extends Controller
{
    // Memuat daftar dosen dan akun terkait dengan penyaringan pencarian bila diisi.
    public function index(Request $request)
    {
        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
        ]);

        $dosen = Dosen::with([
                'programStudi:id_prodi,nama_prodi',
                'user:id_user,is_aktif',
            ])
            // Menerapkan filter hanya saat kata kunci diberikan.
            ->when(! empty($validated['q']), function ($query) use ($validated) {
                // Mengelompokkan alternatif pencarian agar kondisi lain tetap berlaku.
                $query->where(function ($cari) use ($validated) {
                    $cari->where('nid', 'like', '%' . $validated['q'] . '%')
                        ->orWhere('nama', 'like', '%' . $validated['q'] . '%');
                });
            })
            ->orderBy('nama')
            ->get();

        return response()->json([
            'data' => $dosen,
        ]);
    }

    // Membuat akun dan profil dosen dalam satu transaksi database.
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nid' => ['required', 'string', 'max:20', 'unique:dosen,nid', 'unique:users,username'],
            'nama' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'id_prodi' => ['required', 'integer', 'exists:program_studi,id_prodi'],
            'password' => ['nullable', 'string', 'min:8'],
        ]);

        // Menyimpan akun dan profil dalam satu transaksi.
        $dosen = DB::transaction(function () use ($validated) {
            $user = User::create([
                'username' => $validated['nid'],
                'password_hash' => $validated['password'] ?? $validated['nid'],
                'role' => 'dosen',
                'is_aktif' => true,
            ]);

            return Dosen::create([
                'nid' => $validated['nid'],
                'id_user' => $user->id_user,
                'id_prodi' => $validated['id_prodi'],
                'nama' => $validated['nama'],
                'email' => $validated['email'],
                'status_dosen' => 'Aktif',
            ]);
        });

        return response()->json([
            'message' => 'Akun dosen berhasil dibuat',
            'data' => $dosen,
        ], 201);
    }

    // Memvalidasi dan memperbarui profil dosen yang dipilih.
    public function update(Request $request, Dosen $dosen)
    {
        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'id_prodi' => ['required', 'integer', 'exists:program_studi,id_prodi'],
        ]);

        $dosen->update($validated);

        return response()->json([
            'message' => 'Data dosen berhasil diperbarui',
            'data' => $dosen,
        ]);
    }

    // Menyelaraskan status dosen dengan status akun dalam satu transaksi.
    public function status(Request $request, Dosen $dosen)
    {
        $validated = $request->validate([
            'aktif' => ['required', 'boolean'],
        ]);

        // Memperbarui kedua status dalam satu transaksi.
        DB::transaction(function () use ($validated, $dosen) {
            $dosen->update([
                'status_dosen' => $validated['aktif'] ? 'Aktif' : 'Nonaktif',
            ]);

            $dosen->user->update([
                'is_aktif' => $validated['aktif'],
            ]);

            if (! $validated['aktif']) {
                $dosen->user->tokens()->delete();
            }
        });

        return response()->json([
            'message' => $validated['aktif'] ? 'Akun diaktifkan' : 'Akun dinonaktifkan',
            'data' => $dosen->fresh(),
        ]);
    }

    // Mengganti kata sandi akun dosen dengan nilai yang tervalidasi.
    public function resetPassword(Request $request, Dosen $dosen)
    {
        $validated = $request->validate([
            'password_baru' => ['nullable', 'string', 'min:8'],
        ]);

        $dosen->user->update([
            'password_hash' => $validated['password_baru'] ?? $dosen->nid,
        ]);

        $dosen->user->tokens()->delete();

        return response()->json([
            'message' => 'Password berhasil direset',
        ]);
    }

    // Menghapus profil dan akun dosen melalui operasi yang terkoordinasi.
    public function destroy(Dosen $dosen)
    {
        if ($dosen->kelasKuliah()->exists()) {
            throw ValidationException::withMessages([
                'dosen' => ['Dosen masih mengampu kelas. Gunakan fitur nonaktifkan.'],
            ]);
        }

        // Menghapus profil dan data akun terkait dalam satu transaksi.
        DB::transaction(function () use ($dosen) {
            $user = $dosen->user;

            $user->tokens()->delete();
            $user->delete();
        });

        return response()->json([
            'message' => 'Akun dosen berhasil dihapus',
        ]);
    }
}
