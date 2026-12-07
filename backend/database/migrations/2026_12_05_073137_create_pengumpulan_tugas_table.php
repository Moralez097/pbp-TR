<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pengumpulan_tugas', function (Blueprint $table) {
            $table->id('id_pengumpulan');
            $table->foreignId('id_tugas')
                ->constrained('tugas', 'id_tugas')
                ->cascadeOnDelete();
            $table->foreignId('id_detail')
                ->constrained('kartu_studi_detail', 'id_detail')
                ->cascadeOnDelete();
            $table->dateTime('tanggal_kumpul');
            $table->text('jawaban')->nullable();

            $table->unique(['id_tugas', 'id_detail']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pengumpulan_tugas');
    }

};
