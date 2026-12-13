import { useState } from "react";
import { useAuth } from "../context/useAuth";
import CitasAgendadas from "./CitasAgendadas";
import HorariosAdmin from "../components/HorariosAdmin";
import { Link } from "react-router-dom";
import "./AdminPanel.css";

export default function AdminPanel() {
  const { user, logout } = useAuth();
  const [vistaActiva, setVistaActiva] = useState("agenda");

  return (
    <div className="admin-layout">
      <header className="admin-header">
        <div>
          <h1>Panel Clínico Odontológico</h1>
          <p className="admin-subtitle">
            Dr(a). <strong>{user?.name}</strong> · Gestión de Agenda e Informes
          </p>
        </div>

        <nav className="admin-tabs" aria-label="Secciones del panel">
          <button
            type="button"
            className={`btn ${vistaActiva === "agenda" ? "btn-primary" : "btn-ghost"}`}
            onClick={() => setVistaActiva("agenda")}
          >
            Agenda de Citas
          </button>
          <button
            type="button"
            className={`btn ${vistaActiva === "disponibilidad" ? "btn-primary" : "btn-ghost"}`}
            onClick={() => setVistaActiva("disponibilidad")}
          >
            Disponibilidad
          </button>
          <Link to="/" className="nav-link">
            Inicio
          </Link>
        </nav>

        <button type="button" className="btn btn-outline" onClick={logout}>
          Cerrar sesión
        </button>
      </header>

      <main className="admin-container">
        {vistaActiva === "agenda" ? (
          <CitasAgendadas />
        ) : (
          <section className="admin-bloques-card">
            <h2>Crear Bloques de Disponibilidad</h2>
            <HorariosAdmin />
          </section>
        )}
      </main>
    </div>
  );
}
