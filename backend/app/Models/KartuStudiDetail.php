<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class KartuStudiDetail extends Model
{
    protected $table = 'kartu_studi_detail';

    protected $primaryKey = 'id_detail';

    public $timestamps = false;

    public const BOBOT = [
        'A' => 4.0,
        'AB' => 3.5,
        'B' => 3.0,
        'BC' => 2.5,
        'C' => 2.0,
        'D' => 1.0,
        'E' => 0.0,
    ];

    protected $fillable = [
        'id_krs',
        'id_kelas',
        'status_ambil',
        'nilai_huruf',
    ];

    // Mengakses KartuStudi yang dirujuk lewat foreign key id_krs.
    public function kartuStudi()
    {
        return $this->belongsTo(KartuStudi::class, 'id_krs', 'id_krs');
    }

    // Mengakses KelasKuliah yang dirujuk lewat foreign key id_kelas.
    public function kelasKuliah()
    {
        return $this->belongsTo(KelasKuliah::class, 'id_kelas', 'id_kelas');
    }

    // Mengambil kumpulan Presensi yang terhubung lewat id_detail.
    public function presensi()
    {
        return $this->hasMany(Presensi::class, 'id_detail', 'id_detail');
    }
    // Mengubah nilai huruf menjadi bobot angka; hasilnya null jika belum dinilai.
    public function getBobotAttribute()
    {
        if ($this->nilai_huruf === null) {
            return null;
        }

        return self::BOBOT[$this->nilai_huruf];
    }

    // Mengalikan bobot nilai dengan SKS akademik untuk perhitungan capaian studi.
    public function getAngkaKualitasAttribute()
    {
        if ($this->nilai_huruf === null) {
            return null;
        }

        return self::BOBOT[$this->nilai_huruf] * $this->kelasKuliah->mataKuliah->sks_akademik;
    }

}


