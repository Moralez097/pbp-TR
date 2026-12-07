<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Tugas extends Model
{
    protected $table = 'tugas';

    protected $primaryKey = 'id_tugas';

    public $timestamps = false;

    protected $fillable = [
        'id_kelas',
        'judul',
        'deskripsi',
        'batas_pengumpulan',
    ];

    // Meminta Eloquent mengubah tenggat tugas menjadi objek tanggal.
    protected function casts(): array
    {
        return [
            'batas_pengumpulan' => 'datetime',
        ];
    }

    // Mengakses KelasKuliah yang dirujuk lewat foreign key id_kelas.
    public function kelasKuliah()
    {
        return $this->belongsTo(KelasKuliah::class, 'id_kelas', 'id_kelas');
    }

    // Mengambil kumpulan PengumpulanTugas yang terhubung lewat id_tugas.
    public function pengumpulan()
    {
        return $this->hasMany(PengumpulanTugas::class, 'id_tugas', 'id_tugas');
    }
}
