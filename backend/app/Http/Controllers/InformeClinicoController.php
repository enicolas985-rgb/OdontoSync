<?php

namespace App\Http\Controllers;

use App\Models\Cita;
use App\Models\InformeClinico;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Response;

class InformeClinicoController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $request->validate([

            'fecha' =>['nullable', 'date_format:Y-m-d'],
            'estado' =>['nullable', Rule::in(['pendiente', 'confirmada','reprogramada', 'cancelada','completada']) ],
        ]);

        $query = Cita::with([
            'paciente:id,name,email,telefono',
            'informe',
        ]);

        if ($request->filled('fecha')) {
            $query->whereDate('fecha', $request->input('fecha'));
        }

        if ($request->filled('estado')) {
            $query->where('estado', $request->input('estado'));
        }

        $citas = $query
            ->orderBy('fecha', 'asc')
            ->orderBy('hora_inicio', 'asc')
            ->get();

        return response()->json([
            'citas' => $citas,
        ], 200);
        
    }

    public function completar(Request $request, int $id): JsonResponse
    {
        $cita = Cita::with('informe')->find($id);

        if (!$cita) {
            return response()->json([
                'message' => 'La cita especificada no existe.',
            ], 404);
        }

        if ($cita->estado === 'cancelada') {
            return response()->json([
                'message' => 'No se puede generar informe para una cita cancelada.',
            ], 422);
        }

        if ($cita->estado === 'completada' || $cita->informe !== null) {
            return response()->json([
                'message' => 'Esta cita ya fue completada y ya posee un informe clínico registrado.',
            ], 422);
        }

        $validated = $request->validate([
            'diagnostico'             => ['required', 'string', 'min:5'],
            'procedimiento_realizado' => ['required', 'string', 'min:5'],
            'receta_medica'           => ['nullable', 'string'],
            'recomendaciones'         => ['nullable', 'string'],
        ], [
            'diagnostico.required'             => 'El diagnóstico clínico es obligatorio.',
            'diagnostico.min'                  => 'El diagnóstico debe tener al menos 5 caracteres.',
            'procedimiento_realizado.required' => 'Debe describir el procedimiento realizado.',
            'procedimiento_realizado.min'      => 'El procedimiento debe tener al menos 5 caracteres.',
        ]);

        $citaActualizada = DB::transaction(function () use ($cita, $validated) {
            InformeClinico::create([
                'cita_id'                 => $cita->id,
                'diagnostico'             => $validated['diagnostico'],
                'procedimiento_realizado' => $validated['procedimiento_realizado'],
                'receta_medica'           => $validated['receta_medica'] ?? null,
                'recomendaciones'         => $validated['recomendaciones'] ?? null,
            ]);

            $cita->update([
                'estado' => 'completada',
            ]);

            return $cita->fresh(['paciente:id,name,email,telefono', 'informe']);
        });

        return response()->json([
            'message' => 'Consulta finalizada e informe clínico guardado correctamente.',
            'cita'    => $citaActualizada,
        ], 201);
    }

    public function descargarPdf(Request $request, int $id): Response|JsonResponse
    {
        
            $cita = Cita::with(['paciente:id,name,email,telefono', 'informe'])->find($id);

            if (!$cita) {
                return response()->json([
                    'message' => 'La cita especificada no existe.',
                ], 404);
            }

            $usuarioActual = $request->user();

            $esDoctor = $usuarioActual->rol === 'doctor';
            $esDuenoDeCita = (int) $cita->paciente_id === (int) $usuarioActual->id;

            if (!$esDoctor && !$esDuenoDeCita) {
                return response()->json([
                    'message' => 'No tienes autorización para descargar el informe clínico de esta cita.',
                ], 403);
            }

            if ($cita->estado !== 'completada' || !$cita->informe) {
                return response()->json([
                    'message' => 'Esta cita aún no tiene un informe clínico generado.',
                ], 422);
            }

            $doctor = $esDoctor
                ? $usuarioActual
                : User::where('rol', 'doctor')->first();

            $pdf = Pdf::loadView('pdf.informe_clinico', [
                'cita'         => $cita,
                'paciente'     => $cita->paciente,
                'informe'      => $cita->informe,
                'doctor'       => $doctor,
                'fechaEmision' => now()->format('Y-m-d H:i'),
            ])->setPaper('letter', 'portrait');

            $nombreArchivo = sprintf('informe-clinico-cita-%d.pdf', $cita->id);

            return $pdf->download($nombreArchivo);
    }
}
