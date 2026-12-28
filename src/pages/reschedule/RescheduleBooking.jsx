
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, Clock } from "lucide-react";
import "./RescheduleBooking.css";

function RescheduleBooking() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");

  const timeSlots = [
    "09:00 AM",
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM",
  ];

  useEffect(() => {
    const savedBookings = JSON.parse(
      localStorage.getItem("bookings") || "[]"
    );

    const selectedBooking = savedBookings.find(
      (item) => String(item.id) === String(id)
    );

    if (selectedBooking) {
      setBooking(selectedBooking);
      setSelectedDate(selectedBooking.date);
      setSelectedTime(selectedBooking.time);
    }
  }, [id]);

  const handleReschedule = (e) => {
    e.preventDefault();

    if (!selectedDate || !selectedTime) {
      alert("Please select a date and time.");
      return;
    }

    const savedBookings = JSON.parse(
      localStorage.getItem("bookings") || "[]"
    );

    const updatedBookings = savedBookings.map((item) =>
      String(item.id) === String(id)
        ? {
            ...item,
            date: selectedDate,
            time: selectedTime,
          }
        : item
    );

    localStorage.setItem(
      "bookings",
      JSON.stringify(updatedBookings)
    );

    alert("Booking rescheduled successfully!");
    navigate("/bookings");
  };

  if (!booking) {
    return <h2>Booking Not Found</h2>;
  }

  if (booking.status === "Cancelled") {
    return (
      <div>
        <h2>Cannot Reschedule</h2>
        <p>Cancelled bookings cannot be rescheduled.</p>
        <button onClick={() => navigate("/bookings")}>
          Back to My Bookings
        </button>
      </div>
    );
  }

  return (
    <div className="reschedule-page">
      <button onClick={() => navigate(`/bookings/${id}`)}>
        <ArrowLeft size={18} />
        Back to Booking Details
      </button>

      <div className="reschedule-card">
        <h1>Reschedule Booking</h1>
        <p>Choose a new date and time for your appointment.</p>

        <h3>{booking.serviceName}</h3>
        <p>{booking.provider}</p>

        <form onSubmit={handleReschedule}>
          <label>
            <CalendarDays size={18} />
            Select New Date
          </label>

          <input
            type="date"
            min={new Date().toISOString().split("T")[0]}
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            required
          />

          <label>
            <Clock size={18} />
            Select New Time
          </label>

          <div className="reschedule-time-slots">
            {timeSlots.map((time) => (
              <button
                type="button"
                key={time}
                className={
                  selectedTime === time ? "selected" : ""
                }
                onClick={() => setSelectedTime(time)}
              >
                {time}
              </button>
            ))}
          </div>

          <button type="submit">
            Confirm New Appointment
          </button>
        </form>
      </div>
    </div>
  );
}

export default RescheduleBooking;
