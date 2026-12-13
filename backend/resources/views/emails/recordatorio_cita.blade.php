<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Recordatorio de Cita Odontológica</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f7f9; font-family: Arial, Helvetica, sans-serif; color: #1e293b;">
    <table width="100%" cellpadding="0" cellspacing="0" style="padding: 24px 12px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 10px; border: 1px solid #e2e8f0; overflow: hidden;">
                    <tr>
                        <td style="background-color: #0f766e; padding: 20px 28px; color: #ffffff;">
                            <h1 style="margin: 0; font-size: 20px;">OdontoSync Clínica Odontológica</h1>
                            <p style="margin: 4px 0 0; font-size: 13px; color: #ccfbf1;">Recordatorio de próxima consulta</p>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding: 28px;">
                            <p style="margin: 0 0 14px; font-size: 15px;">
                                Hola, <strong>{{ $cita->paciente->name }}</strong>:
                            </p>
                            <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #334155;">
                                Te recordamos que tienes una cita odontológica programada para las próximas <strong>24 horas</strong>. Estos son los detalles de tu reserva:
                            </p>

                            <table width="100%" cellpadding="10" cellspacing="0" style="background-color: #f0fdfa; border: 1px solid #99f6e4; border-radius: 8px; margin-bottom: 20px; font-size: 14px;">
                                <tr>
                                    <td style="border-bottom: 1px solid #ccfbf1; width: 35%; color: #0f766e;"><strong>Fecha:</strong></td>
                                    <td style="border-bottom: 1px solid #ccfbf1;">{{ $cita->fecha }}</td>
                                </tr>
                                <tr>
                                    <td style="border-bottom: 1px solid #ccfbf1; color: #0f766e;"><strong>Horario:</strong></td>
                                    <td style="border-bottom: 1px solid #ccfbf1;">
                                        {{ substr($cita->hora_inicio, 0, 5) }} - {{ substr($cita->hora_fin, 0, 5) }}
                                    </td>
                                </tr>
                                <tr>
                                    <td style="border-bottom: 1px solid #ccfbf1; color: #0f766e;"><strong>Motivo:</strong></td>
                                    <td style="border-bottom: 1px solid #ccfbf1;">{{ $cita->motivo }}</td>
                                </tr>
                                <tr>
                                    <td style="color: #0f766e;"><strong>Estado:</strong></td>
                                    <td style="text-transform: capitalize;">{{ $cita->estado }}</td>
                                </tr>
                            </table>

                            <p style="margin: 0 0 12px; font-size: 13px; color: #475569; line-height: 1.5;">
                                <strong>Recomendaciones:</strong> Por favor llega 10 minutos antes de tu hora programada. Si necesitas reprogramar o cancelar tu cita, hazlo con anticipación desde tu portal de paciente.
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td style="background-color: #f8fafc; padding: 16px 28px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b; text-align: center;">
                            Este es un mensaje automático enviado por OdontoSync. Por favor no respondas a este correo.
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>