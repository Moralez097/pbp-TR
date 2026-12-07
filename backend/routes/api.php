<?php
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DosenKelasController;
use App\Http\Controllers\Api\HasilStudiController;
use App\Http\Controllers\Api\JadwalKuliahController;
use App\Http\Controllers\Api\KartuStudiController;
use App\Http\Controllers\Api\PkmController;
use App\Http\Controllers\Api\RegistrasiController;
use App\Http\Controllers\Api\SemesterController;
use App\Http\Controllers\Api\TagihanController;
use App\Http\Controllers\Api\TranskripController;
use App\Http\Controllers\Api\AdminFakultasController;
use App\Http\Controllers\Api\AdminKelasKuliahController;
use App\Http\Controllers\Api\AdminMataKuliahController;
use App\Http\Controllers\Api\AdminPkmController;
use App\Http\Controllers\Api\AdminProgramStudiController;
use App\Http\Controllers\Api\AdminSemesterController;
use App\Http\Controllers\Api\AdminTagihanController;
use App\Http\Controllers\Api\AdminDosenController;
use App\Http\Controllers\Api\AdminMahasiswaController;
use App\Http\Controllers\Api\AdminKstController;
use App\Http\Controllers\Api\AdminNilaiController;
use App\Http\Controllers\Api\AdminTugasController;
use App\Http\Controllers\Api\AdminUserController;
use App\Http\Controllers\Api\TugasController;
use Illuminate\Support\Facades\Route;

