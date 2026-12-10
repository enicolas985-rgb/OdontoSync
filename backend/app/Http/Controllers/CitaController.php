<?php

namespace App\Http\Controllers;

use App\Models\cita;
use Illuminate\Http\Request;
use App\Models\disponibilidad;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class CitaController extends Controller
{
    // Devuelve las citas del paciente que está conectado
    public function misCitas(Request $request)
    {
        $citas = cita::where('paciente_id', $request->user()->id)
            ->orderBy('fecha', 'desc')
            ->orderBy('hora_inicio', 'desc')
            ->get();

        return response()->json($citas);
    }

        // Crea una cita para el paciente que está conectado
    public function store(Request $request)
    {
        // 1. Validar lo que envía el paciente
        $datos = $request->validate([
            'fecha'       => ['required', 'date', 'after_or_equal:today'],
            'hora_inicio' => ['required', 'date_format:H:i'],
            'motivo'      => ['required', 'string', 'max:255'],
        ]);

        // 2. ¿Ese día el doctor atiende a esa hora?
        $dia = Carbon::parse($datos['fecha'])->dayOfWeek; // 0 = domingo ... 6 = sábado

        $horario = disponibilidad::where('dia_semana', $dia)
            ->where('activo', true)
            ->where('hora_inicio', '<=', $datos['hora_inicio'])
            ->where('hora_fin', '>', $datos['hora_inicio'])
            ->first();

        if (!$horario) {
            return response()->json(['mensaje' => 'El doctor no atiende a esa hora.'], 422);
        }

        // 3. Calcular la hora de fin según la duración del bloque
        $inicio = Carbon::createFromFormat('H:i', $datos['hora_inicio']);
        $fin = $inicio->copy()->addMinutes($horario->duracion_bloque_min);

        if ($fin->format('H:i:s') > $horario->hora_fin) {
            return response()->json(['mensaje' => 'La cita se pasa del horario de atención.'], 422);
        }

        // 4. Guardar dentro de una transacción, revisando que la hora siga libre
        $nueva = DB::transaction(function () use ($request, $datos, $horario, $inicio, $fin) {
            // Bloquea el horario: si dos pacientes reservan a la vez, el segundo espera
            disponibilidad::where('id', $horario->id)->lockForUpdate()->first();

            $ocupada = cita::where('fecha', $datos['fecha'])
                ->where('estado', '!=', 'cancelada')
                ->where('hora_inicio', '<', $fin->format('H:i:s'))
                ->where('hora_fin', '>', $inicio->format('H:i:s'))
                ->exists();

            if ($ocupada) {
                return null;
            }

            return cita::create([
                'paciente_id' => $request->user()->id,
                'fecha'       => $datos['fecha'],
                'hora_inicio' => $inicio->format('H:i:s'),
                'hora_fin'    => $fin->format('H:i:s'),
                'motivo'      => $datos['motivo'],
                'estado'      => 'confirmada',
            ]);
        });

        if (!$nueva) {
            return response()->json(['mensaje' => 'Esa hora ya fue reservada.'], 409);
        }

        return response()->json($nueva, 201);
    }

        // Cancela una cita del paciente que está conectado
    public function cancelar(Request $request, cita $cita)
    {
        // Solo el dueño de la cita puede cancelarla
        if ((int) $cita->paciente_id !== (int) $request->user()->id) {
            return response()->json(['mensaje' => 'No tiene permiso para cancelar esta cita.'], 403);
        }

        // Una cita ya cancelada o completada no se puede cancelar
        if (in_array($cita->estado, ['cancelada', 'completada'])) {
            return response()->json(['mensaje' => 'Esta cita ya no se puede cancelar.'], 422);
        }

        $cita->update(['estado' => 'cancelada']);

        return response()->json($cita);
    }
}