<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pengajuan_pkm', function (Blueprint $table) {
            $table->id('id_pengajuan');
            $table->string('nim');
            $table->foreign('nim')
                ->references('nim')
                ->on('mahasiswa')
                ->cascadeOnDelete();
            $table->foreignId('id_kategori')
                ->constrained('kategori_pkm', 'id_kategori')
                ->cascadeOnDelete();
            $table->string('nama_kegiatan');
            $table->date('tanggal_kegiatan');
            $table->integer('poin_diajukan');
            $table->string('file_bukti')->nullable();
            $table->string('status_pengajuan')->default('Diajukan');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pengajuan_pkm');
    }

};
