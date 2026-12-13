<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Disponibilidad extends Model
{
    protected $table = 'disponibilidad';

    protected $fillable = [
        'dia_semana',
        'hora_inicio',
        'hora_fin',
        'duracion_bloque_min',
        'activo',
    ];

    protected function casts(): array
    {
        return [
            'dia_semana' => 'integer',
            'duracion_bloque_min' => 'integer',
            'activo' => 'boolean',
        ];
    }
}
