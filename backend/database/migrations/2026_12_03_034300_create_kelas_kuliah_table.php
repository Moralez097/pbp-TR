<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('kelas_kuliah', function (Blueprint $table) {
            $table->id('id_kelas');
            $table->string('kode_mk');
            $table->foreign('kode_mk')
                ->references('kode_mk')
                ->on('mata_kuliah')
                ->cascadeOnDelete();
            $table->string('nid');
            $table->foreign('nid')
                ->references('nid')
                ->on('dosen')
                ->cascadeOnDelete();
            $table->foreignId('id_semester')
                ->constrained('semester', 'id_semester')
                ->cascadeOnDelete();
            $table->string('nama_kelas');
            $table->string('hari');
            $table->string('jam');
            $table->string('ruang');
            $table->string('file_rps')->nullable();
            $table->integer('kapasitas');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('kelas_kuliah');
    }
};
