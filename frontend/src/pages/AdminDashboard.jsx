import { useAuth } from "../context/useAuth";
import HorariosAdmin from "../components/HorariosAdmin";

export default function AdminDashboard() {
  const { user, logout } = useAuth();

  return (
    <div>
      <header
        style={{
          background: "#ffffff",
          borderBottom: "1px solid #e2e8f0",
          padding: "14px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <strong>Panel del Odontólogo — {user?.name}</strong>
        <button
          onClick={logout}
          style={{
            padding: "8px 14px",
            borderRadius: "8px",
            border: "1px solid #cbd5e1",
            background: "#ffffff",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          Cerrar sesión
        </button>
      </header>

      <main>
        <HorariosAdmin />
      </main>
    </div>
  );
}
