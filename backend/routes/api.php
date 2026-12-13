<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\AuthController;
use App\Http\Controllers\DisponibilidadController;
use App\Http\Controllers\CitaController;
use App\Http\Controllers\InformeClinicoController;

Route::middleware('throttle:10,1')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

// ===== DISPONIBILIDADES =====

// Consultar horarios activos disponibles
Route::get('/disponibilidades', [DisponibilidadController::class, 'activas']);

// Consultar horas libres para reservar
Route::get('/horas-libres', [CitaController::class, 'horasLibres']);

// ===== RUTAS AUTENTICADAS =====

Route::middleware('auth:sanctum')->group(function () {

    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // ===== RESERVAS DEL PACIENTE =====

    Route::get('/mis-citas', [CitaController::class, 'misCitas']);
     Route::get('/citas/slots', [CitaController::class, 'slots']);
    Route::post('/citas', [CitaController::class, 'store']);
    Route::patch('/citas/{cita}/cancelar', [CitaController::class, 'cancelar']);
    Route::patch('/citas/{cita}/reagendar', [CitaController::class, 'reagendar']);

    // ===== ADMINISTRACION DEL DOCTOR =====

    Route::middleware('doctor')->group(function () {

        Route::get('/test', fn () => response()->json([
            'ok' => true,
            'msg' => 'Bienvenido doctor'
        ]));

        Route::prefix('admin')->group(function () {
            Route::get('/citas', [InformeClinicoController::class, 'index']);
            Route::get('/disponibilidades', [DisponibilidadController::class, 'index']);
            Route::post('/disponibilidades', [DisponibilidadController::class, 'store']);
            Route::put('/disponibilidades/{disponibilidad}', [DisponibilidadController::class, 'update']);
            Route::patch('/disponibilidades/{disponibilidad}/toggle', [DisponibilidadController::class, 'toggle']);
            Route::delete('/disponibilidades/{disponibilidad}', [DisponibilidadController::class, 'destroy']);
        });

        Route::post('/citas/{id}/completar', [InformeClinicoController::class, 'completar']);
    });
});

Route::middleware('auth:sanctum')->group(function () {

    Route::get('/citas/{id}/pdf', [InformeClinicoController::class, 'descargarPdf']);
    
    Route::middleware('doctor')->prefix('admin')->group(function () {
        Route::get('/citas', [InformeClinicoController::class, 'index']);
    });

    Route::middleware('doctor')->post('/citas/{id}/completar', [InformeClinicoController::class, 'completar']);
});
