<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProgramStudi extends Model
{
    protected $table = 'program_studi';
    protected $primaryKey = 'id_prodi';
    public $timestamps = false;
    protected $fillable = [
        'id_fakultas',
        'nama_prodi',
        'jenjang',
    ];
    // Mengakses Fakultas yang dirujuk lewat foreign key id_fakultas.
    public function fakultas()
    {
        return $this->belongsTo(Fakultas::class, 'id_fakultas', 'id_fakultas');
    }
        // Mengambil kumpulan MataKuliah yang terhubung lewat id_prodi.
        public function mataKuliah()
    {
        return $this->hasMany(MataKuliah::class, 'id_prodi', 'id_prodi');
    }
}
