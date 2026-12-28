
import { useEffect, useState } from "react";
import { useNavigate, useParams, useOutletContext } from "react-router-dom";
import {
  Home,
  BriefcaseBusiness,
  CalendarDays,
  Clock,
  UserRound,
  Settings,
  LogOut,
  Menu,
  X,
  ArrowLeft,
  CheckCircle,
  XCircle,
  MapPin,
  Phone,
  FileText,
} from "lucide-react";

import { logout } from "../../services/authService";
import "./ProviderBookingDetails.css";

function ProviderBookingDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { activeMenu, setActiveMenu } = useOutletContext();

  const [booking, setBooking] = useState(null);

  const sidebarOpen = activeMenu === "provider";

  useEffect(() => {
    const savedBookings = JSON.parse(
      localStorage.getItem("bookings") || "[]"
    );

    const selectedBooking = savedBookings.find(
      (item) => String(item.id) === String(id)
    );

    setBooking(selectedBooking || null);
  }, [id]);

  const updateBookingStatus = (status) => {
    const savedBookings = JSON.parse(
      localStorage.getItem("bookings") || "[]"
    );

    const updatedBookings = savedBookings.map((item) =>
      String(item.id) === String(id)
        ? { ...item, status }
        : item
    );

    localStorage.setItem("bookings", JSON.stringify(updatedBookings));

    const updatedBooking = updatedBookings.find(
      (item) => String(item.id) === String(id)
    );

    setBooking(updatedBooking);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (!booking) {
    return (
      <div className="provider-dashboard">
        <div className="provider-main">
          <div className="booking-not-found">
            <FileText size={45} />
            <h2>Booking Not Found</h2>
            <p>This booking could not be found.</p>
            <button onClick={() => navigate("/provider/bookings")}>
              Back to Bookings
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="provider-dashboard">
      {sidebarOpen && (
        <div
          className="provider-sidebar-overlay"
          onClick={() => setActiveMenu(null)}
        />
      )}

      <aside className={`provider-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="provider-sidebar-header">
          <h2>EasyBooking</h2>
          <button
            className="provider-close-menu"
            onClick={() => setActiveMenu(null)}
          >
            <X />
          </button>
        </div>

        <nav className="provider-sidebar-nav">
          <button onClick={() => navigate("/provider/dashboard")}>
            <Home size={19} /> Overview
          </button>

          <button onClick={() => navigate("/provider/services")}>
            <BriefcaseBusiness size={19} /> My Services
          </button>

          <button
            className="active"
            onClick={() => navigate("/provider/bookings")}
          >
            <CalendarDays size={19} /> Bookings
          </button>

          <button onClick={() => navigate("/provider/schedule")}>
            <Clock size={19} /> Schedule
          </button>

          <button onClick={() => navigate("/provider/profile")}>
            <UserRound size={19} /> My Profile
          </button>

          <button onClick={() => navigate("/provider/settings")}>
            <Settings size={19} /> Settings
          </button>
        </nav>

        <button className="provider-logout" onClick={handleLogout}>
          <LogOut size={19} /> Logout
        </button>
      </aside>

      <main className="provider-main">
        <header className="provider-topbar">
          <button
            className="provider-menu-btn"
            onClick={() =>
              setActiveMenu(
                activeMenu === "provider" ? null : "provider"
              )
            }
          >
            {sidebarOpen ? <X /> : <Menu />}
          </button>

          <div>
            <h2>Booking Details</h2>
            <p>View and manage your booking</p>
          </div>

          <div className="provider-user">
            <div className="provider-avatar">P</div>
            <span>Provider</span>
          </div>
        </header>

        <section className="provider-content">
          <button
            className="booking-back-btn"
            onClick={() => navigate("/provider/bookings")}
          >
            <ArrowLeft size={18} />
            Back to Bookings
          </button>

          <div className="booking-details-card">
            <div className="booking-details-header">
              <div>
                <span className="booking-details-label">
                  BOOKING #{booking.id}
                </span>
                <h1>{booking.serviceName || booking.service?.name}</h1>
              </div>

              <span
                className={`booking-status-badge ${booking.status?.toLowerCase()}`}
              >
                {booking.status}
              </span>
            </div>

            <div className="booking-details-grid">
              <div className="booking-detail-item">
                <UserRound />
                <div>
                  <span>Customer</span>
                  <strong>{booking.customerName || "Customer"}</strong>
                </div>
              </div>

              <div className="booking-detail-item">
                <CalendarDays />
                <div>
                  <span>Booking Date</span>
                  <strong>{booking.date || "Not specified"}</strong>
                </div>
              </div>

              <div className="booking-detail-item">
                <Clock />
                <div>
                  <span>Booking Time</span>
                  <strong>{booking.time || "Not specified"}</strong>
                </div>
              </div>

              <div className="booking-detail-item">
                <MapPin />
                <div>
                  <span>Location</span>
                  <strong>{booking.location || "Not specified"}</strong>
                </div>
              </div>

              <div className="booking-detail-item">
                <FileText />
                <div>
                  <span>Service</span>
                  <strong>{booking.serviceName || booking.service?.name}</strong>
                </div>
              </div>

              <div className="booking-detail-item">
                <Phone />
                <div>
                  <span>Price</span>
                  <strong>${booking.price ?? booking.service?.price ?? 0}</strong>
                </div>
              </div>
            </div>

            <div className="booking-notes">
              <h3>Customer Notes</h3>
              <p>{booking.notes || "No additional notes."}</p>
            </div>

            <div className="booking-actions">
              {booking.status !== "Confirmed" &&
                booking.status !== "Cancelled" && (
                  <button
                    className="booking-confirm-btn"
                    onClick={() => updateBookingStatus("Confirmed")}
                  >
                    <CheckCircle size={18} />
                    Confirm Booking
                  </button>
                )}

              {booking.status !== "Cancelled" && (
                <button
                  className="booking-cancel-btn"
                  onClick={() => updateBookingStatus("Cancelled")}
                >
                  <XCircle size={18} />
                  Cancel Booking
                </button>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default ProviderBookingDetails;
