import { useState } from 'react';
import api from '../api/axios';

export default function BotonDescargarPdf({
    citaId,
    className = 'btn btn-outline btn-sm',
    texto = 'Descargar PDF',
}) {
    const [descargando, setDescargando] = useState(false);

    const handleDescargar = async () => {
        setDescargando(true);
        try {
            const response = await api.get(`/citas/${citaId}/pdf`, {
                responseType: 'blob',
            });

            const blob = new Blob([response.data], { type: 'application/pdf' });
            const urlTemporal = window.URL.createObjectURL(blob);

            const enlace = document.createElement('a');
            enlace.href = urlTemporal;
            enlace.setAttribute('download', `informe-clinico-cita-${citaId}.pdf`);
            document.body.appendChild(enlace);
            enlace.click();

            enlace.remove();
            window.URL.revokeObjectURL(urlTemporal);
        } catch (err) {
            let mensajeError = 'No se pudo descargar el informe en PDF.';


            if (err.response?.data instanceof Blob) {
                try {
                    const textoError = await err.response.data.text();
                    const jsonError = JSON.parse(textoError);
                    if (jsonError.message) mensajeError = jsonError.message;
                } catch {

                }
            }

            alert(mensajeError);
        } finally {
            setDescargando(false);
        }
    };

    return (
        <button
            type="button"
            className={className}
            onClick={handleDescargar}
            disabled={descargando}
        >
            {descargando ? 'Generando PDF...' : texto}
        </button>
    );
}