<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Semester;
use App\Models\Tagihan;
use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\Pdf;

class TagihanController extends Controller
{
    // Mengambil tagihan milik mahasiswa beserta informasi nominal dan status pembayaran.
    public function index(Request $request)
    {
        $mahasiswa = $request->user()->mahasiswa;
        $semester = Semester::aktif();

        $tagihan = Tagihan::where('nim', $mahasiswa->nim)
            ->where('id_semester', $semester->id_semester)
            ->first();

        if (! $tagihan) {
            return response()->json([
                'message' => 'Tagihan semester ini belum tersedia',
                'data' => null,
            ]);
        }

        return response()->json([
            'semester' => $semester,
            'data' => [
                'items' => [
                    ['item' => 'Uang Kuliah', 'jumlah' => $tagihan->uang_kuliah],
                    ['item' => 'Denda', 'jumlah' => $tagihan->denda],
                    ['item' => 'SPP / BPP', 'jumlah' => $tagihan->spp_bpp],
                    ['item' => 'Layanan Kemahasiswaan', 'jumlah' => $tagihan->layanan_kemahasiswaan],
                ],
                'total_utang' => $tagihan->total_utang,
                'terbayar' => $tagihan->terbayar,
                'harus_dibayar' => $tagihan->hitungSisaTagihan(),
                'jatuh_tempo' => $tagihan->jatuh_tempo,
                'jatuh_tempo_pelunasan' => $tagihan->jatuh_tempo_pelunasan,
                'status_bayar' => $tagihan->status_bayar,
                'catatan' => 'Belum termasuk denda keterlambatan',
            ],
        ]);
    }
    // Membuat PDF dari tagihan milik mahasiswa yang diminta.
    public function download(Request $request)
    {
        $mahasiswa = $request->user()->mahasiswa;
        $semester = Semester::aktif();

        $tagihan = Tagihan::where('nim', $mahasiswa->nim)
            ->where('id_semester', $semester->id_semester)
            ->firstOrFail();

        return Pdf::loadView('pdf.tagihan', [
                'mahasiswa' => $mahasiswa,
                'semester' => $semester,
                'tagihan' => $tagihan,
            ])
            ->download('tagihan-' . $mahasiswa->nim . '.pdf');
    }
}
