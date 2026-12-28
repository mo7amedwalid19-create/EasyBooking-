
import { useNavigate, useOutletContext } from "react-router-dom";
import { useState, useRef } from "react";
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
  Plus,
  ImagePlus,
} from "lucide-react";

import { logout } from "../../../services/authService";
import "./AddService.css";

function AddService() {
  const navigate = useNavigate();
  const { activeMenu, setActiveMenu } = useOutletContext();

  const sidebarOpen = activeMenu === "provider";
  const fileInputRef = useRef(null);

  const fullName = localStorage.getItem("fullName") || "Provider";

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    description: "",
    price: "",
    duration: "",
  });

  const [image, setImage] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Close Sidebar
  const closeSidebar = () => {
    setActiveMenu(null);
  };

  // Handle Sidebar
  const toggleSidebar = () => {
    setActiveMenu(activeMenu === "provider" ? null : "provider");
  };

  // Handle Logout
  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // Handle Form Changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // Handle Image Upload
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Image size must be less than 2MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      setImage(reader.result);
      setError("");
    };

    reader.onerror = () => {
      setError("Unable to read the selected image.");
    };

    reader.readAsDataURL(file);
  };

  // Remove Selected Image
  const handleRemoveImage = () => {
    setImage("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Handle Save Service
  const handleSubmit = (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !formData.name.trim() ||
      !formData.category ||
      !formData.description.trim() ||
      !formData.price ||
      !formData.duration
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (Number(formData.price) <= 0) {
      setError("Price must be greater than zero.");
      return;
    }

    if (!Number.isFinite(Number(formData.price))) {
      setError("Please enter a valid price.");
      return;
    }

    setIsSaving(true);

    try {
      const existingServices = JSON.parse(
        localStorage.getItem("providerServices") || "[]"
      );

      if (!Array.isArray(existingServices)) {
        throw new Error("Invalid services data");
      }

     const providerProfile = JSON.parse(
  localStorage.getItem("providerProfile") || "{}"
);

const newService = {
  id: Date.now(),
  name: formData.name.trim(),
  category: formData.category,
  description: formData.description.trim(),
  provider:
    providerProfile.businessName ||
    providerProfile.ownerName ||
    fullName,
  location: providerProfile.location || "Khartoum",
  price: Number(formData.price),
  duration: Number(formData.duration),
  image,
  status: "Active",
  rating: 0,
  reviews: 0,
  createdAt: new Date().toISOString(),
};
      localStorage.setItem(
        "providerServices",
        JSON.stringify([...existingServices, newService])
      );

      setSuccess("Service added successfully!");

      setTimeout(() => {
        navigate("/provider/services");
      }, 1000);
    } catch (err) {
      console.error("Save service error:", err);
      setError("Unable to save service. Please try again.");
      setIsSaving(false);
    }
  };

  return (
    <div className="provider-layout">

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="provider-sidebar-overlay"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`provider-sidebar ${
          sidebarOpen ? "active" : ""
        }`}
      >
        <div className="provider-sidebar-header">
          <h2>EasyBooking</h2>

          <button
            className="provider-close-menu"
            onClick={closeSidebar}
          >
            <X size={22} />
          </button>
        </div>

        <div className="provider-sidebar-user">
          <div className="provider-avatar">
            {fullName.charAt(0).toUpperCase()}
          </div>

          <div>
            <h4>{fullName}</h4>
            <span>Service Provider</span>
          </div>
        </div>

        <nav className="provider-sidebar-nav">
          <p className="provider-nav-label">MENU</p>

          <button
            onClick={() => navigate("/provider/dashboard")}
          >
            <Home size={19} />
            <span>Overview</span>
          </button>

          <button
            className="active"
            onClick={() => navigate("/provider/services")}
          >
            <BriefcaseBusiness size={19} />
            <span>My Services</span>
          </button>

          <button
            onClick={() => navigate("/provider/bookings")}
          >
            <CalendarDays size={19} />
            <span>Bookings</span>
          </button>

          <button
            onClick={() => navigate("/provider/schedule")}
          >
            <Clock size={19} />
            <span>Schedule</span>
          </button>

          <p className="provider-nav-label">ACCOUNT</p>

          <button
            onClick={() => navigate("/provider/profile")}
          >
            <UserRound size={19} />
            <span>My Profile</span>
          </button>

          <button
            onClick={() => navigate("/provider/settings")}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>
        </nav>

        <button
          className="provider-logout-btn"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="provider-main">

        {/* Topbar */}
        <header className="provider-topbar">
          <div className="provider-topbar-left">

            <button
              className="provider-menu-btn"
              onClick={toggleSidebar}
            >
              {sidebarOpen ? <X size={23} /> : <Menu size={23} />}
            </button>

            <div className="provider-topbar-title">
              <h2>Add New Service</h2>
              <p>Create a service for your customers</p>
            </div>

          </div>

          <div className="provider-topbar-right">
            <div className="provider-user-info">
              <span>{fullName}</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <section className="add-service-page">

          <button
            type="button"
            className="add-service-back-btn"
            onClick={() => navigate("/provider/services")}
          >
            <ArrowLeft size={18} />
            Back to Services
          </button>

          <div className="add-service-card">

            <div className="add-service-card-header">
              <div className="add-service-icon">
                <Plus size={23} />
              </div>

              <div>
                <h3>Service Information</h3>
                <p>
                  Enter the details of the service you want to offer.
                </p>
              </div>
            </div>

            <form
              className="add-service-form"
              onSubmit={handleSubmit}
            >

              <div className="add-service-fields">

                {/* Service Name */}
                <div className="add-service-field">
                  <label htmlFor="service-name">
                    Service Name *
                  </label>

                  <input
                    id="service-name"
                    type="text"
                    name="name"
                    placeholder="e.g. Hair Styling"
                    value={formData.name}
                    onChange={handleChange}
                  />
                </div>

                {/* Category */}
                <div className="add-service-field">
                  <label htmlFor="service-category">
                    Category *
                  </label>

                  <select
                    id="service-category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                  >
                    <option value="">Select Category</option>
                    <option value="Beauty & Salon">
                      Beauty & Salon
                    </option>
                    <option value="Healthcare">
                      Healthcare
                    </option>
                    <option value="Education">
                      Education
                    </option>
                    <option value="Fitness">
                      Fitness
                    </option>
                    <option value="Other">
                      Other
                    </option>
                  </select>
                </div>

                {/* Price */}
                <div className="add-service-field">
                  <label htmlFor="service-price">
                    Price *
                  </label>

                  <input
                    id="service-price"
                    type="number"
                    name="price"
                    min="0.01"
                    step="0.01"
                    placeholder="Enter price"
                    value={formData.price}
                    onChange={handleChange}
                  />
                </div>

                {/* Duration */}
                <div className="add-service-field">
                  <label htmlFor="service-duration">
                    Duration *
                  </label>

                  <select
                    id="service-duration"
                    name="duration"
                    value={formData.duration}
                    onChange={handleChange}
                  >
                    <option value="">Select Duration</option>
                    <option value="15">15 Minutes</option>
                    <option value="30">30 Minutes</option>
                    <option value="45">45 Minutes</option>
                    <option value="60">1 Hour</option>
                    <option value="90">1.5 Hours</option>
                    <option value="120">2 Hours</option>
                  </select>
                </div>

              </div>

              {/* Description */}
              <div className="add-service-field add-service-description">
                <label htmlFor="service-description">
                  Description *
                </label>

                <textarea
                  id="service-description"
                  name="description"
                  rows="5"
                  placeholder="Describe your service..."
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>

              {/* Image Upload */}
              <div className="add-service-field add-service-image-field">
                <label>Service Image (Optional)</label>

                <div className="add-service-upload">

                  {image ? (
                    <div className="add-service-image-preview">
                      <img src={image} alt="Service preview" />

                      <button
                        type="button"
                        onClick={handleRemoveImage}
                      >
                        Remove Image
                      </button>
                    </div>
                  ) : (
                    <div
                      className="add-service-upload-box"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <ImagePlus size={35} />

                      <h4>Upload Service Image</h4>

                      <p>
                        Click to browse your files
                      </p>

                      <span>PNG, JPG or JPEG (Max 2MB)</span>
                    </div>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    hidden
                  />

                </div>
              </div>

              {/* Messages */}
              {error && (
                <p className="add-service-error">
                  {error}
                </p>
              )}

              {success && (
                <p className="add-service-success">
                  {success}
                </p>
              )}

              {/* Actions */}
              <div className="add-service-actions">

                <button
                  type="button"
                  className="add-service-cancel-btn"
                  onClick={() => navigate("/provider/services")}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="add-service-save-btn"
                  disabled={isSaving}
                >
                  <Plus size={18} />
                  {isSaving ? "Saving..." : "Save Service"}
                </button>

              </div>

            </form>
          </div>
        </section>
      </main>
    </div>
  );
}

export default AddService;
