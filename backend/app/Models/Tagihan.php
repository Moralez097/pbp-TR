<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Tagihan extends Model
{
    protected $table = 'tagihan';

    protected $primaryKey = 'id_tagihan';

    public $timestamps = false;

    protected $fillable = [
        'nim',
        'id_semester',
        'uang_kuliah',
        'denda',
        'spp_bpp',
        'layanan_kemahasiswaan',
        'terbayar',
        'jatuh_tempo',
        'jatuh_tempo_pelunasan',
    ];

    // Mengakses Mahasiswa yang dirujuk lewat foreign key nim.
    public function mahasiswa()
    {
        return $this->belongsTo(Mahasiswa::class, 'nim', 'nim');
    }

    // Mengakses Semester yang dirujuk lewat foreign key id_semester.
    public function semester()
    {
        return $this->belongsTo(Semester::class, 'id_semester', 'id_semester');
    }

    // Mengurangi jumlah utang dengan pembayaran dan membatasi hasil minimum nol.
    public function hitungSisaTagihan()
    {
        return max($this->total_utang - $this->terbayar, 0);
    }
    // Menjumlahkan komponen biaya kuliah, denda, SPP, dan layanan kemahasiswaan.
    public function getTotalUtangAttribute()
    {
        return $this->uang_kuliah + $this->denda + $this->spp_bpp + $this->layanan_kemahasiswaan;
    }

    // Menentukan label Lunas dari nilai sisa tagihan.
    public function getStatusBayarAttribute()
    {
        return $this->hitungSisaTagihan() <= 0 ? 'Lunas' : 'Belum Lunas';
    }
}

