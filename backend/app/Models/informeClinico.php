<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class informeClinico extends Model
{
    protected $table = 'informe_clinico';
    protected $fillable = [
        'cita_id',
        'diagnostico',
        'tratamiento',
        'observaciones'
    ];
    public function cita()
    {
        return $this->belongsTo(cita::class, 'cita_id');
    }
}
