import { useNavigate, useOutletContext } from "react-router-dom";
import {
  Home,
  CalendarDays,
  Clock,
  Heart,
  UserRound,
  Settings,
  LogOut,
  Search,
  Bell,
  ArrowRight,
  MapPin,
  Menu,
  X,
} from "lucide-react";

import { logout } from "../../services/authService";
import "./CustomerDashboard.css";

function CustomerDashboard() {
  const navigate = useNavigate();

  const { activeMenu, setActiveMenu } = useOutletContext();

const sidebarOpen = activeMenu === "customer";

const setSidebarOpen = (isOpen) => {
  setActiveMenu(isOpen ? "customer" : null);
};

  const fullName = localStorage.getItem("fullName") || "Customer";

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="customer-dashboard">
      {sidebarOpen && (
  <div
    className="customer-sidebar-overlay"
    onClick={() => setSidebarOpen(false)}
  ></div>
)}

      {/* Sidebar */}
      <aside className={`customer-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
  <div className="brand-icon">E</div>
  <h2>EasyBooking</h2>

  <button
    className="sidebar-close"
    onClick={() => setSidebarOpen(false)}
    aria-label="Close sidebar"
  >
    <X size={22} />
  </button>
</div>

        <p className="sidebar-label">MENU</p>

        
<nav className="sidebar-nav">
  <a
    href="#overview"
    className="active"
    onClick={() => setSidebarOpen(false)}
  >
    <Home size={19} />
    Overview
  </a>

  <a
    href="#bookings"
    onClick={() => setSidebarOpen(false)}
  >
    <CalendarDays size={19} />
    My Bookings
  </a>

  <a
  href="/bookings"
  onClick={(e) => {
    e.preventDefault();
    setSidebarOpen(false);
    navigate("/bookings");
  }}
>
  <Clock size={19} />
  Booking History
</a>

  <a
  href="/favorites"
  onClick={(e) => {
    e.preventDefault();
    setSidebarOpen(false);
    navigate("/favorites");
  }}
>
  <Heart size={19} />
  Favorites
</a>
</nav>


        <p className="sidebar-label" >ACCOUNT</p>

        <nav className="sidebar-nav">
          <a
  href="/profile"
  onClick={(e) => {
    e.preventDefault();
    setSidebarOpen(false);
    navigate("/profile");
  }}
>
  <UserRound size={19} />
  My Profile
</a>

          <a
  href="/settings"
  onClick={(e) => {
    e.preventDefault();
    setSidebarOpen(false);
    navigate("/settings");
  }}
>
  <Settings size={19} />
  Settings
</a>
        </nav>

        <button className="sidebar-logout" onClick={handleLogout}>
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="customer-main">

        {/* Topbar */}
        <header className="customer-topbar">
          <button
  className="mobile-menu"
  onClick={() => setSidebarOpen(!sidebarOpen)}
  aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
>
  {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
</button>

          <div className="topbar-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search services..."
            />
          </div>

          <div className="topbar-user">
            <button className="notification-btn">
              <Bell size={20} />
              <span></span>
            </button>

            <div className="user-avatar">
              {fullName.charAt(0).toUpperCase()}
            </div>

            <div className="user-info">
              <strong>{fullName}</strong>
              <small>Customer</small>
            </div>
          </div>
        </header>

        {/* Welcome */}
        <section className="customer-welcome" id="overview">
          <div>
            <p className="welcome-subtitle">CUSTOMER DASHBOARD</p>
            <h1>Welcome back, {fullName}! </h1>
            <p>
              Manage your bookings and discover amazing services.
            </p>
          </div>

          <button
            className="browse-btn"
            onClick={() => navigate("/services")}
          >
            Browse Services
            <ArrowRight size={18} />
          </button>
        </section>

        {/* Statistics */}
        <section className="customer-stats">
          <div className="stat-card">
            <div className="stat-icon purple">
              <CalendarDays size={23} />
            </div>
            <p>Total Bookings</p>
            <h2>0</h2>
            <small>All your bookings</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue">
              <Clock size={23} />
            </div>
            <p>Upcoming</p>
            <h2>0</h2>
            <small>Scheduled appointments</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <Heart size={23} />
            </div>
            <p>Favorites</p>
            <h2>0</h2>
            <small>Your favorite services</small>
          </div>
        </section>

        {/* Bookings */}
        <section className="customer-bookings" id="bookings">
          <div className="section-heading">
            <div>
              <h2>Upcoming Bookings</h2>
              <p>Keep track of your next appointments.</p>
            </div>

            <button onClick={() => navigate("/bookings")}>
              View All <ArrowRight size={16} />
            </button>
          </div>

          <div className="empty-bookings">
            <div className="empty-icon">
              <CalendarDays size={35} />
            </div>

            <h3>No bookings yet</h3>
            <p>
              You haven't booked any services. Start exploring
              and find the right service for you.
            </p>

            <button
              className="browse-btn"
              onClick={() => navigate("/services")}
            >
              Explore Services
            </button>
          </div>
        </section>

        {/* Discover */}
        <section className="discover-section">
          <div>
            <h2>Discover Something New</h2>
            <p>
              Find trusted professionals and book your next
              appointment with ease.
            </p>
          </div>

          <div className="discover-icon">
            <MapPin size={35} />
          </div>
        </section>

        <footer className="customer-footer">
          © 2026 EasyBooking. All rights reserved.
        </footer>

      </main>
    </div>
  );
}

export default CustomerDashboard;
