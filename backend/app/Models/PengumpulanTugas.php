<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PengumpulanTugas extends Model
{
    protected $table = 'pengumpulan_tugas';

    protected $primaryKey = 'id_pengumpulan';

    public $timestamps = false;

    protected $fillable = [
        'id_tugas',
        'id_detail',
        'tanggal_kumpul',
        'jawaban',
    ];

    // Meminta Eloquent mengubah waktu pengumpulan menjadi objek tanggal.
    protected function casts(): array
    {
        return [
            'tanggal_kumpul' => 'datetime',
        ];
    }

    // Mengakses Tugas yang dirujuk lewat foreign key id_tugas.
    public function tugas()
    {
        return $this->belongsTo(Tugas::class, 'id_tugas', 'id_tugas');
    }

    // Mengakses KartuStudiDetail yang dirujuk lewat foreign key id_detail.
    public function detail()
    {
        return $this->belongsTo(KartuStudiDetail::class, 'id_detail', 'id_detail');
    }
}
