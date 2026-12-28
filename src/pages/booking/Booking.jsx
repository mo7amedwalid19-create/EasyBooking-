
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  MapPin,
  CheckCircle,
} from "lucide-react";

import "./Booking.css";

// Temporary services data
const servicesData = [
  {
    id: 1,
    name: "Hair Styling",
    provider: "Sarah Beauty Studio",
    price: 35,
    duration: "45 min",
    location: "Khartoum",
  },
  {
    id: 2,
    name: "Dental Consultation",
    provider: "Smile Dental Clinic",
    price: 50,
    duration: "30 min",
    location: "Khartoum",
  },
  {
    id: 3,
    name: "Personal Training",
    provider: "Fit Life Center",
    price: 25,
    duration: "60 min",
    location: "Omdurman",
  },
  {
    id: 4,
    name: "English Lessons",
    provider: "Learn English Academy",
    price: 20,
    duration: "60 min",
    location: "Khartoum",
  },
  {
    id: 5,
    name: "Facial Treatment",
    provider: "Glow Skin Center",
    price: 40,
    duration: "50 min",
    location: "Bahri",
  },
  {
    id: 6,
    name: "Medical Checkup",
    provider: "Healthy Care Clinic",
    price: 60,
    duration: "40 min",
    location: "Khartoum",
  },
];
const getServiceById = (id) => {
  const providerServices = JSON.parse(
    localStorage.getItem("providerServices") || "[]"
  );

  const allServices = [
    ...servicesData,
    ...providerServices.filter(
      (item) => item.status === "Active"
    ),
  ];

  const service = allServices.find(
    (item) => String(item.id) === String(id)
  );

  if (!service) return null;

  return {
    ...service,
    duration:
      typeof service.duration === "number"
        ? `${service.duration} min`
        : service.duration,
    location: service.location || "Khartoum",
    provider: service.provider || "Service Provider",
  };
};
const availableTimes = [
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
];

function Booking() {
  const { id } = useParams();
  const navigate = useNavigate();

  const service = getServiceById(id);

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [notes, setNotes] = useState("");

  const today = new Date().toISOString().split("T")[0];

  const handleBooking = (e) => {
    e.preventDefault();

    if (!selectedDate || !selectedTime) {
      alert("Please select a date and time.");
      return;
    }
console.log("SERVICE BEFORE BOOKING:", service);
console.log("SERVICE ID:", service.id);
 const booking = {
  id: Date.now(),
  serviceId: service.id,
  serviceName: service.name,
  category: service.category || "Other",

  provider: service.provider,
  customerName: localStorage.getItem("fullName") || "Customer",

  price: Number(service.price),
  duration: service.duration,
  location: service.location,

  date: selectedDate,
  time: selectedTime,
  notes,

  status: "Pending",
  createdAt: new Date().toISOString(),
};

    const existingBookings = JSON.parse(
      localStorage.getItem("bookings") || "[]"
    );

    localStorage.setItem(
      "bookings",
      JSON.stringify([...existingBookings, booking])
    );

    alert("Booking created successfully!");

    navigate("/bookings");
  };

  if (!service) {
    return (
      <div className="booking-not-found">
        <h2>Service Not Found</h2>
        <button onClick={() => navigate("/services")}>
          Back to Services
        </button>
      </div>
    );
  }

  return (
    <div className="booking-page">

      <main className="booking-container">
        <button
  className="booking-back-btn"
  onClick={() => navigate(`/services/${id}`)}
>
  <ArrowLeft size={18} />
  Back to Service
</button>
        <div className="booking-heading">
          <p>COMPLETE YOUR APPOINTMENT</p>
          <h1>Book Your Service</h1>
          <span>Select your preferred date and time.</span>
        </div>

        <div className="booking-layout">
          <form className="booking-form" onSubmit={handleBooking}>
            <section className="booking-section">
              <h2>
                <CalendarDays size={21} />
                Select Date
              </h2>

              <input
                type="date"
                min={today}
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setSelectedTime("");
                }}
                required
              />
            </section>

            <section className="booking-section">
              <h2>
                <Clock size={21} />
                Select Time
              </h2>

              {!selectedDate ? (
                <p className="select-date-message">
                  Please select a date first.
                </p>
              ) : (
                <div className="time-slots">
                  {availableTimes.map((time) => (
                    <button
                      type="button"
                      key={time}
                      className={
                        selectedTime === time ? "time-slot selected" : "time-slot"
                      }
                      onClick={() => setSelectedTime(time)}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section className="booking-section">
              <h2>Additional Notes</h2>

              <textarea
                placeholder="Any special requests? (Optional)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows="4"
              />
            </section>

            <button
              type="submit"
              className="confirm-booking-btn"
              disabled={!selectedDate || !selectedTime}
            >
              <CheckCircle size={19} />
              Confirm Booking
            </button>
          </form>

          <aside className="booking-service-card">
            <h2>Booking Summary</h2>

            <h3>{service.name}</h3>
            <p>{service.provider}</p>

            <div>
              <Clock size={17} />
              {service.duration}
            </div>

            <div>
              <MapPin size={17} />
              {service.location}
            </div>

            <hr />

            <div className="booking-price">
              <span>Total Price</span>
              <strong>${service.price}</strong>
            </div>

            <small>
              Your booking will be saved locally for this frontend demo.
              It is not sent to the backend yet.
            </small>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default Booking;
