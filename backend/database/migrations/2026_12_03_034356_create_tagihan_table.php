<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tagihan', function (Blueprint $table) {
            $table->id('id_tagihan');
            $table->string('nim');
            $table->foreign('nim')
                ->references('nim')
                ->on('mahasiswa')
                ->cascadeOnDelete();
            $table->foreignId('id_semester')
                ->constrained('semester', 'id_semester')
                ->cascadeOnDelete();
            $table->decimal('uang_kuliah', 12, 2)->default(0);
            $table->decimal('denda', 12, 2)->default(0);
            $table->decimal('spp_bpp', 12, 2)->default(0);
            $table->decimal('layanan_kemahasiswaan', 12, 2)->default(0);
            $table->decimal('terbayar', 12, 2)->default(0);
            $table->date('jatuh_tempo');
            $table->date('jatuh_tempo_pelunasan');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tagihan');
    }

};
