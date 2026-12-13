import { useState, useEffect } from "react";
import api from "../api/axios";
import "./HorariosAdmin.css";

const DIAS_SEMANA = [
  { value: 1, label: "Lunes" },
  { value: 2, label: "Martes" },
  { value: 3, label: "Miércoles" },
  { value: 4, label: "Jueves" },
  { value: 5, label: "Viernes" },
  { value: 6, label: "Sábado" },
  { value: 0, label: "Domingo" },
];

const DURACIONES = [15, 20, 30, 45, 60];
const FORM_INICIAL = {
  dia_semana: 1,
  hora_inicio: "08:00",
  hora_fin: "12:00",
  duracion_bloque_min: 30,
  activo: true,
};
const nombreDia = (num) =>
  DIAS_SEMANA.find((d) => d.value === num)?.label || "Día";
const formatoHora = (hora) => (hora ? hora.slice(0, 5) : "");

export default function HorariosAdmin() {
  const [horarios, setHorarios] = useState([]);
  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [exito, setExito] = useState("");

  const cargarHorarios = async () => {
    try {
      const { data } = await api.get("/admin/disponibilidades");
      setHorarios(data);
    } catch {
      setError("No se pudieron cargar los horarios configurados.");
    }
  };

  useEffect(() => {
    let cancelado = false;

    const inicializar = async () => {
      try {
        const { data } = await api.get("/admin/disponibilidades");
        if (!cancelado) setHorarios(data);
      } catch {
        if (!cancelado)
          setError("No se pudieron cargar los horarios configurados.");
      } finally {
        if (!cancelado) setLoading(false);
      }
    };

    inicializar();

    return () => {
      cancelado = true;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const valorParseado =
      name === "dia_semana" || name === "duracion_bloque_min"
        ? Number(value)
        : value;
    setForm((prev) => ({ ...prev, [name]: valorParseado }));
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setExito("");
    if (form.hora_fin <= form.hora_inicio) {
      setError("La hora de fin debe ser posterior a la hora de inicio.");
      return;
    }
    setGuardando(true);
    try {
      if (editandoId) {
        await api.put(`/admin/disponibilidades/${editandoId}`, form);
        setExito("Bloque horario actulizado correctamente");
      } else {
        await api.post(`/admin/disponibilidades`, form);
        setExito("Bloque horario agregado correctamente.");
      }
      setForm(FORM_INICIAL);
      setEditandoId(null);
      await cargarHorarios();
    } catch (err) {
      const errores = err.response?.data?.errors;
      const primerError = errores ? Object.values(errores)[0][0] : null;
      setError(
        primerError ||
          err.response?.data?.message ||
          "Error al guardar el horario.",
      );
    } finally {
      setGuardando(false);
    }
  };
  const iniciarEdicion = (bloque) => {
    setError("");
    setExito("");
    setEditandoId(bloque.id);
    setForm({
      dia_semana: bloque.dia_semana,
      hora_inicio: formatoHora(bloque.hora_inicio),
      hora_fin: formatoHora(bloque.hora_fin),
      duracion_bloque_min: bloque.duracion_bloque_min,
      activo: bloque.activo,
    });
  };

  const cancelarEdicion = () => {
    setEditandoId(null);
    setForm(FORM_INICIAL);
    setError("");
  };
  const handleToggle = async (id) => {
    setError("");
    setExito("");
    try {
      const { data } = await api.patch(`/admin/disponibilidades/${id}/toggle`);
      setHorarios((prev) => prev.map((h) => (h.id === id ? data : h)));
    } catch {
      setError("No se pudo cambiar el estado del bloque.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Seguro que deseas eliminar este bloque horario?"))
      return;
    setError("");
    setExito("");
    try {
      await api.delete(`/admin/disponibilidades/${id}`);
      setHorarios((prev) => prev.filter((h) => h.id !== id));
      if (editandoId === id) cancelarEdicion();
      setExito("Bloque horario eliminado.");
    } catch {
      setError("No se pudo eliminar el bloque horario.");
    }
  };
  return (
    <section className="horarios-wrapper">
      <div className="horarios-header">
        <h2>Horario Base de Atención</h2>
        <p>
          Define los días, franjas horarias y duración de cada cita disponibles
          para los pacientes.
        </p>
      </div>

      {error && <div className="horarios-alert error">{error}</div>}
      {exito && <div className="horarios-alert success">{exito}</div>}

      <div className="horarios-grid">
        {/* Formulario de creación / edición */}
        <div className="horarios-card">
          <h3>
            {editandoId ? "Editar Bloque Horario" : "Nuevo Bloque Horario"}
          </h3>

          <form className="horarios-form" onSubmit={handleSubmit}>
            <div className="horarios-field">
              <label htmlFor="dia_semana">Día de la semana</label>
              <select
                id="dia_semana"
                name="dia_semana"
                value={form.dia_semana}
                onChange={handleChange}
              >
                {DIAS_SEMANA.map((dia) => (
                  <option key={dia.value} value={dia.value}>
                    {dia.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="horarios-row">
              <div className="horarios-field">
                <label htmlFor="hora_inicio">Hora inicio</label>
                <input
                  id="hora_inicio"
                  name="hora_inicio"
                  type="time"
                  value={form.hora_inicio}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="horarios-field">
                <label htmlFor="hora_fin">Hora fin</label>
                <input
                  id="hora_fin"
                  name="hora_fin"
                  type="time"
                  value={form.hora_fin}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="horarios-field">
              <label htmlFor="duracion_bloque_min">Duración por cita</label>
              <select
                id="duracion_bloque_min"
                name="duracion_bloque_min"
                value={form.duracion_bloque_min}
                onChange={handleChange}
              >
                {DURACIONES.map((min) => (
                  <option key={min} value={min}>
                    {min} minutos
                  </option>
                ))}
              </select>
            </div>

            <div className="horarios-actions-form">
              <button
                type="submit"
                className="btn-primary"
                disabled={guardando}
              >
                {guardando
                  ? "Guardando..."
                  : editandoId
                    ? "Guardar cambios"
                    : "Agregar horario"}
              </button>

              {editandoId && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={cancelarEdicion}
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Listado de bloques configurados */}
        <div className="horarios-card">
          <h3>Franjas Configuradas ({horarios.length})</h3>

          {loading ? (
            <p className="horarios-empty">Cargando horarios...</p>
          ) : horarios.length === 0 ? (
            <p className="horarios-empty">
              Aún no has configurado horarios de atención. Agrega tu primera
              franja en el panel izquierdo.
            </p>
          ) : (
            <div className="horarios-lista">
              {horarios.map((bloque) => (
                <div
                  key={bloque.id}
                  className={`bloque-item ${!bloque.activo ? "inactivo" : ""}`}
                >
                  <div className="bloque-info">
                    <div className="bloque-dia">
                      <span>{nombreDia(bloque.dia_semana)}</span>
                      <span
                        className={`badge-estado ${bloque.activo ? "activo" : "pausado"}`}
                      >
                        {bloque.activo ? "Activo" : "Pausado"}
                      </span>
                    </div>
                    <span className="bloque-horas">
                      {formatoHora(bloque.hora_inicio)} –{" "}
                      {formatoHora(bloque.hora_fin)} · Citas de{" "}
                      {bloque.duracion_bloque_min} min
                    </span>
                  </div>

                  <div className="bloque-acciones">
                    <button
                      type="button"
                      className="btn-sm btn-toggle"
                      onClick={() => handleToggle(bloque.id)}
                    >
                      {bloque.activo ? "Pausar" : "Activar"}
                    </button>
                    <button
                      type="button"
                      className="btn-sm btn-edit"
                      onClick={() => iniciarEdicion(bloque)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="btn-sm btn-delete"
                      onClick={() => handleDelete(bloque.id)}
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
