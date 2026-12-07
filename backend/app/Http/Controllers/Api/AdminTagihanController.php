<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Mahasiswa;
use App\Models\Semester;
use App\Models\Tagihan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminTagihanController extends Controller
{
    // Menyajikan daftar tagihan dengan rincian nominal untuk Admin.
    public function index(Request $request)
    {
        $validated = $request->validate([
            'id_semester' => ['nullable', 'integer', 'exists:semester,id_semester'],
        ]);

        $idSemester = $validated['id_semester'] ?? Semester::aktif()->id_semester;

        $tagihan = Tagihan::with('mahasiswa:nim,nama')
            ->where('id_semester', $idSemester)
            ->orderBy('nim')
            ->get()
            // Membentuk baris respons yang memuat rincian dan status pembayaran.
            ->map(function ($item) {
                return [
                    'id_tagihan' => $item->id_tagihan,
                    'nim' => $item->nim,
                    'nama' => $item->mahasiswa->nama,
                    'total_utang' => $item->total_utang,
                    'terbayar' => $item->terbayar,
                    'harus_dibayar' => $item->hitungSisaTagihan(),
                    'jatuh_tempo' => $item->jatuh_tempo,
                    'status_bayar' => $item->status_bayar,
                ];
            });

        return response()->json([
            'data' => $tagihan,
        ]);
    }

    // Membuat tagihan pada semester pilihan dengan mencegah pembuatan ulang data yang sudah ada.
    public function generate(Request $request)
    {
        $validated = $request->validate([
            'id_semester' => ['required', 'integer', 'exists:semester,id_semester'],
            'uang_kuliah' => ['required', 'numeric', 'min:0'],
            'spp_bpp' => ['required', 'numeric', 'min:0'],
            'layanan_kemahasiswaan' => ['required', 'numeric', 'min:0'],
            'jatuh_tempo' => ['required', 'date'],
            'jatuh_tempo_pelunasan' => ['required', 'date', 'after_or_equal:jatuh_tempo'],
        ]);


        // Menjalankan pembuatan tagihan sebagai satu transaksi database.
        $dibuat = DB::transaction(function () use ($validated) {
            $jumlah = 0;

            foreach (Mahasiswa::where('status_mhs', 'Aktif')->get() as $mahasiswa) {
                $sudahAda = Tagihan::where('nim', $mahasiswa->nim)
                    ->where('id_semester', $validated['id_semester'])
                    ->exists();

                if ($sudahAda) {
                    continue;
                }

                Tagihan::create([
                    'nim' => $mahasiswa->nim,
                    'id_semester' => $validated['id_semester'],
                    'uang_kuliah' => $validated['uang_kuliah'],
                    'denda' => 0,
                    'spp_bpp' => $validated['spp_bpp'],
                    'layanan_kemahasiswaan' => $validated['layanan_kemahasiswaan'],
                    'terbayar' => 0,
                    'jatuh_tempo' => $validated['jatuh_tempo'],
                    'jatuh_tempo_pelunasan' => $validated['jatuh_tempo_pelunasan'],
                ]);

                $jumlah++;
            }

            return $jumlah;
        });

        return response()->json([
            'message' => $dibuat . ' tagihan berhasil dibuat',
            'data' => [
                'dibuat' => $dibuat,
            ],
        ], 201);
    }
}

