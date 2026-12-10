<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class disponibilidad extends Model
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
            'activo' => 'boolean',
        ];
    }
}