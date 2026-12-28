
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  MapPin,
  User,
  DollarSign,
  FileText,
} from "lucide-react";
import "./BookingDetails.css";

function BookingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);

  useEffect(() => {
    const savedBookings = JSON.parse(
      localStorage.getItem("bookings") || "[]"
    );

    const selectedBooking = savedBookings.find(
      (item) => String(item.id) === String(id)
    );

    setBooking(selectedBooking || null);
  }, [id]);

  if (!booking) {
    return (
      <div className="booking-details-empty">
        <h2>Booking Not Found</h2>
        <button onClick={() => navigate("/bookings")}>
          Back to My Bookings
        </button>
      </div>
    );
  }

  return (
    <div className="booking-details-page">
      <button
        className="back-button"
        onClick={() => navigate("/bookings")}
      >
        <ArrowLeft size={18} />
        Back to My Bookings
      </button>

      <div className="booking-details-card">
        <h1>Booking Details</h1>
        <p>Here are the details of your booking.</p>

        <div className="booking-detail-item">
          <FileText />
          <div>
            <span>Service</span>
            <h3>{booking.serviceName}</h3>
          </div>
        </div>

        <div className="booking-detail-item">
          <User />
          <div>
            <span>Provider</span>
            <h3>{booking.provider}</h3>
          </div>
        </div>

        <div className="booking-detail-item">
          <CalendarDays />
          <div>
            <span>Date</span>
            <h3>{booking.date}</h3>
          </div>
        </div>

        <div className="booking-detail-item">
          <Clock />
          <div>
            <span>Time</span>
            <h3>{booking.time}</h3>
          </div>
        </div>

        <div className="booking-detail-item">
          <DollarSign />
          <div>
            <span>Price</span>
            <h3>${booking.price}</h3>
          </div>
        </div>

        {booking.location && (
          <div className="booking-detail-item">
            <MapPin />
            <div>
              <span>Location</span>
              <h3>{booking.location}</h3>
            </div>
          </div>
        )}

        <div className="booking-detail-item">
          <FileText />
          <div>
            <span>Notes</span>
            <h3>{booking.notes || "No notes added"}</h3>
          </div>
        </div>

        <div className="booking-detail-status">
  <span>Status</span>
  <strong>{booking.status}</strong>
</div>

{booking.status !== "Cancelled" && (
  <button
    className="reschedule-btn"
    onClick={() => navigate(`/bookings/${id}/reschedule`)}
  >
    Reschedule Booking
  </button>
)}
      </div>
    </div>
  );
}

export default BookingDetails;
