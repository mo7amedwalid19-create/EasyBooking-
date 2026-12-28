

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
  Bell,
  Menu,
  X,
  Plus,
  TrendingUp,
  DollarSign,
  Users,
  ArrowRight,
} from "lucide-react";

import { logout } from "../../../services/authService";
import "./ProviderDashboard.css";

function ProviderDashboard() {
  const navigate = useNavigate();
  const { activeMenu, setActiveMenu } = useOutletContext();

const sidebarOpen = activeMenu === "provider";
const setSidebarOpen = (isOpen) => {
  setActiveMenu(isOpen ? "provider" : null);
};

  const fullName = localStorage.getItem("fullName") || "Provider";
const [myBookings, setMyBookings] = useState([]);
const [myServices, setMyServices] = useState([]);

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

  const providerNames = [
    providerProfile.businessName,
    providerProfile.ownerName,
    fullName,
  ]
    .filter(Boolean)
    .map((name) => name.trim().toLowerCase());

  const filteredServices = providerServices.filter((service) => {
    const serviceProvider = (service.provider || "")
      .trim()
      .toLowerCase();

    return providerNames.includes(serviceProvider);
  });

  const myServiceIds = filteredServices.map((service) =>
    String(service.id)
  );

  const filteredBookings = savedBookings.filter((booking) => {
    const belongsToMyService = myServiceIds.includes(
      String(booking.serviceId)
    );

    const bookingProvider = (booking.provider || "")
      .trim()
      .toLowerCase();

    return (
      belongsToMyService ||
      providerNames.includes(bookingProvider)
    );
  });

  setMyServices(filteredServices);
  setMyBookings(filteredBookings);
}, [fullName]);
  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="provider-dashboard">
        {sidebarOpen && (
  <div
    className="provider-sidebar-overlay"
    onClick={() => setSidebarOpen(false)}
  ></div>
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
  onClick={() =>
    setActiveMenu(activeMenu === "provider" ? null : "provider")
  }
>
  {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
</button>
        </div>

        <p className="provider-menu-label">MENU</p>

        <nav className="provider-nav">
          <a
            href="/provider/dashboard"
            className="active"
            onClick={(e) => {
              e.preventDefault();
              closeSidebar();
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
              closeSidebar();
              navigate("/provider/services");
            }}
          >
            <BriefcaseBusiness size={19} />
            My Services
          </a>

          <a
            href="/provider/bookings"
            onClick={(e) => {
              e.preventDefault();
              closeSidebar();
              navigate("/provider/bookings");
            }}
          >
            <CalendarDays size={19} />
            Bookings
          </a>

          <a
            href="/provider/schedule"
            onClick={(e) => {
              e.preventDefault();
              closeSidebar();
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
              closeSidebar();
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
              closeSidebar();
              navigate("/provider/settings");
            }}
          >
            <Settings size={19} />
            Settings
          </a>
        </nav>

        <button
          className="provider-logout"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="provider-main">

        {/* Topbar */}
        <header className="provider-topbar">
          <button
            className="provider-mobile-menu"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <div className="provider-topbar-title">
            <h2>Dashboard</h2>
            <p>Manage your business and appointments.</p>
          </div>

          <div className="provider-user">
            <button className="provider-notification">
              <Bell size={20} />
              <span></span>
            </button>

            <div className="provider-avatar">
              {fullName.charAt(0).toUpperCase()}
            </div>

            <div className="provider-user-info">
              <strong>{fullName}</strong>
              <small>Service Provider</small>
            </div>
          </div>
        </header>

        {/* Welcome */}
        <section className="provider-welcome">
          <div>
            <span>PROVIDER DASHBOARD</span>
            <h1>Welcome back, {fullName}!</h1>
            <p>
              Track your business performance and manage your services.
            </p>
          </div>

          <button
            className="provider-add-btn"
            onClick={() => navigate("/provider/services")}
          >
            <Plus size={18} />
            Add New Service
          </button>
        </section>

        {/* Statistics */}
        <section className="provider-stats">

          <div className="provider-stat-card">
            <div className="provider-stat-icon purple">
              <CalendarDays size={23} />
            </div>
            <p>Total Bookings</p>
            <h2>{myBookings.length}</h2>
            <small>All received bookings</small>
          </div>

          <div className="provider-stat-card">
            <div className="provider-stat-icon blue">
              <Clock size={23} />
            </div>
            <p>Pending Bookings</p>
            <h2>
  {myBookings.filter((booking) => booking.status === "Pending").length}
</h2>
            <small>Awaiting confirmation</small>
          </div>

          <div className="provider-stat-card">
            <div className="provider-stat-icon green">
              <DollarSign size={23} />
            </div>
            <p>Total Earnings</p>
            <h2>
  $
  {myBookings
    .filter((booking) => booking.status === "Confirmed")
    .reduce((total, booking) => total + Number(booking.price || 0), 0)
    .toFixed(2)}
</h2>
            <small>Your total revenue</small>
          </div>

          <div className="provider-stat-card">
            <div className="provider-stat-icon orange">
              <Users size={23} />
            </div>
            <p>My Services</p>
            <h2>
  {myServices.filter((service) => service.status === "Active").length}
</h2>
            <small>Active services</small>
          </div>

        </section>

        {/* Bookings Section */}
        <section className="provider-bookings-section">
          <div className="provider-section-heading">
            <div>
              <h2>Recent Bookings</h2>
              <p>Manage your latest customer appointments.</p>
            </div>

            <button
              onClick={() => navigate("/provider/bookings")}
            >
              View All <ArrowRight size={16} />
            </button>
          </div>

          {myBookings.length === 0 ? (
  <div className="provider-empty-bookings">
    <div className="provider-empty-icon">
      <CalendarDays size={35} />
    </div>

    <h3>No bookings yet</h3>
    <p>
      Your customer bookings will appear here when someone
      books one of your services.
    </p>
  </div>
) : (
  <div className="provider-recent-bookings">
    {myBookings
      .slice()
      .sort(
        (a, b) =>
          new Date(b.createdAt || b.date) -
          new Date(a.createdAt || a.date)
      )
      .slice(0, 5)
      .map((booking) => (
        <div className="provider-recent-booking" key={booking.id}>
          <div>
            <h3>{booking.serviceName}</h3>
            <p>{booking.customerName || "Customer"}</p>
            <small>
              {booking.date} at {booking.time}
            </small>
          </div>

          <div>
            <span>{booking.status}</span>
            <strong>${Number(booking.price || 0).toFixed(2)}</strong>
          </div>

          <button
            onClick={() =>
              navigate(`/provider/bookings/${booking.id}`)
            }
          >
            View
          </button>
        </div>
      ))}
  </div>
)}
        </section>

        {/* Business Overview */}
        <section className="provider-business-card">
          <div className="provider-business-content">
            <div className="provider-business-icon">
              <TrendingUp size={28} />
            </div>

            <div>
              <h2>Grow Your Business</h2>
              <p>
                Add your services and set your availability to start
                receiving customer bookings.
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate("/provider/services")}
          >
            Manage Services <ArrowRight size={17} />
          </button>
        </section>

        <footer className="provider-footer">
          © 2026 EasyBooking. All rights reserved.
        </footer>

      </main>
    </div>
  );
}

export default ProviderDashboard;
