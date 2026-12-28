
import { useState } from "react";
import { UserRound, Mail, Phone, MapPin, Save } from "lucide-react";
import "./MyProfile.css";

function MyProfile() {
  const [profile, setProfile] = useState({
    fullName: localStorage.getItem("fullName") || "",
    email: localStorage.getItem("email") || "",
    phone: "",
    address: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    localStorage.setItem("fullName", profile.fullName);
    localStorage.setItem("email", profile.email);

    alert("Profile updated successfully!");
  };

  return (
    <div className="profile-page">
      <div className="profile-heading">
        <h1>My Profile</h1>
        <p>Manage your personal information</p>
      </div>

      <div className="profile-card">
        <div className="profile-avatar">
          <UserRound size={40} />
        </div>

        <h2>{profile.fullName || "Your Name"}</h2>
        <p>{profile.email || "your@email.com"}</p>

        <form onSubmit={handleSubmit}>
          <div className="profile-form-grid">
            <div className="profile-field">
              <label>Full Name</label>
              <div className="profile-input">
                <UserRound size={18} />
                <input
                  type="text"
                  name="fullName"
                  value={profile.fullName}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                />
              </div>
            </div>

            <div className="profile-field">
              <label>Email Address</label>
              <div className="profile-input">
                <Mail size={18} />
                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            <div className="profile-field">
              <label>Phone Number</label>
              <div className="profile-input">
                <Phone size={18} />
                <input
                  type="tel"
                  name="phone"
                  value={profile.phone}
                  onChange={handleChange}
                  placeholder="Enter your phone"
                />
              </div>
            </div>

            <div className="profile-field">
              <label>Address</label>
              <div className="profile-input">
                <MapPin size={18} />
                <input
                  type="text"
                  name="address"
                  value={profile.address}
                  onChange={handleChange}
                  placeholder="Enter your address"
                />
              </div>
            </div>
          </div>

          <button type="submit" className="profile-save-btn">
            <Save size={18} />
            Save Changes
          </button>
        </form>
      </div>
    </div>
  );
}

export default MyProfile;
