
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Star,
  MapPin,
  Clock,
  CalendarDays,
  CheckCircle,
} from "lucide-react";

import "./ServiceDetails.css";

// Temporary data (will be replaced with API data later)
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
    image:
      "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=900",
    description:
      "Enjoy a professional hair styling experience with our experienced beauty specialists. We provide personalized styles to match your look.",
    features: [
      "Professional hair stylist",
      "Premium hair products",
      "Personalized styling",
      "Comfortable environment",
    ],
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
    image:
      "https://images.unsplash.com/photo-1606811971618-4486d14f3f99?w=900",
    description:
      "Get professional dental consultation and advice from experienced dental specialists.",
    features: [
      "Professional consultation",
      "Dental examination",
      "Personalized advice",
      "Modern clinic environment",
    ],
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
    image:
      "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=900",
    description:
      "Reach your fitness goals with a personalized training session designed around your needs.",
    features: [
      "Personalized workout plan",
      "Professional trainer",
      "Fitness assessment",
      "Progress guidance",
    ],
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
    image:
      "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=900",
    description:
      "Improve your English skills through engaging lessons tailored to your current level.",
    features: [
      "Experienced instructor",
      "Personalized lessons",
      "Speaking practice",
      "Learning materials",
    ],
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
    image:
      "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=900",
    description:
      "Refresh your skin with a relaxing facial treatment provided by skincare specialists.",
    features: [
      "Professional skincare",
      "Quality skincare products",
      "Skin assessment",
      "Relaxing experience",
    ],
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
    image:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=900",
    description:
      "Book a general medical checkup with healthcare professionals.",
    features: [
      "Professional examination",
      "Health consultation",
      "Medical guidance",
      "Comfortable clinic",
    ],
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

  const foundService = allServices.find(
    (item) => String(item.id) === String(id)
  );

  if (!foundService) return null;

  return {
    ...foundService,
    rating: foundService.rating || 0,
    reviews: foundService.reviews || 0,
    duration:
      typeof foundService.duration === "number"
        ? `${foundService.duration} min`
        : foundService.duration || "Not specified",
    location: foundService.location || "Khartoum",
    image:
      foundService.image ||
      "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=900",
    description:
      foundService.description || "No description available.",
    features:
      foundService.features || [
        "Professional service",
        "Experienced service provider",
        "Quality customer experience",
      ],
  };
};

function ServiceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const service = getServiceById(id);

  if (!service) {
    return (
      <div className="service-not-found">
        <h2>Service Not Found</h2>
        <button onClick={() => navigate("/services")}>
          Back to Services
        </button>
      </div>
    );
  }

  return (
    <div className="service-details-page">

      <main className="details-container">
        <button
  className="details-back-btn"
  onClick={() => navigate("/services")}
>
  <ArrowLeft size={18} />
  Back to Services
</button>
        <div className="details-image">
          <img src={service.image} alt={service.name} />
          <span>{service.category}</span>
        </div>

        <div className="details-content">
          <section className="details-main">
            <div className="details-title">
              <p className="details-category">{service.category}</p>
              <h1>{service.name}</h1>
              <p className="details-provider">
                Provided by {service.provider}
              </p>
            </div>

            <div className="details-rating">
              <Star size={18} fill="#F5B544" color="#F5B544" />
              <strong>{service.rating}</strong>
              <span>({service.reviews} reviews)</span>
            </div>

            <div className="details-info">
              <div>
                <Clock size={20} />
                <span>{service.duration}</span>
              </div>

              <div>
                <MapPin size={20} />
                <span>{service.location}</span>
              </div>
            </div>

            <section className="details-description">
              <h2>About This Service</h2>
              <p>{service.description}</p>
            </section>

            <section className="details-features">
              <h2>What's Included</h2>

              {service.features.map((feature, index) => (
                <div key={index}>
                  <CheckCircle size={18} />
                  <span>{feature}</span>
                </div>
              ))}
            </section>
          </section>

          <aside className="booking-summary">
            <p>Starting from</p>
            <h2>${service.price}</h2>

            <div>
              <Clock size={17} />
              <span>{service.duration}</span>
            </div>

            <button onClick={() => navigate(`/booking/${service.id}`)}>
              <CalendarDays size={18} />
              Book This Service
            </button>

            <small>
              Choose your preferred date and time in the next step.
            </small>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default ServiceDetails;
