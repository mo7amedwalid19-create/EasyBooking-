
import { Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import AdminDashboard from "../pages/admin/AdminDashboard";
import ProviderOnboarding from "../pages/provider/ProviderOnboarding";
import CustomerDashboard from "../pages/customer/CustomerDashboard";
import Services from "../pages/services/Services";
import ServiceDetails from "../pages/serviceDetails/ServiceDetails";
import Booking from "../pages/booking/Booking";
import MyBookings from "../pages/bookings/MyBookings";
import BookingDetails from "../pages/bookingDetails/BookingDetails";
import RescheduleBooking from "../pages/reschedule/RescheduleBooking";
import Favorites from "../pages/favorites/Favorites";
import MyProfile from "../pages/profile/MyProfile";
import Settings from "../pages/profile/Settings";
import ProviderDashboard from "../pages/provider/dashboard/ProviderDashboard";
import ProviderServices from "../pages/provider/services/ProviderServices";
import AddService from "../pages/provider/addService/AddService";
import ProviderBookings from "../pages/provider/bookings/ProviderBookings";
import ProviderBookingDetails from "../pages/bookingDetails/ProviderBookingDetails";
import ProviderSchedule from "../pages/provider/Schedule/ProviderSchedule";
import ProviderProfile from "../pages/provider/profile/ProviderProfile";
import ProviderSettings from "../pages/provider/settings/ProviderSettings";

function HomeRedirect() {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role")?.trim().toLowerCase();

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

        {/* Customer Routes */}
        <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
          <Route
            path="/customer/dashboard"
            element={<CustomerDashboard />}
          />
          <Route path="/services" element={<Services />} />
             <Route
  path="/services/:id"
  element={<ServiceDetails />}
/>
<Route
  path="/booking/:id"
  element={<Booking />}
/>
<Route
  path="/bookings"
  element={<MyBookings />}
/>
<Route path="/favorites" element={<Favorites />} />
<Route
  path="/bookings/:id"
  element={<BookingDetails />}
/>
<Route
  path="/bookings/:id/reschedule"
  element={<RescheduleBooking />}
/>
<Route path="/profile" element={<MyProfile />} />
<Route path="/settings" element={<Settings />} />

        </Route>
     

       {/* Provider Routes */}
<Route element={<ProtectedRoute allowedRoles={["provider"]} />}>
  <Route
    path="/provider/dashboard"
    element={<ProviderDashboard />}
  />
  <Route
  path="/provider/services"
  element={<ProviderServices />}
/>
<Route
  path="/provider/services/add"
  element={<AddService />}
/>
<Route
  path="/provider/bookings"
  element={<ProviderBookings />}
/>
<Route
  path="/provider/bookings/:id"
  element={<ProviderBookingDetails />}
/>
<Route
  path="/provider/schedule"
  element={<ProviderSchedule />}
/>
<Route
  path="/provider/profile"
  element={<ProviderProfile />}
/>
<Route
  path="/provider/settings"
  element={<ProviderSettings />}
/>
  <Route
    path="/provider/onboarding"
    element={<ProviderOnboarding />}
  />
</Route>

        {/* Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route
            path="/admin/dashboard"
            element={<AdminDashboard />}
          />
        </Route>
        <Route
  path="/admin-preview"
  element={<AdminDashboard />}
/>


        <Route path="/" element={<HomeRedirect />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
