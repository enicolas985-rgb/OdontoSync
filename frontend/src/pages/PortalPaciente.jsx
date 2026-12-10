import { useEffect, useState } from "react";
import { pedir } from "../api";

export default function PortalPaciente() {
  const [fecha, setFecha] = useState("");
  const [horas, setHoras] = useState([]);
  const [hora, setHora] = useState("");
  const [motivo, setMotivo] = useState("");
  const [citas, setCitas] = useState([]);
  const [mensaje, setMensaje] = useState("");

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

  return (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: 20 }}>
      <h1>Reservar cita</h1>

      <label>Fecha: </label>
      <input
        type="date"
        value={fecha}
        onChange={(e) => {
          setFecha(e.target.value);
          setHora("");
        }}
      />

      {fecha && horas.length === 0 && <p>No hay horas libres ese día.</p>}

      <div
        style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "12px 0" }}
      >
        {horas.map((h) => (
          <button
            key={h}
            onClick={() => setHora(h)}
            style={{ fontWeight: h === hora ? "bold" : "normal" }}
          >
            {h}
          </button>
        ))}
      </div>

      {hora && (
        <div>
          <input
            placeholder="Motivo de la consulta"
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
          />
          <button onClick={reservar} disabled={!motivo}>
            Reservar {hora}
          </button>
        </div>
      )}

      {mensaje && <p>{mensaje}</p>}

      <h2>Mis citas</h2>
      <ul>
        {citas.map((c) => (
          <li key={c.id}>
            {c.fecha} {c.hora_inicio.slice(0, 5)} · {c.estado} · {c.motivo}{" "}
            {c.estado === "confirmada" && (
              <button onClick={() => cancelar(c.id)}>Cancelar</button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
