
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Heart,
  Star,
  MapPin,
  Clock,
  Trash2,
  Search,
} from "lucide-react";

import "./Favorites.css";

// نفس بيانات الخدمات الموجودة في Services.jsx
const servicesData = [
  {
    id: 1,
    name: "Hair Styling",
    category: "Beauty",
    provider: "Sarah Beauty Studio",
    rating: 4.9,
    reviews: 120,
    price: 35,
    duration: "45 min",
    location: "Khartoum",
    image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=600",
  },
  {
    id: 2,
    name: "Dental Consultation",
    category: "Healthcare",
    provider: "Smile Dental Clinic",
    rating: 4.8,
    reviews: 95,
    price: 50,
    duration: "30 min",
    location: "Khartoum",
    image: "https://images.unsplash.com/photo-1606811971618-4486d14f3f99?w=600",
  },
  {
    id: 3,
    name: "Personal Training",
    category: "Fitness",
    provider: "Fit Life Center",
    rating: 4.7,
    reviews: 80,
    price: 25,
    duration: "60 min",
    location: "Omdurman",
    image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600",
  },
  {
    id: 4,
    name: "English Lessons",
    category: "Education",
    provider: "Learn English Academy",
    rating: 4.9,
    reviews: 65,
    price: 20,
    duration: "60 min",
    location: "Khartoum",
    image: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=600",
  },
  {
    id: 5,
    name: "Facial Treatment",
    category: "Beauty",
    provider: "Glow Skin Center",
    rating: 4.8,
    reviews: 110,
    price: 40,
    duration: "50 min",
    location: "Bahri",
    image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600",
  },
  {
    id: 6,
    name: "Medical Checkup",
    category: "Healthcare",
    provider: "Healthy Care Clinic",
    rating: 4.6,
    reviews: 72,
    price: 60,
    duration: "40 min",
    location: "Khartoum",
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600",
  },
];

function Favorites() {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    const savedFavorites = JSON.parse(
      localStorage.getItem("favorites") || "[]"
    );

    setFavorites(savedFavorites);
  }, []);

  const favoriteServices = servicesData.filter((service) =>
    favorites.includes(service.id)
  );

  const removeFavorite = (id) => {
    const updatedFavorites = favorites.filter(
      (item) => item !== id
    );

    setFavorites(updatedFavorites);
    localStorage.setItem(
      "favorites",
      JSON.stringify(updatedFavorites)
    );
  };

  return (
    <div className="favorites-page">
      <main className="favorites-container">
        <button
          className="favorites-back"
          onClick={() => navigate("/customer/dashboard")}
        >
          <ArrowLeft size={18} />
          Dashboard
        </button>

        <section className="favorites-heading">
          <div className="favorites-heading-icon">
            <Heart size={28} fill="currentColor" />
          </div>

          <p>YOUR COLLECTION</p>
          <h1>My Favorites</h1>
          <span>
            Your saved services, all in one place.
          </span>
        </section>

        <div className="favorites-count">
          <h2>Saved Services</h2>
          <span>{favoriteServices.length} services</span>
        </div>

        {favoriteServices.length === 0 ? (
          <div className="favorites-empty">
            <Heart size={55} />
            <h2>No Favorites Yet</h2>
            <p>
              You haven't saved any services yet.
              Browse services and tap the heart icon to save your favorites.
            </p>

            <button onClick={() => navigate("/services")}>
              <Search size={17} />
              Explore Services
            </button>
          </div>
        ) : (
          <div className="favorites-grid">
            {favoriteServices.map((service) => (
              <article className="favorite-card" key={service.id}>
                <div className="favorite-card-image">
                  <img src={service.image} alt={service.name} />

                  <button
                    className="remove-favorite"
                    onClick={() => removeFavorite(service.id)}
                    aria-label="Remove from favorites"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <div className="favorite-card-body">
                  <span className="favorite-category">
                    {service.category}
                  </span>

                  <h3>{service.name}</h3>
                  <p>{service.provider}</p>

                  <div className="favorite-rating">
                    <Star size={15} fill="#F5B544" color="#F5B544" />
                    <strong>{service.rating}</strong>
                    <span>({service.reviews} reviews)</span>
                  </div>

                  <div className="favorite-details">
                    <span>
                      <Clock size={15} />
                      {service.duration}
                    </span>

                    <span>
                      <MapPin size={15} />
                      {service.location}
                    </span>
                  </div>

                  <div className="favorite-card-footer">
                    <strong>${service.price}</strong>

                    <button
                      onClick={() =>
                        navigate(`/services/${service.id}`)
                      }
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default Favorites;
