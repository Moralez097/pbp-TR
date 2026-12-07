<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('kartu_studi_detail', function (Blueprint $table) {
            $table->id('id_detail');
            $table->foreignId('id_krs')
                ->constrained('kartu_studi', 'id_krs')
                ->cascadeOnDelete();
            $table->foreignId('id_kelas')
                ->constrained('kelas_kuliah', 'id_kelas')
                ->cascadeOnDelete();
            $table->string('status_ambil'); 
            $table->string('nilai_huruf')->nullable();

            $table->unique(['id_krs', 'id_kelas']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('kartu_studi_detail');
    }

};
