<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('presensi', function (Blueprint $table) {
            $table->id('id_presensi');
            $table->foreignId('id_detail')
                ->constrained('kartu_studi_detail', 'id_detail')
                ->cascadeOnDelete();
            $table->integer('pertemuan_ke');
            $table->date('tanggal_pertemuan');
            $table->string('status_hadir'); // Hadir, Izin, Sakit, Alpa

            $table->unique(['id_detail', 'pertemuan_ke']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('presensi');
    }

};
