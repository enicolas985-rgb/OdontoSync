<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Informe Clínico #{{ $informe->id }}</title>
    <style>
        @page {
            margin: 28px 36px;
        }
        body {
            font-family: DejaVu Sans, Helvetica, Arial, sans-serif;
            font-size: 12px;
            color: #1e293b;
            line-height: 1.5;
        }
        /* Encabezado */
        .header-table {
            width: 100%;
            border-bottom: 2px solid #0f766e;
            padding-bottom: 12px;
            margin-bottom: 18px;
        }
        .clinic-name {
            font-size: 20px;
            font-weight: bold;
            color: #0f766e;
            margin: 0;
        }
        .clinic-sub {
            font-size: 11px;
            color: #64748b;
            margin: 2px 0 0 0;
        }
        .doc-meta {
            text-align: right;
            font-size: 11px;
            color: #334155;
        }
        .doc-badge {
            display: inline-block;
            background-color: #f0fdfa;
            color: #0f766e;
            border: 1px solid #99f6e4;
            padding: 3px 8px;
            border-radius: 4px;
            font-weight: bold;
            margin-bottom: 4px;
        }

        /* Caja de datos del paciente y cita */
        .info-table {
            width: 100%;
            border-collapse: collapse;
            background-color: #f8fafc;
            border: 1px solid #cbd5e1;
            margin-bottom: 20px;
        }
        .info-table td {
            padding: 8px 12px;
            border: 1px solid #e2e8f0;
            vertical-align: top;
            width: 50%;
        }
        .label {
            font-size: 10px;
            text-transform: uppercase;
            color: #64748b;
            font-weight: bold;
            display: block;
            margin-bottom: 2px;
        }
        .value {
            font-size: 12px;
            color: #0f172a;
        }

        /* Secciones clínicas */
        .section {
            margin-bottom: 16px;
            border: 1px solid #e2e8f0;
            border-radius: 4px;
        }
        .section-title {
            background-color: #0f766e;
            color: #ffffff;
            font-size: 11px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            padding: 6px 12px;
        }
        .section-title-secondary {
            background-color: #e2e8f0;
            color: #1e293b;
        }
        .section-body {
            padding: 10px 12px;
            white-space: pre-line;
            font-size: 12px;
            color: #1e293b;
        }

        /* Firma y pie de página */
        .signature-box {
            margin-top: 42px;
            width: 260px;
            text-align: center;
        }
        .signature-line {
            border-top: 1px solid #334155;
            padding-top: 6px;
            font-size: 11px;
            color: #0f172a;
        }
        .footer {
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            border-top: 1px solid #cbd5e1;
            padding-top: 6px;
            font-size: 10px;
            color: #64748b;
            text-align: center;
        }
    </style>
</head>
<body>

    <table class="header-table">
        <tr>
            <td>
                <p class="clinic-name">OdontoSync Clínica Odontológica</p>
                <p class="clinic-sub">Atención Integral y Especializada · Historia Clínica Digital</p>
            </td>
            <td class="doc-meta">
                <div class="doc-badge">INFORME CLÍNICO #{{ str_pad($informe->id, 5, '0', STR_PAD_LEFT) }}</div><br>
                <strong>Fecha de emisión:</strong> {{ $fechaEmision }}<br>
                <strong>Cita ID:</strong> #{{ $cita->id }}
            </td>
        </tr>
    </table>

    <table class="info-table">
        <tr>
            <td>
                <span class="label">Paciente</span>
                <span class="value">{{ $paciente->name }}</span>
            </td>
            <td>
                <span class="label">Contacto</span>
                <span class="value">{{ $paciente->email }} {{ $paciente->telefono ? '· Tel: ' . $paciente->telefono : '' }}</span>
            </td>
        </tr>
        <tr>
            <td>
                <span class="label">Fecha y Horario de Atención</span>
                <span class="value">
                    {{ $cita->fecha }} ({{ substr($cita->hora_inicio, 0, 5) }} - {{ substr($cita->hora_fin, 0, 5) }})
                </span>
            </td>
            <td>
                <span class="label">Odontólogo Tratante</span>
                <span class="value">Dr(a). {{ $doctor->name ?? 'Especialista Clínico' }}</span>
            </td>
        </tr>
        <tr>
            <td colspan="2">
                <span class="label">Motivo de Consulta</span>
                <span class="value">{{ $cita->motivo }}</span>
            </td>
        </tr>
    </table>

    <div class="section">
        <div class="section-title">1. Diagnóstico Clínico</div>
        <div class="section-body">{{ $informe->diagnostico }}</div>
    </div>

    <div class="section">
        <div class="section-title">2. Procedimiento Realizado</div>
        <div class="section-body">{{ $informe->procedimiento_realizado }}</div>
    </div>

    <div class="section">
        <div class="section-title section-title-secondary">3. Receta Médica / Prescripción</div>
        <div class="section-body">{{ $informe->receta_medica ?: 'No se prescribieron medicamentos en esta consulta.' }}</div>
    </div>

    <div class="section">
        <div class="section-title section-title-secondary">4. Recomendaciones y Cuidados Post-Consulta</div>
        <div class="section-body">{{ $informe->recomendaciones ?: 'Mantener higiene oral habitual y asistir a control según indicación.' }}</div>
    </div>

    <div class="signature-box">
        <div class="signature-line">
            <strong>Dr(a). {{ $doctor->name ?? 'Odontólogo Tratante' }}</strong><br>
            OdontoSync Clínica Odontológica
        </div>
    </div>

    <div class="footer">
        Documento clínico generado electrónicamente por OdontoSync · Confidencial para uso exclusivo del paciente y personal médico.
    </div>

</body>
</html>