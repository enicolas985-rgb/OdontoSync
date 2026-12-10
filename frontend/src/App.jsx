import { Routes, Route, Navigate } from "react-router-dom";
import RutaProtegida from "./components/RutaProtegida";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";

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
            <AdminDashboard />
          </RutaProtegida>
        }
      />

      <Route
        path="/mis-citas"
        element={
          <RutaProtegida>
            <div style={{ padding: "24px" }}>Portal de citas del paciente</div>
          </RutaProtegida>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
