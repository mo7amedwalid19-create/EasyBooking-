
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  Star,
  MapPin,
  Clock,
  ArrowLeft,
  Heart,
} from "lucide-react";

import "./Services.css";

// Temporary services data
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
const getAllServices = () => {
  const savedServices = JSON.parse(
    localStorage.getItem("providerServices") || "[]"
  );

  const activeServices = savedServices
    .filter((service) => service.status === "Active")
    .map((service) => ({
      ...service,
      rating: service.rating || 0,
      reviews: service.reviews || 0,
      duration: `${service.duration} min`,
      location: service.location || "Khartoum",
      image:
        service.image ||
        "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=600",
    }));

  return [...servicesData, ...activeServices];
};

const categories = [
  "All",
  "Beauty",
  "Healthcare",
  "Fitness",
  "Education",
];

function Services() {
  const navigate = useNavigate();
  const [allServices, setAllServices] = useState(getAllServices);

useEffect(() => {
  const loadServices = () => {
    setAllServices(getAllServices());
  };

  window.addEventListener("focus", loadServices);

  return () => {
    window.removeEventListener("focus", loadServices);
  };
}, []);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [maxPrice, setMaxPrice] = useState(1000);
  const [favorites, setFavorites] = useState(() => {
  return JSON.parse(localStorage.getItem("favorites") || "[]");
});

  const filteredServices = allServices.filter((service) => {
  const matchesSearch =
    service.name.toLowerCase().includes(search.toLowerCase()) ||
    (service.provider || "")
      .toLowerCase()
      .includes(search.toLowerCase());

  // Normalize categories
  const serviceCategory =
    service.category === "Beauty & Salon"
      ? "Beauty"
      : service.category;

  const matchesCategory =
    category === "All" || serviceCategory === category;

  const matchesPrice = Number(service.price) <= maxPrice;

  return (
    matchesSearch &&
    matchesCategory &&
    matchesPrice
  );
});

  const toggleFavorite = (id) => {
  setFavorites((prev) => {
    const updatedFavorites = prev.includes(id)
      ? prev.filter((item) => item !== id)
      : [...prev, id];

    localStorage.setItem(
      "favorites",
      JSON.stringify(updatedFavorites)
    );

    return updatedFavorites;
  });
};

  return (
    <div className="services-page">
      {/* Hero */}
      <section className="services-hero">
        <p>DISCOVER OUR SERVICES</p>
        <h1>Find the Perfect Service for You</h1>
        <span>
          Explore trusted professionals and book your next appointment.
        </span>

        <div className="services-search">
          <Search size={21} />
          <input
            type="text"
            placeholder="Search for services or providers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </section>

      {/* Categories */}
      <main className="services-content">

        <section className="categories-section">
          <div className="services-section-title">
            <h2>Browse Categories</h2>
            <p>Choose a category to explore services.</p>
          </div>

          <div className="category-list">
            {categories.map((item) => (
              <button
                key={item}
                className={
                  category === item
                    ? "category-btn selected"
                    : "category-btn"
                }
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        {/* Filters */}
        <section className="services-toolbar">
          <div>
            <h2>Available Services</h2>
            <p>{filteredServices.length} services found</p>
          </div>

          <div className="price-filter">
            <SlidersHorizontal size={18} />
            <label htmlFor="max-price">Max price: ${maxPrice}</label>
            <input
              id="max-price"
              type="range"
              min="10"
              max="1000"
              step="10"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
            />
          </div>
        </section>

        {/* Service Cards */}
        <section className="services-grid">
          {filteredServices.length > 0 ? (
            filteredServices.map((service) => (
              <article className="service-card" key={service.id}>

                <div className="service-image">
                  <img src={service.image} alt={service.name} />

                  <button
                    className={
                      favorites.includes(service.id)
                        ? "favorite-btn favorited"
                        : "favorite-btn"
                    }
                    onClick={() => toggleFavorite(service.id)}
                    aria-label="Add to favorites"
                  >
                    <Heart
                      size={19}
                      fill={
                        favorites.includes(service.id)
                          ? "currentColor"
                          : "none"
                      }
                    />
                  </button>
                </div>

                <div className="service-card-body">

                  <span className="service-category">
                    {service.category}
                  </span>

                  <h3>{service.name}</h3>

                  <p className="service-provider">
                    {service.provider}
                  </p>

                  <div className="service-rating">
                    <Star size={16} fill="#F5B544" color="#F5B544" />
                    <strong>{service.rating}</strong>
                    <span>({service.reviews} reviews)</span>
                  </div>

                  <div className="service-details">
                    <span>
                      <Clock size={15} />
                      {service.duration}
                    </span>

                    <span>
                      <MapPin size={15} />
                      {service.location}
                    </span>
                  </div>

                  <div className="service-card-footer">
                    <div>
                      <small>Starting from</small>
                      <strong>${service.price}</strong>
                    </div>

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
            ))
          ) : (
            <div className="no-services">
              <Search size={35} />
              <h3>No services found</h3>
              <p>Try another search or category.</p>
              <button
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                  setMaxPrice(1000);
                }}
              >
                Clear Filters
              </button>
            </div>
          )}
        </section>

      </main>

      <footer className="services-footer">
        © 2026 EasyBooking. All rights reserved.
      </footer>

    </div>
  );
}

export default Services;
