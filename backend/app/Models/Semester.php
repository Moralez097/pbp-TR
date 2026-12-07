<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class Semester extends Model
{
    protected $table = 'semester';
    protected $primaryKey = 'id_semester';
    public $timestamps = false;
    protected $fillable = [
        'tahun_ajaran',
        'periode',
        'is_aktif',
    ];
    // Meminta Eloquent mengubah status aktif menjadi boolean.
    protected function casts():array{
        return[
            'is_aktif'=>'boolean',
        ];
    }
    // Mengambil semester berstatus aktif atau memunculkan kesalahan jika tidak ada.
    public static function aktif(){
        return static::where('is_aktif', true)->firstOrFail();
    }
    // Menonaktifkan semester lama dan mengaktifkan semester ini dalam satu transaksi.
    public function aktifkanSemester()
    {
        // Menyimpan perpindahan semester aktif sebagai satu operasi database.
        DB::transaction(function () {
            static::where('is_aktif', true)->update(['is_aktif' => false]);

            $this->update(['is_aktif' => true]);
        });
    }
    // Mengambil kumpulan KelasKuliah yang terhubung lewat id_semester.
    public function kelasKuliah(){
        return $this->hasMany(KelasKuliah::class, 'id_semester', 'id_semester');
    }
    // Mengambil kumpulan KartuStudi yang terhubung lewat id_semester.
    public function kartuStudi(){
        return $this->hasMany(KartuStudi::class, 'id_semester', 'id_semester');
    }
    // Mengambil kumpulan Tagihan yang terhubung lewat id_semester.
    public function tagihan(){
        return $this->hasMany(Tagihan::class, 'id_semester', 'id_semester');
    }
}
