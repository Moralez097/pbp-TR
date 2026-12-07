<?php

use Illuminate\Support\Facades\Route;

// Menampilkan halaman sambutan Laravel ketika URL utama backend dibuka.
Route::get('/', function () {
    return view('welcome');
});
