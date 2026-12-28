
import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./AdminDashboard.css";

const BASE_URL = "https://localhost:7076";

function AdminDashboard() {
  const { activeMenu, setActiveMenu } = useOutletContext();
const navigate = useNavigate();

const sidebarOpen = activeMenu === "admin";

const setSidebarOpen = (isOpen) => {
  setActiveMenu(isOpen ? "admin" : null);
};
  const [activeTab, setActiveTab] = useState("overview");
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [rejectionReasons, setRejectionReasons] = useState({});

  const token = localStorage.getItem("token");

  const fetchProviders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${BASE_URL}/api/admin/providers/pending`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load providers");
      }

      const data = Array.isArray(result.data)
        ? result.data
        : Array.isArray(result)
          ? result
          : [];

      setProviders(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchProviders();
    }
  }, []);

  const reviewProvider = async (id, isApproved) => {
    const rejectionReason = rejectionReasons[id]?.trim() || "";

    if (!isApproved && !rejectionReason) {
      setError("Please enter a reason for rejection.");
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await fetch(
        `${BASE_URL}/api/admin/providers/${id}/review`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(
            isApproved
              ? { isApproved: true }
              : { isApproved: false, rejectionReason }
          ),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Review failed");
      }

      setMessage(
        isApproved
          ? "Provider approved successfully."
          : "Provider rejected successfully."
      );

      setProviders((previous) =>
        previous.filter((provider) => provider.id !== id)
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const pendingCount = providers.length;

  return (
    <div className="admin-dashboard">
      {sidebarOpen && (
  <div
    className="admin-sidebar-overlay"
    onClick={() => setSidebarOpen(false)}
  ></div>
)}
      <aside className={`admin-sidebar ${sidebarOpen ? "admin-sidebar-open" : ""}`}>
        <h2>EasyBooking</h2>
        <button
  className="admin-close-btn"
  onClick={() => setSidebarOpen(false)}
>
  <X size={22} />
</button>
        <p className="admin-label">ADMIN PANEL</p>

        <button
          className={activeTab === "overview" ? "active" : ""}
          onClick={() => setActiveTab("overview")}
        >
          Overview
        </button>

        <button
          className={activeTab === "providers" ? "active" : ""}
          onClick={() => setActiveTab("providers")}
        >
          Pending Providers
        </button>

        <button
          onClick={() => {
            localStorage.clear();
            window.location.href = "/login";
          }}
        >
          Logout
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
  <button
    className="admin-menu-btn"
    onClick={() =>
      setActiveMenu(activeMenu === "admin" ? null : "admin")
    }
    aria-label="Toggle sidebar"
  >
    {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
  </button>

  <div>
    <h1>Admin Dashboard</h1>
    <p>Manage your EasyBooking platform</p>
  </div>

  <span>Super Admin</span>
</header>

        {error && <div className="admin-error">{error}</div>}
        {message && <div className="admin-success">{message}</div>}

        {activeTab === "overview" && (
          <section>
            <h2>Overview</h2>

            <div className="admin-stats">
              <div className="admin-stat-card">
                <p>Pending Providers</p>
                <h2>{pendingCount}</h2>
              </div>

              <div className="admin-stat-card">
                <p>Platform</p>
                <h2>EasyBooking</h2>
              </div>
            </div>


            <button
              className="admin-primary-btn"
              onClick={() => setActiveTab("providers")}
            >
              Review Pending Providers
            </button>
          </section>
        )}

        {activeTab === "providers" && (
          <section>
            <div className="providers-heading">
              <div>
                <h2>Pending Providers</h2>
                <p>Review provider registration requests</p>
              </div>

              <button
                className="admin-primary-btn"
                onClick={fetchProviders}
              >
                Refresh
              </button>
            </div>

            {loading ? (
              <p>Loading providers...</p>
            ) : providers.length === 0 ? (
              <p>No pending providers found.</p>
            ) : (
              <div className="provider-list">
                {providers.map((provider) => (
                  <div className="provider-card" key={provider.id}>
                    <h3>{provider.businessName}</h3>

                    <p><strong>Specialty:</strong> {provider.specialty}</p>
                    <p><strong>Bio:</strong> {provider.bio}</p>
                    <p><strong>Address:</strong> {provider.address}</p>
                    <p><strong>Status:</strong> {provider.status}</p>

                    <textarea
                      placeholder="Enter rejection reason..."
                      value={rejectionReasons[provider.id] || ""}
                      onChange={(e) =>
                        setRejectionReasons((previous) => ({
                          ...previous,
                          [provider.id]: e.target.value,
                        }))
                      }
                    />

                    <div className="provider-actions">
                      <button
                        className="approve-btn"
                        onClick={() =>
                          reviewProvider(provider.id, true)
                        }
                      >
                        Approve
                      </button>

                      <button
                        className="reject-btn"
                        onClick={() =>
                          reviewProvider(provider.id, false)
                        }
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;
