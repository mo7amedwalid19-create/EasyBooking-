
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
  Camera,
  Mail,
  Phone,
  MapPin,
  Building2,
  FileText,
  Edit3,
  Save,
  XCircle,
} from "lucide-react";

import { logout } from "../../../services/authService";
import "./ProviderProfile.css";

function ProviderProfile() {
  const navigate = useNavigate();
  const { activeMenu, setActiveMenu } = useOutletContext();

  const sidebarOpen = activeMenu === "provider";

  const [isEditing, setIsEditing] = useState(false);

  const [profile, setProfile] = useState({
    businessName: "",
    ownerName: "",
    email: "",
    phone: "",
    location: "",
    description: "",
    image: "",
  });

  useEffect(() => {
    const savedProfile = JSON.parse(
      localStorage.getItem("providerProfile") || "null"
    );

    setProfile(
      savedProfile || {
        businessName: "",
        ownerName: localStorage.getItem("fullName") || "",
        email: localStorage.getItem("email") || "",
        phone: "",
        location: "",
        description: "",
        image: "",
      }
    );
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();

    localStorage.setItem("providerProfile", JSON.stringify(profile));

    setIsEditing(false);
    alert("Profile updated successfully!");
  };

  const handleCancel = () => {
    const savedProfile = JSON.parse(
      localStorage.getItem("providerProfile") || "null"
    );

    setProfile(
      savedProfile || {
        businessName: "",
        ownerName: localStorage.getItem("fullName") || "",
        email: localStorage.getItem("email") || "",
        phone: "",
        location: "",
        description: "",
        image: "",
      }
    );

    setIsEditing(false);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getInitials = () => {
    const name = profile.businessName || profile.ownerName || "Provider";

    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join("");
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

          <button className="active">
            <UserRound size={19} />
            My Profile
          </button>

          <button onClick={() => navigate("/provider/settings")}>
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

        <section className="provider-profile-content">

          <div className="profile-page-heading">
            <div>
              <h1>My Profile</h1>
              <p>Manage your business and personal information.</p>
            </div>

            {!isEditing && (
              <button
                className="profile-edit-btn"
                onClick={() => setIsEditing(true)}
              >
                <Edit3 size={17} />
                Edit Profile
              </button>
            )}
          </div>

          <div className="profile-main-card">

            <div className="profile-cover"></div>

            <div className="profile-avatar-section">
              <div className="profile-avatar">
                {profile.image ? (
                  <img src={profile.image} alt="Business profile" />
                ) : (
                  <span>{getInitials()}</span>
                )}
              </div>

              <div className="profile-avatar-info">
                <h2>{profile.businessName || "Your Business Name"}</h2>
                <p>{profile.ownerName || "Provider Name"}</p>
              </div>
            </div>

            <form onSubmit={handleSave} className="profile-form">

              <div className="profile-section-heading">
                <Building2 size={20} />
                <h3>Business Information</h3>
              </div>

              <div className="profile-fields-grid">

                <div className="profile-field">
                  <label>Business Name</label>
                  <div className="profile-input-wrapper">
                    <Building2 size={18} />
                    <input
                      type="text"
                      name="businessName"
                      value={profile.businessName}
                      onChange={handleChange}
                      placeholder="Enter business name"
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div className="profile-field">
                  <label>Owner Name</label>
                  <div className="profile-input-wrapper">
                    <UserRound size={18} />
                    <input
                      type="text"
                      name="ownerName"
                      value={profile.ownerName}
                      onChange={handleChange}
                      placeholder="Enter your name"
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div className="profile-field">
                  <label>Email Address</label>
                  <div className="profile-input-wrapper">
                    <Mail size={18} />
                    <input
                      type="email"
                      name="email"
                      value={profile.email}
                      onChange={handleChange}
                      placeholder="Enter email address"
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div className="profile-field">
                  <label>Phone Number</label>
                  <div className="profile-input-wrapper">
                    <Phone size={18} />
                    <input
                      type="tel"
                      name="phone"
                      value={profile.phone}
                      onChange={handleChange}
                      placeholder="Enter phone number"
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div className="profile-field full-width">
                  <label>Business Location</label>
                  <div className="profile-input-wrapper">
                    <MapPin size={18} />
                    <input
                      type="text"
                      name="location"
                      value={profile.location}
                      onChange={handleChange}
                      placeholder="Enter business location"
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div className="profile-field full-width">
                  <label>Business Description</label>
                  <div className="profile-input-wrapper profile-textarea-wrapper">
                    <FileText size={18} />
                    <textarea
                      name="description"
                      value={profile.description}
                      onChange={handleChange}
                      placeholder="Tell customers about your business..."
                      rows="5"
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div className="profile-field full-width">
                  <label>Business Image URL</label>
                  <div className="profile-input-wrapper">
                    <Camera size={18} />
                    <input
                      type="url"
                      name="image"
                      value={profile.image}
                      onChange={handleChange}
                      placeholder="Paste an image URL"
                      disabled={!isEditing}
                    />
                  </div>
                </div>

              </div>

              {isEditing && (
                <div className="profile-form-actions">
                  <button type="button" onClick={handleCancel}>
                    <XCircle size={17} />
                    Cancel
                  </button>

                  <button type="submit">
                    <Save size={17} />
                    Save Changes
                  </button>
                </div>
              )}

            </form>
          </div>

        </section>
      </main>
    </div>
  );
}

export default ProviderProfile;
