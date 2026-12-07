<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PengajuanPkm extends Model
{
    protected $table = 'pengajuan_pkm';

    protected $primaryKey = 'id_pengajuan';

    public $timestamps = false;

    protected $fillable = [
        'nim',
        'id_kategori',
        'nama_kegiatan',
        'tanggal_kegiatan',
        'poin_diajukan',
        'file_bukti',
        'status_pengajuan',
    ];

    protected $appends = [
        'bukti_url',
    ];

    // Mengakses Mahasiswa yang dirujuk lewat foreign key nim.
    public function mahasiswa()
    {
        return $this->belongsTo(Mahasiswa::class, 'nim', 'nim');
    }

    // Mengakses KategoriPkm yang dirujuk lewat foreign key id_kategori.
    public function kategori()
    {
        return $this->belongsTo(KategoriPkm::class, 'id_kategori', 'id_kategori');
    }

    // Menyediakan URL publik bukti PKM ketika jalur berkas tersimpan.
    public function getBuktiUrlAttribute()
    {
        if (! $this->file_bukti) {
            return null;
        }

        return asset('storage/' . $this->file_bukti);
    }

    // Mencatat status pengajuan PKM sebagai disetujui.
    public function setujui()
    {
        $this->update(['status_pengajuan' => 'Disetujui']);
    }

    // Mencatat status pengajuan PKM sebagai ditolak.
    public function tolak()
    {
        $this->update(['status_pengajuan' => 'Ditolak']);
    }
}

