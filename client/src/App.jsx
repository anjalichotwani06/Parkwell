import { Routes, Route, Navigate, NavLink } from "react-router-dom";
import DriverPage from "./pages/DriverPage";
import DashboardPage from "./pages/DashboardPage";

export default function App() {
  return (
    <>
      <nav style={{ display: "flex", gap: 16, padding: 8 }}>
        <NavLink to="/driver">Driver</NavLink>
        <NavLink to="/dashboard">Dashboard</NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<Navigate to="/driver" replace />} />
        <Route path="/driver" element={<DriverPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
      </Routes>
    </>
  );
}