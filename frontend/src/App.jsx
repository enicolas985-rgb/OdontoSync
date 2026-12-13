import { Routes, Route, Navigate } from "react-router-dom";
import RutaProtegida from "./components/RutaProtegida";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminPanel from "./pages/AdminPanel";
import AdminDashboard from "./pages/AdminDashboard";
import PortalPaciente from "./pages/PortalPaciente";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/admin"
        element={
          <RutaProtegida rolesPermitidos={["doctor"]}>
            <AdminPanel />
          </RutaProtegida>
        }
      />

      <Route
        path="/mis-citas"
        element={
          <RutaProtegida>
            <PortalPaciente />
          </RutaProtegida>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
