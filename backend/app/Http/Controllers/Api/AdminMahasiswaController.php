<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Mahasiswa;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AdminMahasiswaController extends Controller
{
    // Mencari data mahasiswa beserta akun dan program studinya untuk tabel Admin.
    public function index(Request $request)
    {
        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
        ]);

        $mahasiswa = Mahasiswa::with([
                'programStudi:id_prodi,nama_prodi',
                'user:id_user,is_aktif',
            ])
            // Menerapkan filter pencarian hanya jika pengguna mengisinya.
            ->when(! empty($validated['q']), function ($query) use ($validated) {
                // Mengelompokkan pencarian beberapa atribut mahasiswa dalam satu kondisi.
                $query->where(function ($cari) use ($validated) {
                    $cari->where('nim', 'like', '%' . $validated['q'] . '%')
                        ->orWhere('nama', 'like', '%' . $validated['q'] . '%');
                });
            })
            ->orderBy('nim')
            ->get();

        return response()->json([
            'data' => $mahasiswa,
        ]);
    }

    // Membuat profil mahasiswa dan akun login secara bersamaan.
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nim' => ['required', 'string', 'max:20', 'unique:mahasiswa,nim', 'unique:users,username'],
            'nama' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'id_prodi' => ['required', 'integer', 'exists:program_studi,id_prodi'],
            'angkatan' => ['required', 'integer', 'min:2000', 'max:2100'],
            'batas_sks_maks' => ['nullable', 'integer', 'min:1', 'max:30'],
            'password' => ['nullable', 'string', 'min:8'],
        ]);

        // Menyimpan data login dan profil mahasiswa dalam satu transaksi.
        $mahasiswa = DB::transaction(function () use ($validated) {
            $user = User::create([
                'username' => $validated['nim'],
                'password_hash' => $validated['password'] ?? $validated['nim'],
                'role' => 'mahasiswa',
                'is_aktif' => true,
            ]);

            return Mahasiswa::create([
                'nim' => $validated['nim'],
                'id_user' => $user->id_user,
                'id_prodi' => $validated['id_prodi'],
                'nama' => $validated['nama'],
                'email' => $validated['email'],
                'angkatan' => $validated['angkatan'],
                'batas_sks_maks' => $validated['batas_sks_maks'] ?? 20,
                'status_mhs' => 'Aktif',
            ]);
        });

        return response()->json([
            'message' => 'Akun mahasiswa berhasil dibuat',
            'data' => $mahasiswa,
        ], 201);
    }

    // Memvalidasi perubahan data akademik pada profil mahasiswa.
    public function update(Request $request, Mahasiswa $mahasiswa)
    {
        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'id_prodi' => ['required', 'integer', 'exists:program_studi,id_prodi'],
            'angkatan' => ['required', 'integer', 'min:2000', 'max:2100'],
            'batas_sks_maks' => ['required', 'integer', 'min:1', 'max:30'],
        ]);

        $mahasiswa->update($validated);

        return response()->json([
            'message' => 'Data mahasiswa berhasil diperbarui',
            'data' => $mahasiswa,
        ]);
    }

    // Aktifkan atau nonaktifkan akun
    public function status(Request $request, Mahasiswa $mahasiswa)
    {
        $validated = $request->validate([
            'aktif' => ['required', 'boolean'],
        ]);

        // Menjaga status profil dan akun konsisten jika penulisan gagal.
        DB::transaction(function () use ($validated, $mahasiswa) {
            $mahasiswa->update([
                'status_mhs' => $validated['aktif'] ? 'Aktif' : 'Nonaktif',
            ]);

            $mahasiswa->user->update([
                'is_aktif' => $validated['aktif'],
            ]);

            // Nonaktif: langsung logout dari semua perangkat
            if (! $validated['aktif']) {
                $mahasiswa->user->tokens()->delete();
            }
        });

        return response()->json([
            'message' => $validated['aktif'] ? 'Akun diaktifkan' : 'Akun dinonaktifkan',
            'data' => $mahasiswa->fresh(),
        ]);
    }

    // Mengganti kata sandi akun mahasiswa yang dipilih.
    public function resetPassword(Request $request, Mahasiswa $mahasiswa)
    {
        $validated = $request->validate([
            'password_baru' => ['nullable', 'string', 'min:8'],
        ]);

        $mahasiswa->user->update([
            'password_hash' => $validated['password_baru'] ?? $mahasiswa->nim,
        ]);

        $mahasiswa->user->tokens()->delete();

        return response()->json([
            'message' => 'Password berhasil direset',
        ]);
    }

    // Menghapus profil dan akun mahasiswa setelah pemeriksaan sebelum penghapusan.
    public function destroy(Mahasiswa $mahasiswa)
    {
        $punyaData = $mahasiswa->kartuStudi()->exists()
            || $mahasiswa->tagihan()->exists()
            || $mahasiswa->pengajuanPkm()->exists();

        if ($punyaData) {
            throw ValidationException::withMessages([
                'mahasiswa' => ['Mahasiswa sudah memiliki data akademik. Gunakan fitur nonaktifkan.'],
            ]);
        }

        // Menghapus profil dan data akun terkait dalam satu transaksi.
        DB::transaction(function () use ($mahasiswa) {
            $user = $mahasiswa->user;

            $user->tokens()->delete();

            // Menghapus user otomatis menghapus baris mahasiswa (cascadeOnDelete)
            $user->delete();
        });

        return response()->json([
            'message' => 'Akun mahasiswa berhasil dihapus',
        ]);
    }
}

