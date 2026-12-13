<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Disponibilidad;

class DisponibilidadController extends Controller
{
    public function index(){
        $horarios = Disponibilidad::orderBy('dia_semana')
        ->orderBy('hora_inicio')
        ->get();
        return response()->json($horarios);
    }
    public function store(Request $request){
        $data = $this->validarDatos($request);
        if($this->haySolapamiento($data['dia_semana'], $data['hora_inicio'], $data['hora_fin'])){
            return response()->json(['message'=>'Ya existe un bloque horario que se cruza con ese rango en el mismo dia'], 422);
        }
        $disponibilidad = Disponibilidad::create($data);

        return response()->json($disponibilidad, 201);
    }
    public function update(Request $request, Disponibilidad $disponibilidad)
    {
        $data = $this->validarDatos($request);

        if ($this->haySolapamiento($data['dia_semana'], $data['hora_inicio'], $data['hora_fin'], $disponibilidad->id)) {
            return response()->json([
                'message' => 'Ya existe un bloque horario que se cruza con ese rango en el mismo día',
            ], 422);
        }

        $disponibilidad->update($data);

        return response()->json($disponibilidad);
    }

    public function toggle(Disponibilidad $disponibilidad){
        $disponibilidad->activo = !$disponibilidad->activo;
        $disponibilidad->save();
        return response()->json($disponibilidad);
    }
    public function destroy(Disponibilidad $disponibilidad){
        $disponibilidad->delete();
        return response()->json(['message'=>'Bloque horario eliminado correctamente']);
    }
    private function validarDatos(Request $request): array
    {
        return $request->validate([
            'dia_semana'          => 'required|integer|min:0|max:6',
            'hora_inicio'         => 'required|date_format:H:i',
            'hora_fin'            => 'required|date_format:H:i|after:hora_inicio',
            'duracion_bloque_min' => 'required|integer|in:15,20,30,45,60',
            'activo'              => 'sometimes|boolean',
        ], [
            'dia_semana.min'         => 'El día de la semana debe estar entre 0 (Domingo) y 6 (Sábado).',
            'dia_semana.max'         => 'El día de la semana debe estar entre 0 (Domingo) y 6 (Sábado).',
            'hora_inicio.date_format'=> 'La hora de inicio debe usar el formato HH:MM (ej. 08:00).',
            'hora_fin.date_format'   => 'La hora de fin debe usar el formato HH:MM (ej. 12:00).',
            'hora_fin.after'         => 'La hora de fin debe ser posterior a la hora de inicio.',
            'duracion_bloque_min.in' => 'La duración de cada cita debe ser de 15, 20, 30, 45 o 60 minutos.',
        ]);
    }
    private function haySolapamiento(int $diaSemana, string $inicio, string $fin, ?int $excluirId = null): bool
    {
        return Disponibilidad::where('dia_semana', $diaSemana)
            ->when($excluirId, fn ($q) => $q->where('id', '!=', $excluirId))
            ->where('hora_inicio', '<', $fin . ':00')
            ->where('hora_fin', '>', $inicio . ':00')
            ->exists();
    }
    public function activas()
{
    $horarios = Disponibilidad::where('activo', true)
        ->orderBy('dia_semana')
        ->orderBy('hora_inicio')
        ->get([
            'id',
            'dia_semana',
            'hora_inicio',
            'hora_fin',
            'duracion_bloque_min',
            'activo',
        ]);

    return response()->json($horarios);
}
}