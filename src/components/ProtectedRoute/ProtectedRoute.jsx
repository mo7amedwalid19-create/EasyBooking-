
import { Navigate, Outlet, useOutletContext } from "react-router-dom";

function ProtectedRoute({ allowedRoles }) {
  const outletContext = useOutletContext();

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role")?.trim().toLowerCase();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Backend uses SuperAdmin for the Admin role
  const normalizedRole = role === "superadmin" ? "admin" : role;

  if (!allowedRoles.includes(normalizedRole)) {
    switch (normalizedRole) {
      case "customer":
        return <Navigate to="/customer/dashboard" replace />;
      case "provider":
        return <Navigate to="/provider/dashboard" replace />;
      case "admin":
        return <Navigate to="/admin/dashboard" replace />;
      default:
        return <Navigate to="/login" replace />;
    }
  }

  return <Outlet context={outletContext} />;
}

export default ProtectedRoute;
