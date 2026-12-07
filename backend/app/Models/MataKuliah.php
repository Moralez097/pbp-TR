<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MataKuliah extends Model
{
    protected $table = 'mata_kuliah';

    protected $primaryKey = 'kode_mk';

    public $incrementing = false;

    protected $keyType = 'string';

    public $timestamps = false;

    protected $fillable = [
        'kode_mk',
        'id_prodi',
        'nama_mk',
        'sks_akademik',
        'sks_beban',
    ];

    // Mengakses ProgramStudi yang dirujuk lewat foreign key id_prodi.
    public function programStudi()
    {
        return $this->belongsTo(ProgramStudi::class, 'id_prodi', 'id_prodi');
    }

    // Mengambil kumpulan KelasKuliah yang terhubung lewat kode_mk.
    public function kelasKuliah()
    {
        return $this->hasMany(KelasKuliah::class, 'kode_mk', 'kode_mk');
    }
}

