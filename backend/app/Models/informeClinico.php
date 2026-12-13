<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class informeClinico extends Model
{
    protected $table = 'informe_clinico';
    protected $fillable = [
        'cita_id',
        'diagnostico',
        'procedimiento_realizado',
        'receta_medica',
        'recomendaciones',
    ];
    public function cita()
    {
        return $this->belongsTo(cita::class, 'cita_id');
    }
}
