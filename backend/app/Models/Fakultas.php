<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Fakultas extends Model
{
    protected $table = 'fakultas';
    protected $primaryKey = 'id_fakultas';
    public $timestamps = false;
    protected $fillable = [
        'nama_fakultas',
    ];
    // Mengambil kumpulan ProgramStudi yang terhubung lewat id_fakultas.
    public function programStudi(){
        return $this->hasMany(ProgramStudi::class, 'id_fakultas', 'id_fakultas');
    }
    
}
