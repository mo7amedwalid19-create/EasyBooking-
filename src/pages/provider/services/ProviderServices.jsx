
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
  Plus,
  Search,
  Package,
  Clock3,
  DollarSign,
} from "lucide-react";

import { logout } from "../../../services/authService";
import "./ProviderServices.css";

function ProviderServices() {
  const navigate = useNavigate();
  const { activeMenu, setActiveMenu } = useOutletContext();

  const [services, setServices] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const sidebarOpen = activeMenu === "provider";

  const setSidebarOpen = (isOpen) => {
    setActiveMenu(isOpen ? "provider" : null);
  };

  const fullName = localStorage.getItem("fullName") || "Provider";

  // Load services from localStorage
  useEffect(() => {
    const savedServices = JSON.parse(
      localStorage.getItem("providerServices") || "[]"
    );

    setServices(savedServices);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // Search services
  const filteredServices = services.filter((service) => {
    const name = service.name?.toLowerCase() || "";
    const category = service.category?.toLowerCase() || "";
    const search = searchTerm.toLowerCase();

    return name.includes(search) || category.includes(search);
  });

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

          <a href="/provider/services" className="active">
            <BriefcaseBusiness size={19} />
            My Services
          </a>

          <a
            href="/provider/bookings"
            onClick={(e) => {
              e.preventDefault();
              setSidebarOpen(false);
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
            <h2>My Services</h2>
            <p>Manage your business services.</p>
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

        {/* Page Actions */}
        <div className="services-page-heading">
          <button
            className="provider-add-btn"
            onClick={() => navigate("/provider/services/add")}
          >
            <Plus size={18} />
            Add New Service
          </button>
        </div>

        {/* Search */}
        <section className="provider-services-toolbar">
          <div className="provider-services-search">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search services..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </section>

        {/* Services List */}
        {filteredServices.length > 0 ? (
          <section className="provider-services-grid">

            {filteredServices.map((service) => (
              <article className="provider-service-card" key={service.id}>

                <div className="provider-service-image">
                  {service.image ? (
                    <img src={service.image} alt={service.name} />
                  ) : (
                    <Package size={42} />
                  )}

                  <span className="provider-service-status">
                    {service.status || "Active"}
                  </span>
                </div>

                <div className="provider-service-content">

                  <span className="provider-service-category">
                    {service.category}
                  </span>

                  <h3>{service.name}</h3>

                  <p className="provider-service-description">
                    {service.description || "No description provided."}
                  </p>

                  <div className="provider-service-details">

                    <span>
                      <DollarSign size={16} />
                      {Number(service.price).toLocaleString()}
                    </span>

                    <span>
                      <Clock3 size={16} />
                      {service.duration} min
                    </span>

                  </div>

                </div>

              </article>
            ))}

          </section>
        ) : (
          <section className="provider-services-empty">

            <div className="provider-services-empty-icon">
              <Package size={40} />
            </div>

            <h2>
              {services.length === 0
                ? "No Services Yet"
                : "No Matching Services"}
            </h2>

            <p>
              {services.length === 0
                ? "You haven't added any services yet. Start by creating your first service."
                : "Try searching with another service name or category."}
            </p>

            {services.length === 0 && (
              <button
                className="provider-add-btn"
                onClick={() => navigate("/provider/services/add")}
              >
                <Plus size={18} />
                Add Your First Service
              </button>
            )}

          </section>
        )}

      </main>
    </div>
  );
}

export default ProviderServices;