// Memberi versi yang sama pada endpoint REST SIAKAD.
Route::prefix('v1')->group(function () {
    // Mengembalikan respons ringan untuk pemeriksaan ketersediaan API.
    Route::get('/check', function () {
        return response()->json([
            'message' => 'SIASAT Laravel API is Running',
        ]);
    });

    // Mengelompokkan endpoint untuk sesi pengguna.
    Route::prefix('auth')->controller(AuthController::class)->group(function () {
        Route::post('/login', 'login');

        // Mengharuskan token Sanctum untuk profil, logout, dan penggantian kata sandi.
        Route::middleware('auth:sanctum')->group(function () {
            Route::get('/me', 'me');
            Route::post('/logout', 'logout');
            Route::put('/password', 'gantiPassword');
        });
    });

    // Membatasi layanan akademik mahasiswa dengan autentikasi dan pemeriksaan peran.
    Route::middleware(['auth:sanctum', 'role:mahasiswa'])->group(function () {
        Route::get('/registrasi/matakuliah', [RegistrasiController::class, 'matakuliah']);
        Route::get('/registrasi/matakuliah/{kodeMK}/kelas', [RegistrasiController::class, 'kelas']);
        Route::post('/registrasi/kelas', [RegistrasiController::class, 'store']);
        Route::get('/kartu-studi', [KartuStudiController::class, 'index']);
        Route::get('/kartu-studi/download', [KartuStudiController::class, 'download']);
        Route::delete('/kartu-studi/detail/{idDetail}', [KartuStudiController::class, 'destroy']);
        Route::get('/semester', [SemesterController::class, 'index']);
        Route::get('/hasil-studi', [HasilStudiController::class, 'index']);
        Route::get('/jadwal-kuliah', [JadwalKuliahController::class, 'index']);
        Route::get('/jadwal-kuliah/{idDetail}/presensi', [JadwalKuliahController::class, 'presensi']);
        Route::get('/transkrip', [TranskripController::class, 'index']);
        Route::get('/tagihan', [TagihanController::class, 'index']);
        Route::get('/tagihan/download', [TagihanController::class, 'download']);
        Route::get('/pkm', [PkmController::class, 'index']);
        Route::get('/pkm/pengajuan', [PkmController::class, 'riwayat']);
        Route::post('/pkm/pengajuan', [PkmController::class, 'store']);
        Route::get('/tugas', [TugasController::class, 'index']);
        Route::post('/tugas/{tugas}/kumpul', [TugasController::class, 'kumpul']);

    });

    // Membatasi layanan kelas dan peserta pada akun Dosen.
    Route::middleware(['auth:sanctum', 'role:dosen'])->prefix('dosen')->controller(DosenKelasController::class) ->group(function () {
            Route::get('/kelas', 'index');
            Route::post('/kelas/{idKelas}/rps', 'uploadRps');
            Route::get('/kelas/{idKelas}/mahasiswa', 'mahasiswa');
            Route::post('/kelas/{idKelas}/presensi', 'presensi');
            Route::put('/detail/{idDetail}/nilai', 'inputNilai');
        });

    // Membatasi layanan pengelolaan data pada akun Admin.
    Route::middleware(['auth:sanctum', 'role:admin'])->prefix('admin')->group(function () {
        // Mengarahkan endpoint Admin untuk semester ke controller modulnya.
        Route::controller(AdminSemesterController::class)->prefix('semester')->group(function () {
            Route::get('/', 'index');
            Route::post('/', 'store');
            Route::put('/{semester}/aktifkan', 'aktifkan');
            Route::put('/{semester}', 'update');
            Route::delete('/{semester}', 'destroy');

        });

        // Mengarahkan endpoint Admin untuk pkm ke controller modulnya.
        Route::controller(AdminPkmController::class)->prefix('pkm')->group(function () {
            Route::get('/pengajuan', 'index');
            Route::put('/pengajuan/{pengajuan}/verifikasi', 'verifikasi');
        });

        // Mengarahkan endpoint Admin untuk tagihan ke controller modulnya.
        Route::controller(AdminTagihanController::class)->prefix('tagihan')->group(function () {
            Route::get('/', 'index');
            Route::post('/generate', 'generate');
        });

        // Mengarahkan endpoint Admin untuk fakultas ke controller modulnya.
        Route::controller(AdminFakultasController::class)->prefix('fakultas')->group(function () {
            Route::get('/', 'index');
            Route::post('/', 'store');
            Route::put('/{fakultas}', 'update');
            Route::delete('/{fakultas}', 'destroy');
        });

        // Mengarahkan endpoint Admin untuk program studi ke controller modulnya.
        Route::controller(AdminProgramStudiController::class)->prefix('program-studi')->group(function () {
            Route::get('/', 'index');
            Route::post('/', 'store');
            Route::put('/{programStudi}', 'update');
            Route::delete('/{programStudi}', 'destroy');
        });

        // Mengarahkan endpoint Admin untuk mata kuliah ke controller modulnya.
        Route::controller(AdminMataKuliahController::class)->prefix('mata-kuliah')->group(function () {
            Route::get('/', 'index');
            Route::post('/', 'store');
            Route::put('/{mataKuliah}', 'update');
            Route::delete('/{mataKuliah}', 'destroy');
        });

        // Mengarahkan endpoint Admin untuk kelas kuliah ke controller modulnya.
        Route::controller(AdminKelasKuliahController::class)->prefix('kelas-kuliah')->group(function () {
            Route::get('/opsi', 'opsi');
            Route::get('/', 'index');
            Route::post('/', 'store');
            Route::put('/{kelasKuliah}', 'update');
            Route::delete('/{kelasKuliah}', 'destroy');
        });
        // Mengarahkan endpoint Admin untuk mahasiswa ke controller modulnya.
        Route::controller(AdminMahasiswaController::class)->prefix('mahasiswa')->group(function () {
            Route::get('/', 'index');
            Route::post('/', 'store');
            Route::put('/{mahasiswa}', 'update');
            Route::put('/{mahasiswa}/status', 'status');
            Route::put('/{mahasiswa}/reset-password', 'resetPassword');
            Route::delete('/{mahasiswa}', 'destroy');
        });

        // Mengarahkan endpoint Admin untuk dosen ke controller modulnya.
        Route::controller(AdminDosenController::class)->prefix('dosen')->group(function () {
            Route::get('/', 'index');
            Route::post('/', 'store');
            Route::put('/{dosen}', 'update');
            Route::put('/{dosen}/status', 'status');
            Route::put('/{dosen}/reset-password', 'resetPassword');
            Route::delete('/{dosen}', 'destroy');
        });
        // Mengarahkan endpoint Admin untuk kst ke controller modulnya.
        Route::controller(AdminKstController::class)->prefix('kst')->group(function () {
            Route::get('/', 'index');
            Route::post('/', 'store');
            Route::delete('/{idDetail}', 'destroy');
        });

        // Mengarahkan endpoint Admin untuk nilai ke controller modulnya.
        Route::controller(AdminNilaiController::class)->prefix('nilai')->group(function () {
            Route::get('/', 'index');
            Route::put('/{idDetail}', 'update');
        });

        // Mengarahkan endpoint Admin untuk tugas ke controller modulnya.
        Route::controller(AdminTugasController::class)->prefix('tugas')->group(function () {
            Route::get('/', 'index');
            Route::post('/', 'store');
            Route::put('/{tugas}', 'update');
            Route::delete('/{tugas}', 'destroy');
            Route::get('/{tugas}/peserta', 'peserta');
            Route::post('/{tugas}/pengumpulan', 'pengumpulan');
        });

        // Mengarahkan endpoint Admin untuk user ke controller modulnya.
        Route::controller(AdminUserController::class)->prefix('user')->group(function () {
            Route::get('/', 'index');
            Route::post('/', 'store');
            Route::put('/{user}/status', 'status');
            Route::put('/{user}/reset-password', 'resetPassword');
            Route::delete('/{user}', 'destroy');
        });
    });
});