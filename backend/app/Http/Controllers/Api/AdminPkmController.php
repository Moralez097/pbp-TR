<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PengajuanPkm;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class AdminPkmController extends Controller
{
    // Mengirim daftar pengajuan PKM dan memakai filter status jika diberikan.
    public function index(Request $request)
    {
        $validated = $request->validate([
            'status' => ['nullable', 'in:Diajukan,Disetujui,Ditolak'],
        ]);

        $pengajuan = PengajuanPkm::with([
                'mahasiswa:nim,nama',
                'kategori:id_kategori,kode_kategori,nama_kategori',
            ])
            // Membatasi daftar ke status pengajuan yang dipilih.
            ->when(! empty($validated['status']), function ($query) use ($validated) {
                $query->where('status_pengajuan', $validated['status']);
            })
            ->latest('id_pengajuan')
            ->get();

        return response()->json([
            'data' => $pengajuan,
        ]);
    }

    // Menyimpan keputusan Admin atas pengajuan PKM yang dipilih.
    public function verifikasi(Request $request, PengajuanPkm $pengajuan)
    {
        $validated = $request->validate([
            'status' => ['required', 'in:setujui,tolak'],
        ]);

        if ($pengajuan->status_pengajuan !== 'Diajukan') {
            throw ValidationException::withMessages([
                'status' => ['Pengajuan ini sudah diproses.'],
            ]);
        }

        if ($validated['status'] === 'setujui') {
            $pengajuan->setujui();
        } else {
            $pengajuan->tolak();
        }

        $pengajuan->load([
            'mahasiswa:nim,nama',
            'kategori:id_kategori,kode_kategori,nama_kategori',
        ]);

        return response()->json([
            'message' => 'Pengajuan PKM berhasil diproses',
            'data' => $pengajuan,
        ]);
    }
}
