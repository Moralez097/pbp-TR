<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class AdminUserController extends Controller
{
    // Menampilkan daftar akun dengan pilihan filter peran.
    public function index(Request $request)
    {
        $validated = $request->validate([
            'role' => ['nullable', 'in:admin,dosen,mahasiswa'],
        ]);

        // Memfilter akun berdasarkan peran ketika filter diberikan.
        $user = User::when(! empty($validated['role']), function ($query) use ($validated) {
                $query->where('role', $validated['role']);
            })
            ->orderBy('username')
            ->get(['id_user', 'username', 'role', 'is_aktif']);

        return response()->json([
            'data' => $user,
        ]);
    }

    // Membuat akun baru dari kredensial dan peran yang diizinkan validasi.
    public function store(Request $request)
    {
        $validated = $request->validate([
            'username' => ['required', 'string', 'max:50', 'unique:users,username'],
            'password' => ['required', 'string', 'min:8'],
        ]);

        $user = User::create([
            'username' => $validated['username'],
            'password_hash' => $validated['password'],
            'role' => 'admin',
            'is_aktif' => true,
        ]);

        return response()->json([
            'message' => 'Akun admin berhasil dibuat',
            'data' => $user,
        ], 201);
    }

    // Mengubah status akun dan menangani akses token sesuai status baru.
    public function status(Request $request, User $user)
    {
        $validated = $request->validate([
            'aktif' => ['required', 'boolean'],
        ]);

        if (! $validated['aktif'] && $user->id_user === $request->user()->id_user) {
            throw ValidationException::withMessages([
                'user' => ['Anda tidak dapat menonaktifkan akun Anda sendiri.'],
            ]);
        }

        $user->update([
            'is_aktif' => $validated['aktif'],
        ]);

        if (! $validated['aktif']) {
            $user->tokens()->delete();
        }

        return response()->json([
            'message' => $validated['aktif'] ? 'Akun diaktifkan' : 'Akun dinonaktifkan',
            'data' => $user->only(['id_user', 'username', 'role', 'is_aktif']),
        ]);
    }

    // Memperbarui kata sandi akun yang dipilih dan mencabut tokennya.
    public function resetPassword(Request $request, User $user)
    {
        $validated = $request->validate([
            'password_baru' => ['required', 'string', 'min:8'],
        ]);

        $user->update([
            'password_hash' => $validated['password_baru'],
        ]);

        $user->tokens()->delete();

        return response()->json([
            'message' => 'Password berhasil direset',
        ]);
    }

    // Menghapus akun sesuai batasan pengelolaan akun.
    public function destroy(Request $request, User $user)
    {
        if ($user->id_user === $request->user()->id_user) {
            throw ValidationException::withMessages([
                'user' => ['Anda tidak dapat menghapus akun Anda sendiri.'],
            ]);
        }

        if ($user->role !== 'admin') {
            throw ValidationException::withMessages([
                'user' => ['Akun mahasiswa dan dosen dihapus lewat menu mahasiswa atau dosen.'],
            ]);
        }

        $user->tokens()->delete();
        $user->delete();

        return response()->json([
            'message' => 'Akun admin berhasil dihapus',
        ]);
    }
}
