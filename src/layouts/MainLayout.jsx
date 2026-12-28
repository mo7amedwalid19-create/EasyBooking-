
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import "./MainLayout.css";

function MainLayout() {
  const [activeMenu, setActiveMenu] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem("token"))
  );
  const [role, setRole] = useState(
    localStorage.getItem("role")?.toLowerCase() || ""
  );

  const navigate = useNavigate();
  const location = useLocation();
  const isDashboardPage =
  location.pathname.startsWith("/provider") ||
  location.pathname.startsWith("/customer") ||
  location.pathname.startsWith("/admin");

  useEffect(() => {
    setIsLoggedIn(Boolean(localStorage.getItem("token")));
    setRole(localStorage.getItem("role")?.toLowerCase() || "");
  }, [location.pathname]);

  const closeMenu = () => {
  setActiveMenu(null);
};

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("fullName");

    setIsLoggedIn(false);
    setRole("");
    closeMenu();

    navigate("/login");
  };

  const dashboardPath =
    role === "customer"
      ? "/customer/dashboard"
      : role === "provider"
      ? "/provider/dashboard"
      : "/admin/dashboard";

return (
  <div className="app-layout">

    {!isDashboardPage && (
      <header className="main-navbar">
        <h2>EasyBooking</h2>

        <button
          className="main-menu-toggle"
          onClick={() =>
            setActiveMenu(activeMenu === "main" ? null : "main")
          }
          aria-label={activeMenu === "main" ? "Close menu" : "Open menu"}
          aria-expanded={activeMenu === "main"}
        >
          {activeMenu === "main" ? <X size={26} /> : <Menu size={26} />}
        </button>

        <nav className={activeMenu === "main" ? "open" : ""}>
          <Link to="/" onClick={closeMenu}>Home</Link>

          {isLoggedIn ? (
            <>
              <Link to={dashboardPath} onClick={closeMenu}>
                Dashboard
              </Link>

              {role === "customer" && (
                <>
                  <Link to="/services" onClick={closeMenu}>
                    Browse Services
                  </Link>
                  <Link to="/bookings" onClick={closeMenu}>
                    My Bookings
                  </Link>
                </>
              )}

              <button className="main-nav-logout" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={closeMenu}>Login</Link>
              <Link to="/register" onClick={closeMenu}>Register</Link>
            </>
          )}
        </nav>
      </header>
    )}

    <main className="main-content">
      <Outlet context={{ activeMenu, setActiveMenu }} />
    </main>

    {!isDashboardPage && (
      <footer className="footer">
        <p>© 2026 EasyBooking. All rights reserved.</p>
      </footer>
    )}

  </div>
);
}

export default MainLayout;
