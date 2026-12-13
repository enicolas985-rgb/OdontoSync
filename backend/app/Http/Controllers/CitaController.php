<?php

namespace App\Http\Controllers;

use App\Models\Cita;
use Illuminate\Http\Request;
use App\Models\Disponibilidad;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class CitaController extends Controller
{
    // Devuelve las citas del paciente que está conectado
    public function misCitas(Request $request)
    {
        $citas = Cita::where('paciente_id', $request->user()->id)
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

        $horario = Disponibilidad::where('dia_semana', $dia)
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
            Disponibilidad::where('id', $horario->id)->lockForUpdate()->first();

            $ocupada = Cita::where('fecha', $datos['fecha'])
                ->where('estado', '!=', 'cancelada')
                ->where('hora_inicio', '<', $fin->format('H:i:s'))
                ->where('hora_fin', '>', $inicio->format('H:i:s'))
                ->exists();

            if ($ocupada) {
                return null;
            }

            return Cita::create([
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

    // Reagenda una cita del paciente conectado
public function reagendar(Request $request, Cita $cita)
{
    // Verificar que la cita pertenezca al paciente
    if ((int) $cita->paciente_id !== (int) $request->user()->id) {
        return response()->json([
            'mensaje' => 'No tiene permiso para reagendar esta cita.'
        ], 403);
    }

    // Solo se pueden reagendar citas confirmadas
    if ($cita->estado !== 'confirmada') {
        return response()->json([
            'mensaje' => 'Esta cita no se puede reagendar.'
        ], 422);
    }

    // Validar la nueva fecha y hora
    $datos = $request->validate([
        'fecha' => ['required', 'date', 'after_or_equal:today'],
        'hora_inicio' => ['required', 'date_format:H:i'],
    ]);

    // Buscar el horario de atención del doctor
    $dia = Carbon::parse($datos['fecha'])->dayOfWeek;

    $horario = Disponibilidad::where('dia_semana', $dia)
        ->where('activo', true)
        ->where('hora_inicio', '<=', $datos['hora_inicio'])
        ->where('hora_fin', '>', $datos['hora_inicio'])
        ->first();

    if (!$horario) {
        return response()->json([
            'mensaje' => 'El doctor no atiende a esa hora.'
        ], 422);
    }

    // Calcular la hora de finalización
    $inicio = Carbon::createFromFormat('H:i', $datos['hora_inicio']);
    $fin = $inicio->copy()->addMinutes($horario->duracion_bloque_min);

    if ($fin->format('H:i:s') > $horario->hora_fin) {
        return response()->json([
            'mensaje' => 'La cita supera el horario de atención.'
        ], 422);
    }

    // Actualizar la cita verificando que el nuevo horario esté libre
    $actualizada = DB::transaction(function () use (
        $cita, $datos, $horario, $inicio, $fin
    ) {
        Disponibilidad::where('id', $horario->id)
            ->lockForUpdate()
            ->first();

        $ocupada = Cita::where('fecha', $datos['fecha'])
            ->where('id', '!=', $cita->id)
            ->where('estado', '!=', 'cancelada')
            ->where('hora_inicio', '<', $fin->format('H:i:s'))
            ->where('hora_fin', '>', $inicio->format('H:i:s'))
            ->exists();

        if ($ocupada) {
            return false;
        }

        $cita->update([
            'fecha' => $datos['fecha'],
            'hora_inicio' => $inicio->format('H:i:s'),
            'hora_fin' => $fin->format('H:i:s'),
        ]);

        return true;
    });

    if (!$actualizada) {
        return response()->json([
            'mensaje' => 'Esa hora ya fue reservada.'
        ], 409);
    }

    return response()->json([
        'mensaje' => 'Cita reagendada correctamente.',
        'cita' => $cita->fresh()
    ]);
}

        // Cancela una cita del paciente que está conectado
    public function cancelar(Request $request, Cita $cita)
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

        // Devuelve las horas libres de un día para que el paciente elija
    public function horasLibres(Request $request)
    {
        $datos = $request->validate([
            'fecha' => ['required', 'date', 'after_or_equal:today'],
        ]);

        $dia = Carbon::parse($datos['fecha']);
        $fecha = $dia->toDateString();

        // Horarios que el doctor atiende ese día de la semana
        $horarios = Disponibilidad::where('dia_semana', $dia->dayOfWeek)
            ->where('activo', true)
            ->orderBy('hora_inicio')
            ->get();

        // Citas ya ocupadas ese día (las canceladas no cuentan)
        $ocupadas = Cita::where('fecha', $fecha)
            ->where('estado', '!=', 'cancelada')
            ->get();

        $libres = [];

        foreach ($horarios as $horario) {
            $inicio = Carbon::parse($fecha . ' ' . $horario->hora_inicio);
            $finHorario = Carbon::parse($fecha . ' ' . $horario->hora_fin);

            // Corta el horario en bloques (por ejemplo, de 30 minutos)
            while ($inicio->copy()->addMinutes($horario->duracion_bloque_min)->lte($finHorario)) {
                $finBloque = $inicio->copy()->addMinutes($horario->duracion_bloque_min);

                // ¿Este bloque se cruza con alguna cita ocupada?
                $choca = $ocupadas->contains(function ($c) use ($fecha, $inicio, $finBloque) {
                    $citaInicio = Carbon::parse($fecha . ' ' . $c->hora_inicio);
                    $citaFin = Carbon::parse($fecha . ' ' . $c->hora_fin);
                    return $citaInicio->lt($finBloque) && $citaFin->gt($inicio);
                });

                // Si el día es hoy, no se ofrecen horas que ya pasaron
                $yaPaso = $inicio->lte(now());

                if (!$choca && !$yaPaso) {
                    $libres[] = $inicio->format('H:i');
                }

                $inicio->addMinutes($horario->duracion_bloque_min);
            }
        }

        return response()->json([
            'fecha' => $fecha,
            'horas_libres' => $libres,
        ]);
    }
}