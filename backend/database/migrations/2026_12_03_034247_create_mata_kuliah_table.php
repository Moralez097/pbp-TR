<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mata_kuliah', function (Blueprint $table) {
            $table->string('kode_mk')->primary();
            $table->foreignId('id_prodi')
                ->constrained('program_studi', 'id_prodi')
                ->cascadeOnDelete();
            $table->string('nama_mk');
            $table->integer('sks_akademik');
            $table->integer('sks_beban');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mata_kuliah');
    }

};
