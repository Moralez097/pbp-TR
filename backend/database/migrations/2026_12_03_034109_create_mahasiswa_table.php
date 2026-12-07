<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mahasiswa', function (Blueprint $table) {
            $table->string('nim')->primary();
            $table->foreignId('id_user')
                ->constrained('users', 'id_user')
                ->cascadeOnDelete();
            $table->foreignId('id_prodi')
                ->constrained('program_studi', 'id_prodi')
                ->cascadeOnDelete();
            $table->string('nama');
            $table->string('email');
            $table->integer('angkatan');
            $table->integer('batas_sks_maks')->default(20);
            $table->string('status_mhs')->default('Aktif');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mahasiswa');
    }

};
