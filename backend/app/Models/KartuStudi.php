<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class KartuStudi extends Model
{
    protected $table = 'kartu_studi';

    protected $primaryKey = 'id_krs';

    public $timestamps = false;

    protected $fillable = [
        'nim',
        'id_semester',
        'tgl_pengisian',
        'status_krs',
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

    // Mengambil kumpulan KartuStudiDetail yang terhubung lewat id_krs.
    public function detail()
    {
        return $this->hasMany(KartuStudiDetail::class, 'id_krs', 'id_krs');
    }

    // Menjumlahkan SKS akademik mata kuliah pada detail KST.
    public function hitungTotalSKSA()
    {
        return $this->detail()
            ->with('kelasKuliah.mataKuliah')
            ->get()
            // Menjumlahkan SKS akademik dari mata kuliah setiap detail KST.
            ->sum(fn ($detail) => $detail->kelasKuliah->mataKuliah->sks_akademik);
    }

    // Menjumlahkan SKS beban mata kuliah pada detail KST.
    public function hitungTotalSKSB()
    {
        return $this->detail()
            ->with('kelasKuliah.mataKuliah')
            ->get()
            // Menjumlahkan SKS beban dari mata kuliah setiap detail KST.
            ->sum(fn ($detail) => $detail->kelasKuliah->mataKuliah->sks_beban);
    }
}
