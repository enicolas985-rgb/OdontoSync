import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/useAuth';
import './AdminPanel.css';
import BotonDescargarPdf from '../components/BotonDescargarPdf';


const obtenerFechaLocalHoy = () => new Date().toLocaleDateString('en-CA');

const ESTADO_LABELS = {
    pendiente: 'Pendiente',
    confirmada: 'Confirmada',
    reprogramada: 'Reprogramada',
    cancelada: 'Cancelada',
    completada: 'Completada',
};

export default function AdminPanel() {
    const { user, logout } = useAuth();

    const [citas, setCitas] = useState([]);
    const [fechaFiltro, setFechaFiltro] = useState(obtenerFechaLocalHoy);
    const [estadoFiltro, setEstadoFiltro] = useState('');
    const [cargando, setCargando] = useState(true);
    const [errorCarga, setErrorCarga] = useState('');
    const [notificacion, setNotificacion] = useState('');

    const [citaEnAtencion, setCitaEnAtencion] = useState(null);
    const [formInforme, setFormInforme] = useState({
        diagnostico: '',
        procedimiento_realizado: '',
        receta_medica: '',
        recomendaciones: '',
    });
    const [guardando, setGuardando] = useState(false);
    const [erroresForm, setErroresForm] = useState({});
    const [errorGeneralForm, setErrorGeneralForm] = useState('');

    const [citaVistaInforme, setCitaVistaInforme] = useState(null);

    const cargarCitas = useCallback(async () => {
        setCargando(true);
        setErrorCarga('');
        try {
            const params = {};
            if (fechaFiltro) params.fecha = fechaFiltro;
            if (estadoFiltro) params.estado = estadoFiltro;

            const { data } = await api.get('/admin/citas', { params });
            setCitas(data.citas || []);
        } catch (err) {
            setErrorCarga(
                err.response?.data?.message || 'Error al cargar la agenda clínica.'
            );
        } finally {
            setCargando(false);
        }
    }, [fechaFiltro, estadoFiltro]);

    useEffect(() => {
        cargarCitas();
    }, [cargarCitas]);

    const abrirModalAtencion = (cita) => {
        setCitaEnAtencion(cita);
        setFormInforme({
            diagnostico: '',
            procedimiento_realizado: '',
            receta_medica: '',
            recomendaciones: '',
        });
        setErroresForm({});
        setErrorGeneralForm('');
    };

    const cerrarModalAtencion = () => {
        if (guardando) return;
        setCitaEnAtencion(null);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormInforme((prev) => ({ ...prev, [name]: value }));
        if (erroresForm[name]) {
            setErroresForm((prev) => ({ ...prev, [name]: null }));
        }
    };

    const handleGuardarInforme = async (e) => {
        e.preventDefault();
        if (!citaEnAtencion) return;

        setGuardando(true);
        setErroresForm({});
        setErrorGeneralForm('');

        try {
            const { data } = await api.post(
                `/citas/${citaEnAtencion.id}/completar`,
                formInforme
            );

            setCitas((prev) =>
                prev.map((c) => (c.id === data.cita.id ? data.cita : c))
            );

            setNotificacion(
                `Consulta de ${citaEnAtencion.paciente?.name} completada con éxito.`
            );
            setTimeout(() => setNotificacion(''), 4500);
            setCitaEnAtencion(null);
        } catch (err) {
            if (err.response?.status === 422 && err.response?.data?.errors) {
                setErroresForm(err.response.data.errors);
            } else {
                setErrorGeneralForm(
                    err.response?.data?.message ||
                    'Ocurrió un error al guardar el informe clínico.'
                );
            }
        } finally {
            setGuardando(false);
        }
    };

    const formatearHora = (hora) => (hora ? hora.slice(0, 5) : '--:--');

    const totalCitas = citas.length;
    const pendientesPorAtender = citas.filter((c) =>
        ['pendiente', 'confirmada', 'reprogramada'].includes(c.estado)
    ).length;
    const completadas = citas.filter((c) => c.estado === 'completada').length;

    return (
        <div className="admin-layout">
            <header className="admin-header">
                <div>
                    <h1>Panel Clínico Odontológico</h1>
                    <p className="admin-subtitle">
                        Dr(a). <strong>{user?.name}</strong> · Gestión de Agenda e Informes
                    </p>
                </div>
                <button type="button" className="btn btn-outline" onClick={logout}>
                    Cerrar sesión
                </button>
            </header>

            <main className="admin-container">
                {notificacion && (
                    <div className="alert alert-success" role="status">
                        {notificacion}
                    </div>
                )}

                <section className="kpi-grid">
                    <div className="kpi-card">
                        <span className="kpi-label">Citas mostradas</span>
                        <strong className="kpi-value">{totalCitas}</strong>
                    </div>
                    <div className="kpi-card kpi-pending">
                        <span className="kpi-label">Por atender</span>
                        <strong className="kpi-value">{pendientesPorAtender}</strong>
                    </div>
                    <div className="kpi-card kpi-done">
                        <span className="kpi-label">Completadas</span>
                        <strong className="kpi-value">{completadas}</strong>
                    </div>
                </section>

                <section className="filters-bar">
                    <div className="filter-group">
                        <label htmlFor="fechaFiltro">Fecha de agenda</label>
                        <div className="date-controls">
                            <input
                                id="fechaFiltro"
                                type="date"
                                value={fechaFiltro}
                                onChange={(e) => setFechaFiltro(e.target.value)}
                            />
                            <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => setFechaFiltro(obtenerFechaLocalHoy())}
                            >
                                Hoy
                            </button>
                            {fechaFiltro && (
                                <button
                                    type="button"
                                    className="btn btn-ghost btn-sm"
                                    onClick={() => setFechaFiltro('')}
                                >
                                    Ver todas
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="filter-group">
                        <label htmlFor="estadoFiltro">Estado</label>
                        <select
                            id="estadoFiltro"
                            value={estadoFiltro}
                            onChange={(e) => setEstadoFiltro(e.target.value)}
                        >
                            <option value="">Todos los estados</option>
                            <option value="confirmada">Confirmada</option>
                            <option value="reprogramada">Reprogramada</option>
                            <option value="pendiente">Pendiente</option>
                            <option value="completada">Completada</option>
                            <option value="cancelada">Cancelada</option>
                        </select>
                    </div>

                    <div className="filter-actions">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={cargarCitas}
                            disabled={cargando}
                        >
                            {cargando ? 'Actualizando...' : 'Actualizar'}
                        </button>
                    </div>
                </section>

                <section className="table-card">
                    {errorCarga ? (
                        <div className="alert alert-error">{errorCarga}</div>
                    ) : cargando ? (
                        <div className="empty-state">Cargando citas de la agenda...</div>
                    ) : citas.length === 0 ? (
                        <div className="empty-state">
                            No hay citas registradas para los filtros seleccionados.
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="citas-table">
                                <thead>
                                    <tr>
                                        <th>Fecha y Horario</th>
                                        <th>Paciente</th>
                                        <th>Motivo de consulta</th>
                                        <th>Estado</th>
                                        <th>Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {citas.map((cita) => {
                                        const esAtendible = [
                                            'pendiente',
                                            'confirmada',
                                            'reprogramada',
                                        ].includes(cita.estado);

                                        return (
                                            <tr key={cita.id}>
                                                <td>
                                                    <div className="cell-primary">{cita.fecha}</div>
                                                    <div className="cell-secondary">
                                                        {formatearHora(cita.hora_inicio)} -{' '}
                                                        {formatearHora(cita.hora_fin)}
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="cell-primary">
                                                        {cita.paciente?.name || 'Paciente no disponible'}
                                                    </div>
                                                    <div className="cell-secondary">
                                                        {cita.paciente?.telefono || 'Sin teléfono'} ·{' '}
                                                        {cita.paciente?.email}
                                                    </div>
                                                </td>
                                                <td className="cell-motivo">{cita.motivo}</td>
                                                <td>
                                                    <span className={`badge badge-${cita.estado}`}>
                                                        {ESTADO_LABELS[cita.estado] || cita.estado}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="actions-cell">
                                                        {esAtendible && (
                                                            <button
                                                                type="button"
                                                                className="btn btn-primary btn-sm"
                                                                onClick={() => abrirModalAtencion(cita)}
                                                            >
                                                                Cerrar consulta
                                                            </button>
                                                        )}

                                                        {cita.estado === 'completada' && cita.informe && (
                                                            <>
                                                            <button
                                                                type="button"
                                                                className="btn btn-secondary btn-sm"
                                                                onClick={() => setCitaVistaInforme(cita)}
                                                            >
                                                                Ver informe
                                                            </button>
                                                            <BotonDescargarPdf citaId={cita.id} />    
                                                            </>     
                                                        )}

                                                    {cita.estado === 'cancelada' && (
                                                        <span className="text-muted">Sin acciones</span>
                                                    )}
                                                </div>
                                            </td>
                                            </tr>
                                );
                                    })}
                            </tbody>
                        </table>
                        </div>
                    )}
            </section>
        </main>

            {
        citaEnAtencion && (
            <div className="modal-backdrop" onClick={cerrarModalAtencion}>
                <div
                    className="modal-box"
                    onClick={(e) => e.stopPropagation()}
                    role="dialog"
                    aria-modal="true"
                >
                    <div className="modal-header">
                        <h2>Cerrar Consulta e Informe Clínico</h2>
                        <button
                            type="button"
                            className="modal-close"
                            onClick={cerrarModalAtencion}
                            aria-label="Cerrar"
                        >
                            ×
                        </button>
                    </div>

                    <div className="patient-banner">
                        <div>
                            <strong>Paciente:</strong> {citaEnAtencion.paciente?.name}
                        </div>
                        <div>
                            <strong>Horario:</strong> {citaEnAtencion.fecha} (
                            {formatearHora(citaEnAtencion.hora_inicio)} -{' '}
                            {formatearHora(citaEnAtencion.hora_fin)})
                        </div>
                        <div>
                            <strong>Motivo:</strong> {citaEnAtencion.motivo}
                        </div>
                    </div>

                    {errorGeneralForm && (
                        <div className="alert alert-error">{errorGeneralForm}</div>
                    )}

                    <form onSubmit={handleGuardarInforme} className="modal-form">
                        <div className="form-field">
                            <label htmlFor="diagnostico">
                                Diagnóstico clínico <span className="required">*</span>
                            </label>
                            <textarea
                                id="diagnostico"
                                name="diagnostico"
                                rows="3"
                                required
                                placeholder="Ej: Caries dental profunda en pieza 36 sin compromiso pulpar..."
                                value={formInforme.diagnostico}
                                onChange={handleInputChange}
                            />
                            {erroresForm.diagnostico && (
                                <span className="field-error">
                                    {erroresForm.diagnostico[0]}
                                </span>
                            )}
                        </div>

                        <div className="form-field">
                            <label htmlFor="procedimiento_realizado">
                                Procedimiento realizado <span className="required">*</span>
                            </label>
                            <textarea
                                id="procedimiento_realizado"
                                name="procedimiento_realizado"
                                rows="3"
                                required
                                placeholder="Ej: Profilaxis ultrasónica, aislamiento absoluto y restauración con resina fotocurable..."
                                value={formInforme.procedimiento_realizado}
                                onChange={handleInputChange}
                            />
                            {erroresForm.procedimiento_realizado && (
                                <span className="field-error">
                                    {erroresForm.procedimiento_realizado[0]}
                                </span>
                            )}
                        </div>

                        <div className="form-field">
                            <label htmlFor="receta_medica">Receta médica (Opcional)</label>
                            <textarea
                                id="receta_medica"
                                name="receta_medica"
                                rows="2"
                                placeholder="Ej: Ibuprofeno 400mg cada 8 horas por 3 días en caso de dolor..."
                                value={formInforme.receta_medica}
                                onChange={handleInputChange}
                            />
                        </div>

                        <div className="form-field">
                            <label htmlFor="recomendaciones">
                                Recomendaciones post-consulta (Opcional)
                            </label>
                            <textarea
                                id="recomendaciones"
                                name="recomendaciones"
                                rows="2"
                                placeholder="Ej: Evitar alimentos muy fríos o duros durante las próximas 24 horas..."
                                value={formInforme.recomendaciones}
                                onChange={handleInputChange}
                            />
                        </div>

                        <div className="modal-footer">
                            <button
                                type="button"
                                className="btn btn-ghost"
                                onClick={cerrarModalAtencion}
                                disabled={guardando}
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={guardando}
                            >
                                {guardando
                                    ? 'Guardando informe...'
                                    : 'Finalizar consulta y guardar'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )
    }

    {
        citaVistaInforme && (
            <div
                className="modal-backdrop"
                onClick={() => setCitaVistaInforme(null)}
            >
                <div
                    className="modal-box"
                    onClick={(e) => e.stopPropagation()}
                    role="dialog"
                    aria-modal="true"
                >
                    <div className="modal-header">
                        <h2>Informe Clínico #{citaVistaInforme.informe?.id}</h2>
                        <button
                            type="button"
                            className="modal-close"
                            onClick={() => setCitaVistaInforme(null)}
                        >
                            ×
                        </button>
                    </div>

                    <div className="patient-banner">
                        <div>
                            <strong>Paciente:</strong> {citaVistaInforme.paciente?.name}
                        </div>
                        <div>
                            <strong>Fecha de atención:</strong> {citaVistaInforme.fecha} ·{' '}
                            {formatearHora(citaVistaInforme.hora_inicio)}
                        </div>
                    </div>

                    <div className="informe-readonly">
                        <div className="informe-block">
                            <h4>Diagnóstico</h4>
                            <p>{citaVistaInforme.informe?.diagnostico}</p>
                        </div>

                        <div className="informe-block">
                            <h4>Procedimiento realizado</h4>
                            <p>{citaVistaInforme.informe?.procedimiento_realizado}</p>
                        </div>

                        <div className="informe-block">
                            <h4>Receta médica</h4>
                            <p>
                                {citaVistaInforme.informe?.receta_medica ||
                                    'Sin prescripción registrada.'}
                            </p>
                        </div>

                        <div className="informe-block">
                            <h4>Recomendaciones</h4>
                            <p>
                                {citaVistaInforme.informe?.recomendaciones ||
                                    'Sin recomendaciones adicionales.'}
                            </p>
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => setCitaVistaInforme(null)}
                        >
                            Cerrar
                        </button>
                    </div>
                </div>
            </div>
        )
    }
        </div >
    );
}