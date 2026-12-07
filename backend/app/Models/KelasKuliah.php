<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class KelasKuliah extends Model
{
    protected $table = 'kelas_kuliah';

    protected $primaryKey = 'id_kelas';

    public $timestamps = false;

    protected $fillable = [
        'kode_mk',
        'nid',
        'id_semester',
        'nama_kelas',
        'hari',
        'jam',
        'ruang',
        'file_rps',
        'kapasitas',
    ];

    protected $appends = [
        'kode_pengampu',
        'nama_pengampu',
        'kode_kelas',
        'sisa_kursi',
        'jam_singkat',
        'rps_url',
    ];

    // Mengakses MataKuliah yang dirujuk lewat foreign key kode_mk.
    public function mataKuliah()
    {
        return $this->belongsTo(MataKuliah::class, 'kode_mk', 'kode_mk');
    }

    // Mengakses Dosen yang dirujuk lewat foreign key nid.
    public function dosen()
    {
        return $this->belongsTo(Dosen::class, 'nid', 'nid');
    }

    // Mengakses Semester yang dirujuk lewat foreign key id_semester.
    public function semester()
    {
        return $this->belongsTo(Semester::class, 'id_semester', 'id_semester');
    }

    // Mengambil kumpulan KartuStudiDetail yang terhubung lewat id_kelas.
    public function kartuStudiDetail()
    {
        return $this->hasMany(KartuStudiDetail::class, 'id_kelas', 'id_kelas');
    }

    // Membentuk kode kelas dari kode mata kuliah dan karakter terakhir nama kelas.
    public function getKodeKelasAttribute()
    {
        return $this->kode_mk . substr(trim($this->nama_kelas), -1);
    }
    // Mengurangi kapasitas dengan jumlah peserta; memakai hitungan relasi yang sudah dimuat bila tersedia.
    public function getSisaKursiAttribute()
    {
        $jumlahPeserta = $this->kartu_studi_detail_count
            ?? $this->kartuStudiDetail()->count();
            return $this->kapasitas - $jumlahPeserta;
    }
    // Membentuk kode singkat dari bagian jam mulai dan selesai.
    public function getJamSingkatAttribute()
    {
        [$mulai, $selesai] = $this->pecahJam();

        return substr($mulai, 0, 2) . '_' . substr($selesai, 0, 2);
    }

    // Mengubah jalur file RPS menjadi URL publik jika berkas tercatat.
    public function getRpsUrlAttribute()
    {
        if (! $this->file_rps) {
            return null;
        }

        return asset('storage/' . $this->file_rps);
    }

    // Memeriksa apakah masih ada kursi untuk registrasi.
    public function cekKetersediaanKuota()
    {
        return $this->sisa_kursi > 0;
    }

    // Mendeteksi irisan waktu dengan kelas lain pada hari yang sama.
    public function cekBentrokJadwal(KelasKuliah $lain)
    {
        if ($this->hari !== $lain->hari) {
            return false;
        }

        [$mulaiA, $selesaiA] = $this->jamDalamMenit();
        [$mulaiB, $selesaiB] = $lain->jamDalamMenit();

        return $mulaiA < $selesaiB && $mulaiB < $selesaiA;
    }

    // Memisahkan rentang jadwal menjadi jam mulai dan selesai.
    private function pecahJam()
    {
        return array_map('trim', explode('-', $this->jam));
    }

    // Mengubah pasangan jam menjadi menit sejak tengah malam agar mudah dibandingkan.
    private function jamDalamMenit()
    {
        // Mengubah satu jam dalam format HH:MM menjadi jumlah menit.
        return array_map(function ($waktu) {
            [$jam, $menit] = explode(':', $waktu);

            return ((int) $jam * 60) + (int) $menit;
        }, $this->pecahJam());
    }
    // Mengambil kumpulan Tugas yang terhubung lewat id_kelas.
    public function tugas()
    {
        return $this->hasMany(Tugas::class, 'id_kelas', 'id_kelas');
    }
    // Menyediakan NID pengampu sebagai atribut keluaran kelas.
    public function getKodePengampuAttribute()
    {
        return $this->nid;
    }

    // Membaca nama pengampu melalui relasi dosen jika tersedia.
    public function getNamaPengampuAttribute()
    {
        return $this->dosen ? $this->dosen->nama : null;
    }


}

