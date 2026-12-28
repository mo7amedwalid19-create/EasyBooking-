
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
  Bell,
  LockKeyhole,
  UserCog,
  CalendarCheck,
  Save,
  Eye,
  EyeOff,
} from "lucide-react";

import { logout } from "../../../services/authService";
import "./ProviderSettings.css";

function ProviderSettings() {
  const navigate = useNavigate();
  const { activeMenu, setActiveMenu } = useOutletContext();

  const sidebarOpen = activeMenu === "provider";

  const [settings, setSettings] = useState({
    emailNotifications: true,
    bookingNotifications: true,
    reminderNotifications: false,
    autoConfirm: false,
    availableForBookings: true,
  });

  const [showPassword, setShowPassword] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    const savedSettings = JSON.parse(
      localStorage.getItem("providerSettings") || "null"
    );

    if (savedSettings) {
      setSettings(savedSettings);
    }
  }, []);

  const handleToggle = (name) => {
    setSettings((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  const handleSaveSettings = () => {
    localStorage.setItem("providerSettings", JSON.stringify(settings));
    alert("Settings saved successfully!");
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswords((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();

    if (passwords.newPassword.length < 6) {
      alert("New password must be at least 6 characters.");
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      alert("New password and confirmation do not match.");
      return;
    }

    alert(
      "Password change is not connected to the backend yet."
    );

    setPasswords({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  };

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

      <aside
        className={`provider-sidebar ${
          sidebarOpen ? "provider-sidebar-open" : ""
        }`}
      >
        <div className="provider-brand">
          <CalendarDays size={25} />
          <h2>EasyBooking</h2>
        </div>

        <p className="provider-menu-label">MENU</p>

        <nav className="provider-nav">
          <button onClick={() => navigate("/provider/dashboard")}>
            <Home size={19} />
            Dashboard
          </button>

          <button onClick={() => navigate("/provider/services")}>
            <BriefcaseBusiness size={19} />
            My Services
          </button>

          <button onClick={() => navigate("/provider/bookings")}>
            <CalendarDays size={19} />
            Bookings
          </button>

          <button onClick={() => navigate("/provider/schedule")}>
            <Clock size={19} />
            Schedule
          </button>

          <button onClick={() => navigate("/provider/profile")}>
            <UserRound size={19} />
            My Profile
          </button>

          <button className="active">
            <Settings size={19} />
            Settings
          </button>
        </nav>

        <button className="provider-logout" onClick={handleLogout}>
          <LogOut size={19} />
          Logout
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
        </header>

        <section className="provider-settings-content">

          <div className="settings-page-heading">
            <h1>Settings</h1>
            <p>Manage your account and business preferences.</p>
          </div>

          {/* Account Settings */}

          <div className="settings-card">
            <div className="settings-card-heading">
              <UserCog size={21} />
              <div>
                <h2>Account Settings</h2>
                <p>Manage your account preferences.</p>
              </div>
            </div>

            <div className="settings-option">
              <div>
                <h3>Account Status</h3>
                <p>Allow customers to book your services.</p>
              </div>

              <button
                type="button"
                className={`settings-switch ${
                  settings.availableForBookings ? "switch-active" : ""
                }`}
                onClick={() => handleToggle("availableForBookings")}
                aria-label="Toggle booking availability"
                aria-pressed={settings.availableForBookings}
              >
                <span />
              </button>
            </div>

            <div className="settings-option">
              <div>
                <h3>Auto Confirm Bookings</h3>
                <p>Automatically confirm new booking requests.</p>
              </div>

              <button
                type="button"
                className={`settings-switch ${
                  settings.autoConfirm ? "switch-active" : ""
                }`}
                onClick={() => handleToggle("autoConfirm")}
                aria-label="Toggle automatic booking confirmation"
                aria-pressed={settings.autoConfirm}
              >
                <span />
              </button>
            </div>
          </div>

          {/* Notifications */}

          <div className="settings-card">
            <div className="settings-card-heading">
              <Bell size={21} />
              <div>
                <h2>Notifications</h2>
                <p>Choose which notifications you want to receive.</p>
              </div>
            </div>

            <div className="settings-option">
              <div>
                <h3>Email Notifications</h3>
                <p>Receive important updates by email.</p>
              </div>

              <button
                type="button"
                className={`settings-switch ${
                  settings.emailNotifications ? "switch-active" : ""
                }`}
                onClick={() => handleToggle("emailNotifications")}
                aria-label="Toggle email notifications"
                aria-pressed={settings.emailNotifications}
              >
                <span />
              </button>
            </div>

            <div className="settings-option">
              <div>
                <h3>Booking Notifications</h3>
                <p>Get notified when a customer makes a booking.</p>
              </div>

              <button
                type="button"
                className={`settings-switch ${
                  settings.bookingNotifications ? "switch-active" : ""
                }`}
                onClick={() => handleToggle("bookingNotifications")}
                aria-label="Toggle booking notifications"
                aria-pressed={settings.bookingNotifications}
              >
                <span />
              </button>
            </div>

            <div className="settings-option">
              <div>
                <h3>Appointment Reminders</h3>
                <p>Receive reminders about upcoming appointments.</p>
              </div>

              <button
                type="button"
                className={`settings-switch ${
                  settings.reminderNotifications ? "switch-active" : ""
                }`}
                onClick={() => handleToggle("reminderNotifications")}
                aria-label="Toggle appointment reminders"
                aria-pressed={settings.reminderNotifications}
              >
                <span />
              </button>
            </div>
          </div>

          {/* Password */}

          <div className="settings-card">
            <div className="settings-card-heading">
              <LockKeyhole size={21} />
              <div>
                <h2>Change Password</h2>
                <p>Update your account password.</p>
              </div>
            </div>

            <form
              className="settings-password-form"
              onSubmit={handlePasswordSubmit}
            >
              {[
                {
                  name: "currentPassword",
                  label: "Current Password",
                  placeholder: "Enter current password",
                },
                {
                  name: "newPassword",
                  label: "New Password",
                  placeholder: "Enter new password",
                },
                {
                  name: "confirmPassword",
                  label: "Confirm New Password",
                  placeholder: "Confirm new password",
                },
              ].map((field) => (
                <div className="settings-password-field" key={field.name}>
                  <label>{field.label}</label>

                  <div className="settings-password-input">
                    <input
                      type={showPassword ? "text" : "password"}
                      name={field.name}
                      value={passwords[field.name]}
                      onChange={handlePasswordChange}
                      placeholder={field.placeholder}
                      required
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Show or hide password"
                    >
                      {showPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>
              ))}

              <button type="submit" className="settings-password-btn">
                <LockKeyhole size={17} />
                Update Password
              </button>
            </form>
          </div>

          {/* Save */}

          <div className="settings-save-section">
            <button
              className="settings-save-btn"
              onClick={handleSaveSettings}
            >
              <Save size={18} />
              Save Settings
            </button>
          </div>

        </section>
      </main>
    </div>
  );
}

export default ProviderSettings;
