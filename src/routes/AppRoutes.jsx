
import { Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

// Temporary dashboard pages
function CustomerDashboard() {
  return <h1>Customer Dashboard</h1>;
}

function ProviderDashboard() {
  return <h1>Provider Dashboard</h1>;
}

function AdminDashboard() {
  return <h1>Admin Dashboard</h1>;
}

function HomeRedirect() {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role")?.toLowerCase();

  if (!token) return <Navigate to="/login" replace />;

  switch (role) {
    case "customer":
      return <Navigate to="/customer/dashboard" replace />;
    case "provider":
      return <Navigate to="/provider/dashboard" replace />;
    case "admin":
    case "superadmin":
      return <Navigate to="/admin/dashboard" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
          <Route
            path="/customer/dashboard"
            element={<CustomerDashboard />}
          />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["provider"]} />}>
          <Route
            path="/provider/dashboard"
            element={<ProviderDashboard />}
          />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route
            path="/admin/dashboard"
            element={<AdminDashboard />}
          />
        </Route>

        <Route path="/" element={<HomeRedirect />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
