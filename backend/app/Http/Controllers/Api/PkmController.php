<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\KategoriPkm;
use App\Models\PengajuanPkm;
use Illuminate\Http\Request;

class PkmController extends Controller
{
    // Memuat kategori PKM dan ringkasan pengajuan mahasiswa.
    public function index(Request $request)
    {
        $mahasiswa = $request->user()->mahasiswa;

        $rumpun = KategoriPkm::orderBy('kode_kategori')
            ->get()
            // Membentuk ringkasan pengajuan mahasiswa per kategori PKM.
            ->map(function ($kategori) use ($mahasiswa) {
                $poin = PengajuanPkm::where('nim', $mahasiswa->nim)
                    ->where('id_kategori', $kategori->id_kategori)
                    ->where('status_pengajuan', 'Disetujui')
                    ->sum('poin_diajukan');

                return [
                    'id_kategori' => $kategori->id_kategori,
                    'kode' => $kategori->kode_kategori,
                    'nama' => $kategori->nama_kategori,
                    'poin_minimal' => $kategori->poin_minimal,
                    'poin' => (int) $poin,
                ];
            });

        return response()->json([
            'data' => $rumpun,
            'total_poin' => $rumpun->sum('poin'),
        ]);
    }

    // Menampilkan riwayat pengajuan milik mahasiswa dari sesi.
    public function riwayat(Request $request)
    {
        $mahasiswa = $request->user()->mahasiswa;

        $pengajuan = PengajuanPkm::with('kategori:id_kategori,kode_kategori,nama_kategori')
            ->where('nim', $mahasiswa->nim)
            ->latest('id_pengajuan')
            ->get();

        return response()->json([
            'data' => $pengajuan,
        ]);
    }


    // Memvalidasi pengajuan dan menyimpan data serta berkas bukti.
    public function store(Request $request)
    {
        $validated = $request->validate([
            'id_kategori' => ['required', 'integer', 'exists:kategori_pkm,id_kategori'],
            'nama_kegiatan' => ['required', 'string', 'max:255'],
            'tanggal_kegiatan' => ['required', 'date'],
            'poin_diajukan' => ['required', 'integer', 'min:1'],
            'bukti' => ['nullable', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:2048'],
        ]);

        $buktiPath = null;

        if ($request->hasFile('bukti')) {
            $buktiPath = $request
                ->file('bukti')
                ->store('pkm', 'public');
        }

        $pengajuan = PengajuanPkm::create([
            'nim' => $request->user()->mahasiswa->nim,
            'id_kategori' => $validated['id_kategori'],
            'nama_kegiatan' => $validated['nama_kegiatan'],
            'tanggal_kegiatan' => $validated['tanggal_kegiatan'],
            'poin_diajukan' => $validated['poin_diajukan'],
            'file_bukti' => $buktiPath,
            'status_pengajuan' => 'Diajukan',
        ]);

        $pengajuan->load('kategori:id_kategori,kode_kategori,nama_kategori');

        return response()->json([
            'message' => 'Pengajuan PKM berhasil dikirim',
            'data' => $pengajuan,
        ], 201);
    }
}
