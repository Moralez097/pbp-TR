<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dosen', function (Blueprint $table) {
            $table->string('nid')->primary();
            $table->foreignId('id_user')
                ->constrained('users', 'id_user')
                ->cascadeOnDelete();
            $table->foreignId('id_prodi')
                ->constrained('program_studi', 'id_prodi')
                ->cascadeOnDelete();
            $table->string('nama');
            $table->string('email');
            $table->string('status_dosen')->default('Aktif');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dosen');
    }

};
