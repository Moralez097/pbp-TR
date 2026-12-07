<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('kategori_pkm', function (Blueprint $table) {
            $table->id('id_kategori');
            $table->string('kode_kategori')->unique();
            $table->string('nama_kategori');
            $table->integer('poin_minimal')->default(0);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('kategori_pkm');
    }

};
