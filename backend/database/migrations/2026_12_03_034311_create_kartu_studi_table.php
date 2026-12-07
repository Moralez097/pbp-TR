<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('kartu_studi', function (Blueprint $table) {
            $table->id('id_krs');
            $table->string('nim');
            $table->foreign('nim')
                ->references('nim')
                ->on('mahasiswa')
                ->cascadeOnDelete();
            $table->foreignId('id_semester')
                ->constrained('semester', 'id_semester')
                ->cascadeOnDelete();
            $table->date('tgl_pengisian');
            $table->string('status_krs')->default('Aktif');

            $table->unique(['nim', 'id_semester']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('kartu_studi');
    }

};
