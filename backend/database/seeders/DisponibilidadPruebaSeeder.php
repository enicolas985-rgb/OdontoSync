<?php

namespace Database\Seeders;

use App\Models\disponibilidad;
use Illuminate\Database\Seeder;

class DisponibilidadPruebaSeeder extends Seeder
{
    public function run(): void
    {
        // Lunes (1) a viernes (5): mañana y tarde, bloques de 30 minutos
        foreach ([1, 2, 3, 4, 5] as $dia) {
            disponibilidad::firstOrCreate(
                ['dia_semana' => $dia, 'hora_inicio' => '08:00:00'],
                ['hora_fin' => '12:00:00', 'duracion_bloque_min' => 30, 'activo' => true]
            );

            disponibilidad::firstOrCreate(
                ['dia_semana' => $dia, 'hora_inicio' => '14:00:00'],
                ['hora_fin' => '18:00:00', 'duracion_bloque_min' => 30, 'activo' => true]
            );
        }
    }
}