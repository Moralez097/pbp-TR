<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Dosen extends Model
{
    protected $table = 'dosen';
    protected $primaryKey = 'nid';
    public $incrementing = false;
    protected $keyType = 'string';
    public $timestamps= false;
    protected $fillable = [
        'nid',
        'id_user',
        'id_prodi',
        'nama',
        'email',
        'status_dosen',
    ];
    // Mengakses User yang dirujuk lewat foreign key id_user.
    public function user(){
        return $this->belongsTo(User::class, 'id_user', 'id_user');
    }
    // Mengakses ProgramStudi yang dirujuk lewat foreign key id_prodi.
    public function programStudi(){
        return $this->belongsTo(ProgramStudi::class, 'id_prodi', 'id_prodi');
    }
    // Mengambil kumpulan KelasKuliah yang terhubung lewat nid.
    public function kelasKuliah(){
        return $this->hasMany(KelasKuliah::class, 'nid', 'nid');
    }

}
