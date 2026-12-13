import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import "./Landing.css";
import { useAuth } from "../context/useAuth";

const SERVICIOS = [
  {
    titulo: "Ortodoncia Estética y Brackets",
    descripcion:
      "Corrección de mordida y alineación dental con seguimiento clínico periódico y planes adaptados a cada etapa.",
  },
  {
    titulo: "Alineadores Transparentes",
    descripcion:
      "Tratamiento removible y discreto con planificación digital por bloques de control programados.",
  },
  {
    titulo: "Valoración y Control Preventivo",
    descripcion:
      "Diagnóstico inicial, revisión de retención y ajuste de aparatos en franjas horarias definidas por el especialista.",
  },
];

const DIAS_NOMBRE = {
  0: "Domingo",
  1: "Lunes",
  2: "Martes",
  3: "Miércoles",
  4: "Jueves",
  5: "Viernes",
  6: "Sábado",
};

const recortarHora = (hora) => (hora ? hora.slice(0, 5) : "");

export default function Landing() {
  const { user, logout } = useAuth();
  const [bloquesPublicos, setBloquesPublicos] = useState([]);

  useEffect(() => {
    let activo = true;
    const cargarDisponibilidadPublica = async () => {
      try {
        const { data } = await api.get("/disponibilidades");
        if (activo && Array.isArray(data)) {
          setBloquesPublicos(data.filter((item) => item.activo));
        }
      } catch {
        if (activo) {
          setBloquesPublicos([]);
        }
      }
    };
    cargarDisponibilidadPublica();
    return () => {
      activo = false;
    };
  }, []);
  const destinoSesion = user?.rol === "doctor" ? "/admin" : "/mis-citas";
  return (
    <div className="landing-page">
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <Link to="/" className="landing-brand">
            <strong>Clínica de Ortodoncia</strong>
            <span>Agenda en línea y control de citas</span>
          </Link>

          <nav className="landing-nav-links" aria-label="Navegación principal">
            <a href="#servicios">Tratamientos</a>
            <a href="#horarios">Horarios</a>
            {user?.rol === "doctor" && <Link to="/admin">Panel Doctor</Link>}
          </nav>

          <div className="landing-nav-actions">
            {user ? (
              <>
                <Link to={destinoSesion} className="btn-land-primary">
                  {user.rol === "doctor" ? "Ir a /admin" : "Mis Citas"}
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="btn-land-outline"
                >
                  Salir
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-land-outline">
                  Iniciar Sesión
                </Link>
                <Link to="/register" className="btn-land-primary">
                  Crear Cuenta
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="landing-hero">
          <div>
            <span className="landing-badge">Especialidad en Ortodoncia</span>
            <h1>Sonrisas alineadas con citas claras y sin esperas</h1>
            <p>
              Consulta la disponibilidad real de la clínica, solicita o
              administra tus controles odontológicos y mantén el seguimiento de
              tu tratamiento desde un solo lugar.
            </p>

            <div className="landing-cta-group">
              <Link
                to={user ? destinoSesion : "/register"}
                className="btn-land-primary"
              >
                {user ? "Gestionar mi agenda" : "Agendar o registrarme"}
              </Link>
              <Link to="/login" className="btn-land-outline">
                Acceso a pacientes y doctor
              </Link>
            </div>

            <div className="landing-metrics">
              <div className="landing-metric-box">
                <strong>15 a 60 min</strong>
                <span>Duración de bloques</span>
              </div>
              <div className="landing-metric-box">
                <strong>Sin cruces</strong>
                <span>Validación de agenda</span>
              </div>
              <div className="landing-metric-box">
                <strong>100% digital</strong>
                <span>Historial de citas</span>
              </div>
            </div>
          </div>

          <aside className="landing-hero-card">
            <img
              src="https://www.dentisalud.com.co/hubfs/Imagenes%20p%C3%A1ginas/tratamiento-ortodoncia-palmira-brackets-precio-ortodoncia-precios.webp"
              alt="Consulta de ortodoncia en la clínica"
              className="landing-hero-media"
            />
            <div className="landing-hero-card-body">
              <h2>Atención personalizada por cita</h2>
              <p>
                Cada franja horaria se configura según la duración del
                procedimiento para cuidar la puntualidad de cada paciente.
              </p>
            </div>
          </aside>
        </section>

        <section id="servicios" className="landing-section">
          <div className="landing-section-header">
            <h2>Servicios de Ortodoncia</h2>
            <p>
              Tratamientos enfocados en función masticatoria, estética dental y
              estabilidad.
            </p>
          </div>

          <div className="servicios-grid">
            {SERVICIOS.map((servicio) => (
              <article key={servicio.titulo} className="servicio-card">
                <h3>{servicio.titulo}</h3>
                <p>{servicio.descripcion}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="horarios" className="landing-section">
          <div className="landing-section-header">
            <h2>Disponibilidad Semanal</h2>
            <p>Franjas configuradas para la atención clínica.</p>
          </div>

          <div className="horarios-resumen-card">
            {bloquesPublicos.length > 0 ? (
              <div className="horarios-pills">
                {bloquesPublicos.map((bloque) => (
                  <div key={bloque.id} className="horario-pill">
                    <strong>{DIAS_NOMBRE[bloque.dia_semana] ?? "Día"}</strong>
                    <span>
                      {recortarHora(bloque.hora_inicio)} -{" "}
                      {recortarHora(bloque.hora_fin)} (
                      {bloque.duracion_bloque_min} min)
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p
                style={{
                  color: "var(--text-muted, #64748b)",
                  fontSize: "0.92rem",
                }}
              >
                Los horarios activos se administran desde el panel del
                odontólogo y se publican aquí cuando el endpoint público de
                disponibilidad esté habilitado. Inicia sesión para consultar o
                gestionar tu agenda.
              </p>
            )}
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <span>Clínica de Ortodoncia · Sistema de Citas</span>
        </div>
      </footer>
    </div>
  );
}
