<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\CitaController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// ===== Dev 2: reservas y portal del paciente =====
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/mis-citas', [CitaController::class, 'misCitas']);
    Route::post('/citas', [CitaController::class, 'store']);
    Route::patch('/citas/{cita}/cancelar', [CitaController::class, 'cancelar']);
});

Route::get('/horas-libres', [CitaController::class, 'horasLibres']);