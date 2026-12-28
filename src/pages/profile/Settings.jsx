
import { useState } from "react";
import {
  Bell,
  Lock,
  Eye,
  Globe,
  Save,
  ShieldCheck,
} from "lucide-react";
import "./Settings.css";

function Settings() {
  const [settings, setSettings] = useState(() => ({
    emailNotifications:
      localStorage.getItem("emailNotifications") !== "false",
    bookingNotifications:
      localStorage.getItem("bookingNotifications") !== "false",
    smsNotifications:
      localStorage.getItem("smsNotifications") === "true",
    profileVisibility:
      localStorage.getItem("profileVisibility") || "public",
  }));

  const handleToggle = (name) => {
    setSettings((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  const handleSave = () => {
    localStorage.setItem(
      "emailNotifications",
      settings.emailNotifications
    );
    localStorage.setItem(
      "bookingNotifications",
      settings.bookingNotifications
    );
    localStorage.setItem(
      "smsNotifications",
      settings.smsNotifications
    );
    localStorage.setItem(
      "profileVisibility",
      settings.profileVisibility
    );

    alert("Settings saved successfully!");
  };

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <h1>Settings</h1>
        <p>Manage your account preferences and privacy.</p>
      </div>

      {/* Notifications */}
      <section className="settings-card">
        <div className="settings-card-heading">
          <div className="settings-icon">
            <Bell size={21} />
          </div>
          <div>
            <h2>Notifications</h2>
            <p>Choose how you want to receive notifications.</p>
          </div>
        </div>

        <div className="settings-option">
          <div>
            <h3>Email Notifications</h3>
            <p>Receive updates through your email.</p>
          </div>
          <input
            type="checkbox"
            checked={settings.emailNotifications}
            onChange={() => handleToggle("emailNotifications")}
          />
        </div>

        <div className="settings-option">
          <div>
            <h3>Booking Notifications</h3>
            <p>Get notified about booking confirmations and updates.</p>
          </div>
          <input
            type="checkbox"
            checked={settings.bookingNotifications}
            onChange={() => handleToggle("bookingNotifications")}
          />
        </div>

        <div className="settings-option">
          <div>
            <h3>SMS Notifications</h3>
            <p>Receive updates through text messages.</p>
          </div>
          <input
            type="checkbox"
            checked={settings.smsNotifications}
            onChange={() => handleToggle("smsNotifications")}
          />
        </div>
      </section>

      {/* Privacy */}
      <section className="settings-card">
        <div className="settings-card-heading">
          <div className="settings-icon">
            <ShieldCheck size={21} />
          </div>
          <div>
            <h2>Privacy</h2>
            <p>Control your profile visibility.</p>
          </div>
        </div>

        <div className="settings-option privacy-option">
          <div>
            <h3>Profile Visibility</h3>
            <p>Choose who can see your profile.</p>
          </div>

          <select
            value={settings.profileVisibility}
            onChange={(e) =>
              setSettings((prev) => ({
                ...prev,
                profileVisibility: e.target.value,
              }))
            }
          >
            <option value="public">Public</option>
            <option value="private">Private</option>
          </select>
        </div>
      </section>

      {/* Security */}
      <section className="settings-card">
        <div className="settings-card-heading">
          <div className="settings-icon">
            <Lock size={21} />
          </div>
          <div>
            <h2>Security</h2>
            <p>Keep your account safe and secure.</p>
          </div>
        </div>

        <div className="settings-option">
          <div>
            <h3>Password</h3>
            <p>Change your account password.</p>
          </div>
          <button
            className="settings-secondary-btn"
            type="button"
            onClick={() =>
              alert("Password change will be connected to the backend later.")
            }
          >
            Change Password
          </button>
        </div>
      </section>

      <button
        className="settings-save-btn"
        onClick={handleSave}
      >
        <Save size={18} />
        Save Settings
      </button>
    </div>
  );
}

export default Settings;
