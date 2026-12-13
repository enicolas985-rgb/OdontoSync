<?php

namespace Database\Seeders;

use App\Models\Cita;
use App\Models\User;
use Illuminate\Database\Seeder;

class CitaPruebaSeeder extends Seeder
{
    public function run(): void
    {
        $paciente = User::firstOrCreate(
            ['email' => 'paciente@clinica.com'],
            [
                'name'     => 'María Fernanda Gómez',
                'telefono' => '3105551234',
                'password' => bcrypt('12345678'),
                'rol'      => 'paciente',
            ]
        );

        Cita::forceCreate([
            'paciente_id' => $paciente->id,
            'fecha'       => now()->toDateString(),
            'hora_inicio' => '09:00:00',
            'hora_fin'    => '09:30:00',
            'motivo'      => 'Dolor agudo en molar inferior derecho y sensibilidad al frío',
            'estado'      => 'confirmada',
        ]);

        Cita::forceCreate([
            'paciente_id' => $paciente->id,
            'fecha'       => now()->toDateString(),
            'hora_inicio' => '10:00:00',
            'hora_fin'    => '10:30:00',
            'motivo'      => 'Control de ortodoncia y limpieza general',
            'estado'      => 'confirmada',
        ]);
    }
}