import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";

export default function RutaProtegida({ children, rolesPermitidos }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div
        style={{
          minHeight: "60vh",
          display: "grid",
          placeItems: "center",
          color: "var(--text-muted, #64748b)",
          fontSize: "0.95rem",
        }}
      >
        Verificando sesión...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (
    rolesPermitidos &&
    rolesPermitidos.length > 0 &&
    !rolesPermitidos.includes(user.rol)
  ) {
    const destinoPorRol = user.rol === "doctor" ? "/admin" : "/mis-citas";
    return <Navigate to={destinoPorRol} replace />;
  }

  return children;
}
