
import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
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
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { logout } from "../../../services/authService";
import "./ProviderSchedule.css";

function ProviderSchedule() {
  const navigate = useNavigate();
  const { activeMenu, setActiveMenu } = useOutletContext();

  const sidebarOpen = activeMenu === "provider";

  const [bookings, setBookings] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Load bookings for current provider only
useEffect(() => {
  const savedBookings = JSON.parse(
    localStorage.getItem("bookings") || "[]"
  );

  const providerServices = JSON.parse(
    localStorage.getItem("providerServices") || "[]"
  );

  const providerProfile = JSON.parse(
    localStorage.getItem("providerProfile") || "{}"
  );

  const fullName = localStorage.getItem("fullName") || "Provider";

  const providerNames = [
    providerProfile.businessName,
    providerProfile.ownerName,
    fullName,
  ]
    .filter(Boolean)
    .map((name) => name.trim().toLowerCase());

  const myServiceIds = providerServices
    .filter((service) => {
      const serviceProvider = (service.provider || "")
        .trim()
        .toLowerCase();

      return providerNames.includes(serviceProvider);
    })
    .map((service) => String(service.id));

  const myBookings = savedBookings.filter((booking) => {
    const belongsToMyService = myServiceIds.includes(
      String(booking.serviceId)
    );

    const bookingProvider = (booking.provider || "")
      .trim()
      .toLowerCase();

    const belongsToMe = providerNames.includes(bookingProvider);

    return belongsToMyService || belongsToMe;
  });

  setBookings(myBookings);
}, []);

  const changeDate = (days) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + days);
    setSelectedDate(newDate);
  };

  const formatDate = (date) =>
    date.toLocaleDateString("en-CA");

  const selectedBookings = bookings.filter(
    (booking) =>
      booking.date === formatDate(selectedDate) &&
      booking.status !== "Cancelled"
  );

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="provider-dashboard">

      {sidebarOpen && (
        <div
          className="provider-sidebar-overlay"
          onClick={() => setActiveMenu(null)}
        />
      )}

      <aside className={`provider-sidebar ${sidebarOpen ? "provider-sidebar-open" : ""}`}>
        <div className="provider-brand">
          <CalendarDays size={25} />
          <h2>EasyBooking</h2>
        </div>

        <p className="provider-menu-label">MENU</p>

        <nav className="provider-nav">
          <button onClick={() => navigate("/provider/dashboard")}>
            <Home size={19} /> Dashboard
          </button>

          <button onClick={() => navigate("/provider/services")}>
            <BriefcaseBusiness size={19} /> My Services
          </button>

          <button onClick={() => navigate("/provider/bookings")}>
            <CalendarDays size={19} /> Bookings
          </button>

          <button className="active">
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
            className="provider-mobile-menu"
            onClick={() =>
              setActiveMenu(sidebarOpen ? null : "provider")
            }
          >
            {sidebarOpen ? <X /> : <Menu />}
          </button>

          <h2>My Schedule</h2>
          <span>Manage your appointments</span>
        </header>

        <section className="schedule-content">

          {/* <div className="schedule-heading">
            <div>
              <h1>Schedule</h1>
              <p>View and manage your daily appointments.</p>
            </div>
          </div> */}

          <div className="schedule-date-navigation">
            <button onClick={() => changeDate(-1)}>
              <ChevronLeft size={20} />
            </button>

            <h3>
              {selectedDate.toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </h3>

            <button onClick={() => changeDate(1)}>
              <ChevronRight size={20} />
            </button>

            <button
              className="schedule-today-btn"
              onClick={() => setSelectedDate(new Date())}
            >
              Today
            </button>
          </div>

          <div className="schedule-summary">
            <div>
              <span>Appointments</span>
              <h2>{selectedBookings.length}</h2>
            </div>
            <div>
              <span>Pending</span>
              <h2>
                {selectedBookings.filter(
                  (b) => b.status === "Pending"
                ).length}
              </h2>
            </div>
            <div>
              <span>Confirmed</span>
              <h2>
                {selectedBookings.filter(
                  (b) => b.status === "Confirmed"
                ).length}
              </h2>
            </div>
          </div>

          <div className="schedule-appointments">
            <h2>Appointments</h2>

            {selectedBookings.length === 0 ? (
              <div className="schedule-empty">
                <CalendarDays size={45} />
                <h3>No appointments for this day</h3>
                <p>Your appointments will appear here.</p>
              </div>
            ) : (
              selectedBookings
                .sort((a, b) => a.time.localeCompare(b.time))
                .map((booking) => (
                  <div className="schedule-appointment-card" key={booking.id}>
                    <div className="schedule-appointment-time">
                      <Clock size={17} />
                      <strong>{booking.time}</strong>
                    </div>

                    <div className="schedule-appointment-info">
                      <h3>{booking.serviceName}</h3>
                      <p>
                        <UserRound size={15} />
                        {booking.customerName || "Customer"}
                      </p>
                    </div>

                    <span className={`schedule-status ${booking.status?.toLowerCase()}`}>
                      {booking.status}
                    </span>

                    <button
                      onClick={() =>
                        navigate(`/provider/bookings/${booking.id}`)
                      }
                    >
                      View Details
                    </button>
                  </div>
                ))
            )}
          </div>

        </section>
      </main>
    </div>
  );
}

export default ProviderSchedule;
