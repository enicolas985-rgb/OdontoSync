<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DisponibilidadController;


Route::get('/disponibilidades', [DisponibilidadController::class, 'activas']);
Route::middleware('throttle:10,1')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Rutas exclusivas del odontólogo (ya autenticado con Sanctum)
    Route::middleware('doctor')->group(function () {
        Route::get('/test', fn () => response()->json(['ok' => true, 'msg' => 'Bienvenido doctor']));

        Route::prefix('admin')->group(function () {
            Route::get('/disponibilidades', [DisponibilidadController::class, 'index']);
            Route::post('/disponibilidades', [DisponibilidadController::class, 'store']);
            Route::put('/disponibilidades/{disponibilidad}', [DisponibilidadController::class, 'update']);
            Route::patch('/disponibilidades/{disponibilidad}/toggle', [DisponibilidadController::class, 'toggle']);
            Route::delete('/disponibilidades/{disponibilidad}', [DisponibilidadController::class, 'destroy']);
        });
    });
});