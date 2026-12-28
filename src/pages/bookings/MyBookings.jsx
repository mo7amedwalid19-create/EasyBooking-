
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  MapPin,
  XCircle,
  ClipboardList,
} from "lucide-react";

import "./MyBookings.css";

function MyBookings() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);

  // Load bookings from localStorage
  useEffect(() => {
    const savedBookings = JSON.parse(
      localStorage.getItem("bookings") || "[]"
    );

    setBookings(savedBookings);
  }, []);

  // Cancel booking
  const handleCancel = (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    const updatedBookings = bookings.map((booking) =>
      booking.id === bookingId
        ? { ...booking, status: "Cancelled" }
        : booking
    );

    setBookings(updatedBookings);

    localStorage.setItem(
      "bookings",
      JSON.stringify(updatedBookings)
    );
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "Confirmed":
        return "confirmed";
      case "Cancelled":
        return "cancelled";
      default:
        return "pending";
    }
  };

  return (
    <div className="my-bookings-page">
      
      <main className="my-bookings-container">
        <div className="my-bookings-heading">
          <p>YOUR APPOINTMENTS</p>
          <h1>My Bookings</h1>
          <span>Manage and track all your appointments.</span>
        </div>

        <div className="booking-stats">
          <div>
            <span>Total Bookings</span>
            <strong>{bookings.length}</strong>
          </div>

          <div>
            <span>Pending</span>
            <strong>
              {bookings.filter((b) => b.status === "Pending").length}
            </strong>
          </div>

          <div>
            <span>Confirmed</span>
            <strong>
              {bookings.filter((b) => b.status === "Confirmed").length}
            </strong>
          </div>

          <div>
            <span>Cancelled</span>
            <strong>
              {bookings.filter((b) => b.status === "Cancelled").length}
            </strong>
          </div>
        </div>

        <section className="bookings-list-section">
          <div className="bookings-list-heading">
            <h2>All Appointments</h2>
            <span>{bookings.length} bookings</span>
          </div>

          {bookings.length === 0 ? (
            <div className="empty-bookings">
              <ClipboardList size={55} />
              <h2>No Bookings Yet</h2>
              <p>
                You haven't booked any services yet.
                Explore our services and book your first appointment.
              </p>

              <button onClick={() => navigate("/services")}>
                Explore Services
              </button>
            </div>
          ) : (
            <div className="bookings-list">
              {bookings
                .slice()
                .sort((a, b) => b.id - a.id)
                .map((booking) => (
                  <article className="booking-item" key={booking.id}>
                    <div className="booking-item-main">
                      <div className="booking-item-icon">
                        <CalendarDays size={25} />
                      </div>

                      <div className="booking-item-info">
                        <h3>{booking.serviceName}</h3>
                        <p>{booking.provider}</p>

                        <div className="booking-item-details">
                          <span>
                            <CalendarDays size={15} />
                            {booking.date}
                          </span>

                          <span>
                            <Clock size={15} />
                            {booking.time}
                          </span>

                          {booking.location && (
                            <span>
                              <MapPin size={15} />
                              {booking.location}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="booking-item-actions">
                      <span
                        className={`booking-status ${getStatusClass(
                          booking.status
                        )}`}
                      >
                        {booking.status}
                      </span>

                      <strong>${booking.price}</strong>

                      {booking.status !== "Cancelled" && (
                        <button
                          className="cancel-booking-btn"
                          onClick={() => handleCancel(booking.id)}
                        >
                          <XCircle size={16} />
                          Cancel
                        </button>
                        
                      )}
                      <button
  className="view-details-btn"
  onClick={() => navigate(`/bookings/${booking.id}`)}
>
  View Details
</button>
                    </div>
                  </article>
                ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default MyBookings;
