<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Semester;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    // Memeriksa username, kata sandi dan status akun sebelum menerbitkan token Sanctum.
    public function login(Request $request)
    {
        $validated = $request->validate([
            'username' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('username', $validated['username'])->first();

        if (! $user || ! Hash::check($validated['password'], $user->password_hash)) {
            throw ValidationException::withMessages([
                'username' => ['Username atau password tidak sesuai.'],
            ]);
        }

        if (! $user->is_aktif) {
            throw ValidationException::withMessages([
                'username' => ['Akun tidak aktif.'],
            ]);
        }

        $token = $user
            ->createToken('sia-token')
            ->plainTextToken;

        return response()->json([
            'message' => 'Login successful',
            'token' => $token,
            'user' => $this->dataUser($user),
        ]);
    }

    // Mengembalikan profil dari pengguna yang terautentikasi oleh token.
    public function me(Request $request)
    {
        return response()->json([
            'user' => $this->dataUser($request->user()),
        ]);
    }

    // Mencabut token yang dipakai untuk permintaan logout.
    public function logout(Request $request)
    {
        $request->user()
            ->currentAccessToken()
            ->delete();

        return response()->json([
            'message' => 'Logout successful',
        ]);
    }

    // Memeriksa kata sandi lama sebelum menyimpan kata sandi pengganti.
    public function gantiPassword(Request $request)
    {
        $validated = $request->validate([
            'password_lama' => ['required', 'string'],
            'password_baru' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $user = $request->user();

        if (! Hash::check($validated['password_lama'], $user->password_hash)) {
            throw ValidationException::withMessages([
                'password_lama' => ['Password lama tidak sesuai.'],
            ]);
        }

        $user->update([
            'password_hash' => $validated['password_baru'],
        ]);

        return response()->json([
            'message' => 'Password berhasil diganti',
        ]);
    }

    // Menyusun profil sesuai peran dan informasi semester aktif untuk frontend.
    private function dataUser(User $user)
    {
        $semester = Semester::where('is_aktif', true)->first();

        $data = [
            'id_user' => $user->id_user,
            'username' => $user->username,
            'role' => $user->role,
            'semester_aktif' => $semester ? [
                'id_semester' => $semester->id_semester,
                'tahun_ajaran' => $semester->tahun_ajaran,
                'periode' => $semester->periode,
            ] : null,
        ];

        if ($user->role === 'mahasiswa') {
            $mahasiswa = $user->mahasiswa()
                ->with('programStudi.fakultas')
                ->first();

            $data['profil'] = [
                'nim' => $mahasiswa->nim,
                'nama' => $mahasiswa->nama,
                'email' => $mahasiswa->email,
                'prodi' => $mahasiswa->programStudi->nama_prodi,
                'fakultas' => $mahasiswa->programStudi->fakultas->nama_fakultas,
                'batas_sks_maks' => $mahasiswa->batas_sks_maks,
            ];
        }

        if ($user->role === 'dosen') {
            $dosen = $user->dosen()
                ->with('programStudi.fakultas')
                ->first();

            $data['profil'] = [
                'nid' => $dosen->nid,
                'nama' => $dosen->nama,
                'email' => $dosen->email,
                'prodi' => $dosen->programStudi->nama_prodi,
                'fakultas' => $dosen->programStudi->fakultas->nama_fakultas,
            ];
        }

        return $data;
    }
}