<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Mahasiswa extends Model
{
    protected $table = 'mahasiswa';
    protected $primaryKey = 'nim';
    public $incrementing = false;
    protected $keyType = 'string';
    public $timestamps = false;
    protected $fillable = [
        'nim',
        'id_user',
        'id_prodi',
        'nama',
        'email',
        'angkatan',
        'batas_sks_maks',
        'status_mhs',
    ];
    // Mengakses user yang dirujuk lewat foreign key id_user.
    public function user(){
        return $this->belongsTo(user::class, 'id_user', 'id_user');
    }
    // Mengakses ProgramStudi yang dirujuk lewat foreign key id_prodi.
    public function programStudi()
    {
        return $this->belongsTo(ProgramStudi::class, 'id_prodi', 'id_prodi');
    }
    // Mengambil kumpulan KartuStudi yang terhubung lewat nim.
    public function kartuStudi(){
        return $this->hasMany(KartuStudi::class, 'nim', 'nim');
    }
    // Mengambil kumpulan Tagihan yang terhubung lewat nim.
    public function tagihan(){
        return $this->hasMany(Tagihan::class, 'nim', 'nim');
    }
    // Mengambil kumpulan pengajuanPkm yang terhubung lewat nim.
    public function pengajuanPkm(){
        return $this->hasMany(pengajuanPkm::class, 'nim', 'nim');
    }
}
