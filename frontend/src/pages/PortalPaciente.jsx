import { useEffect, useState } from "react";
import { pedir } from "../api";
import { useAuth } from "../context/useAuth";
import { Link } from "react-router-dom";
import "./PortalPaciente.css";

export default function PortalPaciente() {
  const { logout } = useAuth();
  const [fecha, setFecha] = useState("");
  const [horas, setHoras] = useState([]);
  const [hora, setHora] = useState("");
  const [motivo, setMotivo] = useState("");
  const [citas, setCitas] = useState([]);
  const [mensaje, setMensaje] = useState("");
  const [citaReagendando, setCitaReagendando] = useState(null);
  const [fechaReagendar, setFechaReagendar] = useState("");
  const [horasReagendar, setHorasReagendar] = useState([]);
  const [horaReagendar, setHoraReagendar] = useState("");

  const cargarCitas = async () => {
    try {
      setCitas(await pedir("/mis-citas"));
    } catch (e) {
      setMensaje(e.message);
    }
  };

  const cargarHoras = async (dia) => {
    try {
      const datos = await pedir("/horas-libres?fecha=" + dia);
      setHoras(datos.horas_libres);
    } catch (e) {
      setMensaje(e.message);
    }
  };

  const cargarHorasReagendar = async (dia) => {
    try {
      const datos = await pedir("/horas-libres?fecha=" + dia);
      setHorasReagendar(datos.horas_libres);
    } catch (e) {
      setMensaje(e.message);
    }
  };

  // Al abrir la página: trae mis citas
  useEffect(() => {
    pedir("/mis-citas")
      .then(setCitas)
      .catch((e) => setMensaje(e.message));
  }, []);

  // Cada vez que cambia la fecha: trae las horas libres
  useEffect(() => {
    if (!fecha) return;
    pedir("/horas-libres?fecha=" + fecha)
      .then((datos) => setHoras(datos.horas_libres))
      .catch((e) => setMensaje(e.message));
  }, [fecha]);

  const reservar = async () => {
    try {
      await pedir("/citas", {
        method: "POST",
        body: JSON.stringify({ fecha, hora_inicio: hora, motivo }),
      });
      setMensaje("Cita reservada con éxito");
      setMotivo("");
      setHora("");
      cargarCitas();
      cargarHoras(fecha);
    } catch (e) {
      setMensaje(e.message);
    }
  };

  const cancelar = async (id) => {
    try {
      await pedir(`/citas/${id}/cancelar`, { method: "PATCH" });
      setMensaje("Cita cancelada");
      cargarCitas();
      if (fecha) cargarHoras(fecha);
    } catch (e) {
      setMensaje(e.message);
    }
  };

  const reagendar = async () => {
    if (!citaReagendando || !fechaReagendar || !horaReagendar) {
      setMensaje("Selecciona una fecha y una hora.");
      return;
    }

    try {
      await pedir(`/citas/${citaReagendando}/reagendar`, {
        method: "PATCH",
        body: JSON.stringify({
          fecha: fechaReagendar,
          hora_inicio: horaReagendar,
        }),
      });

      setMensaje("Cita reagendada correctamente.");

      setCitaReagendando(null);
      setFechaReagendar("");
      setHorasReagendar([]);
      setHoraReagendar("");

      cargarCitas();

      if (fecha) cargarHoras(fecha);
    } catch (e) {
      setMensaje(e.message);
    }
  };

  // ===== Desde aquí hacia abajo es solo la parte visual =====
  return (
    <div className="pp-page">
      <header className="pp-header">
        <span className="pp-logo"> OdontoSync</span>
        <Link to="/" className="nav-link">
          Inicio
        </Link>
        <button className="pp-btn pp-claro" onClick={logout}>
          Cerrar sesión
        </button>
      </header>

      <main className="pp-main">
        <h1>Reserva tu cita</h1>
        <p className="pp-sub">Elige el día y la hora que mejor te quede.</p>

        {mensaje && <p className="pp-msg">{mensaje}</p>}

        <div className="pp-grid">
          {/* Columna 1: reservar */}
          <section className="pp-card">
            <h2>Agenda tu cita</h2>

            <label className="pp-label">Fecha</label>
            <input
              className="pp-input"
              type="date"
              value={fecha}
              onChange={(e) => {
                setFecha(e.target.value);
                setHora("");
              }}
            />

            {fecha && horas.length === 0 && (
              <p className="pp-vacio">No hay horas libres ese día.</p>
            )}

            <div className="pp-horas">
              {horas.map((h) => (
                <button
                  key={h}
                  className={h === hora ? "pp-hora activa" : "pp-hora"}
                  onClick={() => setHora(h)}
                >
                  {h}
                </button>
              ))}
            </div>

            {hora && (
              <>
                <label className="pp-label">Motivo de la consulta</label>
                <input
                  className="pp-input"
                  placeholder="Ej: limpieza, dolor, control"
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                />
                <button
                  className="pp-btn pp-ancho"
                  onClick={reservar}
                  disabled={!motivo}
                >
                  Reservar {hora}
                </button>
              </>
            )}
          </section>

          {/* Columna 2: mis citas */}
          <section className="pp-card">
            <h2>Mis citas</h2>

            {citas.length === 0 && (
              <p className="pp-vacio">Aún no tienes citas.</p>
            )}

            {citas.map((c) => (
              <div key={c.id} className="pp-cita">
                <div className="pp-cita-top">
                  <div>
                    <div className="pp-fecha">
                      {c.fecha} · {c.hora_inicio.slice(0, 5)}
                    </div>
                    <div className="pp-motivo">{c.motivo}</div>
                  </div>
                  <span className={"pp-estado " + c.estado}>{c.estado}</span>
                </div>

                {c.estado === "confirmada" && (
                  <div className="pp-acciones">
                    <button
                      className="pp-btn pp-rojo"
                      onClick={() => cancelar(c.id)}
                    >
                      Cancelar
                    </button>
                    <button
                      className="pp-btn pp-claro"
                      onClick={() => {
                        setCitaReagendando(c.id);
                        setFechaReagendar("");
                        setHoraReagendar("");
                        setHorasReagendar([]);
                      }}
                    >
                      Reagendar
                    </button>
                  </div>
                )}

                {citaReagendando === c.id && (
                  <div className="pp-reagendar">
                    <h3>Selecciona una nueva fecha</h3>
                    <input
                      className="pp-input"
                      type="date"
                      value={fechaReagendar}
                      onChange={(e) => {
                        setFechaReagendar(e.target.value);
                        setHoraReagendar("");
                        cargarHorasReagendar(e.target.value);
                      }}
                    />

                    <div className="pp-horas">
                      {horasReagendar.map((h) => (
                        <button
                          key={h}
                          className={
                            h === horaReagendar ? "pp-hora activa" : "pp-hora"
                          }
                          onClick={() => setHoraReagendar(h)}
                        >
                          {h}
                        </button>
                      ))}
                    </div>

                    {fechaReagendar && horasReagendar.length === 0 && (
                      <p className="pp-vacio">
                        No hay horarios para esta fecha.
                      </p>
                    )}

                    <div className="pp-acciones">
                      {horaReagendar && (
                        <button className="pp-btn" onClick={reagendar}>
                          Confirmar a las {horaReagendar}
                        </button>
                      )}
                      <button
                        className="pp-btn pp-claro"
                        onClick={() => {
                          setCitaReagendando(null);
                          setFechaReagendar("");
                          setHoraReagendar("");
                          setHorasReagendar([]);
                        }}
                      >
                        Volver
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </section>
        </div>
      </main>
    </div>
  );
}
