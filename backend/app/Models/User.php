<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasFactory, Notifiable, HasApiTokens;

    protected $table = 'users';

    protected $primaryKey = 'id_user';

    public $timestamps = false;

    protected $fillable = [
        'username',
        'password_hash',
        'role',
        'is_aktif',
    ];

    protected $hidden = [
        'password_hash',
    ];

    // Meminta Eloquent mengubah status aktif menjadi boolean dan menerapkan hash pada kata sandi.
    protected function casts(): array
    {
        return [
            'password_hash' => 'hashed',
            'is_aktif' => 'boolean',
        ];
    }

    // Mengambil satu profil Mahasiswa yang terhubung lewat id_user.
    public function mahasiswa()
    {
        return $this->hasOne(Mahasiswa::class, 'id_user', 'id_user');
    }

    // Mengambil satu profil Dosen yang terhubung lewat id_user.
    public function dosen()
    {
        return $this->hasOne(Dosen::class, 'id_user', 'id_user');
    }
}