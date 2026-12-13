<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Cita extends Model
{
    protected $table = 'cita';
    protected $fillable = [
        'paciente_id',
        'fecha',
        'hora_inicio',
        'hora_fin',
        'motivo',
        'estado',
        'recordatorio_enviado',
    ];

    public function paciente(): BelongsTo
    {
        return $this->belongsTo(User::class, 'paciente_id');
    }
    public function informe()
    {
        return $this->hasOne(informeClinico::class, 'cita_id');
    }
}
