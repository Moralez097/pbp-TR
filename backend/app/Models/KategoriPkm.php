<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class KategoriPkm extends Model
{
    protected $table = 'kategori_pkm';

    protected $primaryKey = 'id_kategori';

    public $timestamps = false;

    protected $fillable = [
        'kode_kategori',
        'nama_kategori',
        'poin_minimal',
    ];

    // Mengambil kumpulan PengajuanPkm yang terhubung lewat id_kategori.
    public function pengajuan()
    {
        return $this->hasMany(PengajuanPkm::class, 'id_kategori', 'id_kategori');
    }
}

