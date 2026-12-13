<?php

namespace App\Console\Commands;

use App\Mail\RecordatorioCitaMail;
use App\Models\Cita;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

class EnviarRecordatoriosCitas extends Command
{

    protected $signature = 'citas:enviar-recordatorios';


    protected $description = 'Envía recordatorios por correo electrónico para citas activas dentro de las próximas 24 horas';

    public function handle(): int
    {
        $ahora = now();
        $limite24Horas = now()->copy()->addHours(24);

        $citasPendientes = Cita::with('paciente:id,name,email')
            ->whereIn('estado', ['confirmada', 'reprogramada'])
            ->where('recordatorio_enviado', false)
            ->whereRaw('TIMESTAMP(fecha, hora_inicio) > ?', [$ahora->format('Y-m-d H:i:s')])
            ->whereRaw('TIMESTAMP(fecha, hora_inicio) <= ?', [$limite24Horas->format('Y-m-d H:i:s')])
            ->get();

        if ($citasPendientes->isEmpty()) {
            $this->info('No hay citas pendientes de recordatorio en las próximas 24 horas.');
            return self::SUCCESS;
        }

        $enviados = 0;

        foreach ($citasPendientes as $cita) {
            if (!$cita->paciente || empty($cita->paciente->email)) {
                continue;
            }

            try {
                Mail::to($cita->paciente->email)->send(new RecordatorioCitaMail($cita));

                $cita->update([
                    'recordatorio_enviado' => true,
                ]);

                $enviados++;
                $this->info("Recordatorio enviado a {$cita->paciente->email} (Cita #{$cita->id})");
            } catch (Throwable $e) {
                Log::error("Error enviando recordatorio para la cita #{$cita->id}: {$e->getMessage()}");
                $this->error("Falló el envío para la cita #{$cita->id}: {$e->getMessage()}");
            }
        }

        $this->info("Proceso finalizado. Total de recordatorios enviados: {$enviados}.");

        return self::SUCCESS;
    }
}