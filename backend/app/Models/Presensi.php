<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Presensi extends Model
{
    protected $table = 'presensi';

    protected $primaryKey = 'id_presensi';

    public $timestamps = false;

    protected $fillable = [
        'id_detail',
        'pertemuan_ke',
        'tanggal_pertemuan',
        'status_hadir',
    ];

    // Mengakses KartuStudiDetail yang dirujuk lewat foreign key id_detail.
    public function detail()
    {
        return $this->belongsTo(KartuStudiDetail::class, 'id_detail', 'id_detail');
    }
}
