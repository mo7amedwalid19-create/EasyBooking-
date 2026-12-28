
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
  Search,
  CalendarCheck,
  CalendarClock,
  CalendarX,
  Eye,
} from "lucide-react";

import { logout } from "../../../services/authService";
import "./ProviderBookings.css";

function ProviderBookings() {
  const navigate = useNavigate();
  const { activeMenu, setActiveMenu } = useOutletContext();

  const [bookings, setBookings] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const sidebarOpen = activeMenu === "provider";

  const fullName = localStorage.getItem("fullName") || "Provider";

  const setSidebarOpen = (isOpen) => {
    setActiveMenu(isOpen ? "provider" : null);
  };

  // Load bookings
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

  // Current provider names
  const providerNames = [
    providerProfile.businessName,
    providerProfile.ownerName,
    fullName,
  ]
    .filter(Boolean)
    .map((name) => name.trim().toLowerCase());

  // Get current provider service IDs
  const myServiceIds = providerServices
    .filter((service) => {
      const serviceProvider = (service.provider || "")
        .trim()
        .toLowerCase();

      return providerNames.includes(serviceProvider);
    })
    .map((service) => String(service.id));

  // Filter bookings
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

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // Booking statistics
  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (booking) => booking.status?.toLowerCase() === "pending"
  ).length;

  const confirmedBookings = bookings.filter(
    (booking) => booking.status?.toLowerCase() === "confirmed"
  ).length;

  const cancelledBookings = bookings.filter(
    (booking) => booking.status?.toLowerCase() === "cancelled"
  ).length;

  // Filter bookings
  const filteredBookings = bookings.filter((booking) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      (booking.serviceName || booking.service?.name || "")
        .toLowerCase()
        .includes(search) ||
      (booking.customerName || booking.fullName || "")
        .toLowerCase()
        .includes(search);

    const matchesFilter =
      activeFilter === "All" ||
      booking.status?.toLowerCase() === activeFilter.toLowerCase();

    return matchesSearch && matchesFilter;
  });

  const getStatusClass = (status) => {
    return status?.toLowerCase() || "pending";
  };

  const formatDate = (date) => {
    if (!date) return "Not specified";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="provider-dashboard">

      {sidebarOpen && (
        <div
          className="provider-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`provider-sidebar ${
          sidebarOpen ? "provider-sidebar-open" : ""
        }`}
      >
        <div className="provider-brand">
          <div className="provider-brand-icon">E</div>
          <h2>EasyBooking</h2>

          <button
            className="provider-mobile-menu"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={22} />
          </button>
        </div>

        <p className="provider-menu-label">MENU</p>

        <nav className="provider-nav">
          <a
            href="/provider/dashboard"
            onClick={(e) => {
              e.preventDefault();
              setSidebarOpen(false);
              navigate("/provider/dashboard");
            }}
          >
            <Home size={19} />
            Overview
          </a>

          <a
            href="/provider/services"
            onClick={(e) => {
              e.preventDefault();
              setSidebarOpen(false);
              navigate("/provider/services");
            }}
          >
            <BriefcaseBusiness size={19} />
            My Services
          </a>

          <a href="/provider/bookings" className="active">
            <CalendarDays size={19} />
            Bookings
          </a>

          <a
            href="/provider/schedule"
            onClick={(e) => {
              e.preventDefault();
              setSidebarOpen(false);
              navigate("/provider/schedule");
            }}
          >
            <Clock size={19} />
            Schedule
          </a>
        </nav>

        <p className="provider-menu-label">ACCOUNT</p>

        <nav className="provider-nav">
          <a
            href="/provider/profile"
            onClick={(e) => {
              e.preventDefault();
              setSidebarOpen(false);
              navigate("/provider/profile");
            }}
          >
            <UserRound size={19} />
            My Profile
          </a>

          <a
            href="/provider/settings"
            onClick={(e) => {
              e.preventDefault();
              setSidebarOpen(false);
              navigate("/provider/settings");
            }}
          >
            <Settings size={19} />
            Settings
          </a>
        </nav>

        <button className="provider-logout" onClick={handleLogout}>
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="provider-main">

        <header className="provider-topbar">
          <button
            className="provider-mobile-menu"
            onClick={() =>
              setActiveMenu(
                activeMenu === "provider" ? null : "provider"
              )
            }
          >
            {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <div className="provider-topbar-title">
            <h2>Bookings</h2>
            <p>Manage your customer bookings.</p>
          </div>

          <div className="provider-user">
            <div className="provider-avatar">
              {fullName.charAt(0).toUpperCase()}
            </div>

            <div className="provider-user-info">
              <strong>{fullName}</strong>
              <small>Service Provider</small>
            </div>
          </div>
        </header>

        {/* Statistics */}
        <section className="provider-booking-stats">

          <div className="provider-booking-stat">
            <div className="booking-stat-icon purple">
              <CalendarCheck size={22} />
            </div>
            <div>
              <p>Total Bookings</p>
              <h3>{totalBookings}</h3>
            </div>
          </div>

          <div className="provider-booking-stat">
            <div className="booking-stat-icon orange">
              <CalendarClock size={22} />
            </div>
            <div>
              <p>Pending</p>
              <h3>{pendingBookings}</h3>
            </div>
          </div>

          <div className="provider-booking-stat">
            <div className="booking-stat-icon green">
              <CalendarCheck size={22} />
            </div>
            <div>
              <p>Confirmed</p>
              <h3>{confirmedBookings}</h3>
            </div>
          </div>

          <div className="provider-booking-stat">
            <div className="booking-stat-icon red">
              <CalendarX size={22} />
            </div>
            <div>
              <p>Cancelled</p>
              <h3>{cancelledBookings}</h3>
            </div>
          </div>

        </section>

        {/* Bookings Section */}
        <section className="provider-bookings-section">

          <div className="provider-bookings-heading">
            <div>
              <h2>All Bookings</h2>
              <p>View and manage your reservations.</p>
            </div>
          </div>

          {/* Filters */}
          <div className="provider-bookings-toolbar">

            <div className="provider-bookings-search">
              <Search size={19} />
              <input
                type="text"
                placeholder="Search by service or customer..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select
              value={activeFilter}
              onChange={(e) => setActiveFilter(e.target.value)}
            >
              <option value="All">All Bookings</option>
              <option value="Pending">Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Cancelled">Cancelled</option>
            </select>

          </div>

          {/* Bookings List */}
          {filteredBookings.length > 0 ? (
            <div className="provider-bookings-list">

              {filteredBookings.map((booking, index) => (
                <article
                  className="provider-booking-card"
                  key={booking.id || index}
                >

                  <div className="provider-booking-info">

                    <div className="provider-booking-icon">
                      <CalendarDays size={23} />
                    </div>

                    <div className="provider-booking-details">
                      <h3>
                        {booking.serviceName ||
                          booking.service?.name ||
                          "Service Booking"}
                      </h3>

                      <p>
                        Customer:{" "}
                        {booking.customerName ||
                          booking.fullName ||
                          "Customer"}
                      </p>

                      <div className="provider-booking-meta">
                        <span>
                          <CalendarDays size={15} />
                          {formatDate(
                            booking.date || booking.bookingDate
                          )}
                        </span>

                        <span>
                          <Clock size={15} />
                          {booking.time || "Time not specified"}
                        </span>
                      </div>
                    </div>

                  </div>

                  <div className="provider-booking-side">

                    <strong className="provider-booking-price">
                      {booking.price
                        ? `${Number(booking.price).toLocaleString()}`
                        : "Price not set"}
                    </strong>

                    <span
                      className={`provider-booking-status ${getStatusClass(
                        booking.status
                      )}`}
                    >
                      {booking.status || "Pending"}
                    </span>

                    <button
                      className="provider-booking-view-btn"
                      onClick={() =>
                        navigate(
                          `/provider/bookings/${booking.id}`
                        )
                      }
                    >
                      <Eye size={16} />
                      View Details
                    </button>

                  </div>

                </article>
              ))}

            </div>
          ) : (
            <div className="provider-bookings-empty">
              <div className="provider-bookings-empty-icon">
                <CalendarDays size={40} />
              </div>

              <h3>
                {bookings.length === 0
                  ? "No Bookings Yet"
                  : "No Matching Bookings"}
              </h3>

              <p>
                {bookings.length === 0
                  ? "Your customer bookings will appear here."
                  : "Try changing your search or filter."}
              </p>
            </div>
          )}

        </section>

      </main>
    </div>
  );
}

export default ProviderBookings;
