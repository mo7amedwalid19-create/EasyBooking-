
import { useState } from "react";
import "./ProviderOnboarding.css";
import { createProviderProfile } from "../../services/providerService";

const steps = [
  "Business Profile",
  "Services & Pricing",
  "Location",
  "Review & Submit",
];

function ProviderOnboarding() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    businessName: "",
    specialty: "",
    bio: "",
    phone: "",
    services: [
      { name: "", description: "", price: "", duration: "" },
    ],
    city: "",
    address: "",
    latitude: "",
    longitude: "",
  });

  const updateField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const updateService = (index, field, value) => {
    const updatedServices = [...formData.services];

    updatedServices[index][field] = value;

    updateField("services", updatedServices);
  };

  const addService = () => {
    updateField("services", [
      ...formData.services,
      { name: "", description: "", price: "", duration: "" },
    ]);
  };

  const removeService = (index) => {
    if (formData.services.length === 1) return;

    updateField(
      "services",
      formData.services.filter((_, i) => i !== index)
    );
  };

  const validateStep = () => {
    if (currentStep === 0) {
      return (
        formData.businessName.trim() &&
        formData.specialty.trim() &&
        formData.phone.trim()
      );
    }

    if (currentStep === 1) {
      return formData.services.every(
        (service) =>
          service.name.trim() &&
          service.price !== "" &&
          Number(service.price) > 0 &&
          service.duration !== "" &&
          Number(service.duration) > 0
      );
    }

    if (currentStep === 2) {
      return formData.city.trim() && formData.address.trim();
    }

    return true;
  };

  const handleNext = () => {
    if (!validateStep()) {
      alert("Please complete all required fields correctly.");
      return;
    }

    setCurrentStep((prev) => prev + 1);
  };

  
const handleSubmit = async (e) => {
  e.preventDefault();

  if (isSubmitting) return;

  setIsSubmitting(true);

  try {
    const profileData = {
      businessName: formData.businessName,
      specialty: formData.specialty,
      bio: formData.bio,
      address: `${formData.city}, ${formData.address}`,
    };

    const result = await createProviderProfile(profileData);

    alert(result.message || "Provider profile submitted successfully!");

  } catch (error) {
    console.error("Provider Profile Error:", error);
    alert(error.message || "Failed to submit provider profile.");

  } finally {
    setIsSubmitting(false);
  }
};


  return (
    <div className="onboarding-container">
      <div className="onboarding-card">

        <div className="onboarding-header">
          <span className="onboarding-label">PROVIDER REGISTRATION</span>
          <h1>Set Up Your Business</h1>
          <p>Complete your profile to start receiving bookings.</p>
        </div>

        <div className="steps-progress">
          {steps.map((step, index) => (
            <div
              key={step}
              className={`step-item ${
                index <= currentStep ? "active" : ""
              }`}
            >
              <div className="step-number">
                {index + 1}
              </div>
              <span>{step}</span>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit}>

          {currentStep === 0 && (
            <div className="step-content">
              <h2>Business Profile</h2>
              <p>Tell us about your business.</p>

              <label>Business Name *</label>
              <input
                type="text"
                placeholder="Enter business name"
                value={formData.businessName}
                onChange={(e) =>
                  updateField("businessName", e.target.value)
                }
              />

              <label>Specialty *</label>
              <input
                type="text"
                placeholder="e.g. Beauty Salon, Clinic, Education"
                value={formData.specialty}
                onChange={(e) =>
                  updateField("specialty", e.target.value)
                }
              />

              <label>Phone Number *</label>
              <input
                type="tel"
                placeholder="Enter phone number"
                value={formData.phone}
                onChange={(e) =>
                  updateField("phone", e.target.value)
                }
              />

              <label>Business Description</label>
              <textarea
                placeholder="Describe your business..."
                value={formData.bio}
                onChange={(e) =>
                  updateField("bio", e.target.value)
                }
              />
            </div>
          )}

          {currentStep === 1 && (
            <div className="step-content">
              <h2>Services & Pricing</h2>
              <p>Add the services you offer and their prices.</p>

              {formData.services.map((service, index) => (
                <div className="service-card" key={index}>
                  <div className="service-heading">
                    <h3>Service {index + 1}</h3>

                    {formData.services.length > 1 && (
                      <button
                        type="button"
                        className="remove-service"
                        onClick={() => removeService(index)}
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <label>Service Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Haircut"
                    value={service.name}
                    onChange={(e) =>
                      updateService(index, "name", e.target.value)
                    }
                  />

                  <label>Description</label>
                  <textarea
                    placeholder="Describe the service..."
                    value={service.description}
                    onChange={(e) =>
                      updateService(index, "description", e.target.value)
                    }
                  />

                  <div className="service-row">
                    <div>
                      <label>Price *</label>
                      <input
                        type="number"
                        min="0"
                        placeholder="Price"
                        value={service.price}
                        onChange={(e) =>
                          updateService(index, "price", e.target.value)
                        }
                      />
                    </div>

                    <div>
                      <label>Duration (minutes) *</label>
                      <input
                        type="number"
                        min="1"
                        placeholder="Duration"
                        value={service.duration}
                        onChange={(e) =>
                          updateService(index, "duration", e.target.value)
                        }
                      />
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                className="add-service"
                onClick={addService}
              >
                + Add Another Service
              </button>
            </div>
          )}

          {currentStep === 2 && (
            <div className="step-content">
              <h2>Business Location</h2>
              <p>Where can customers find your business?</p>

              <label>City *</label>
              <input
                type="text"
                placeholder="Enter city"
                value={formData.city}
                onChange={(e) =>
                  updateField("city", e.target.value)
                }
              />

              <label>Full Address *</label>
              <textarea
                placeholder="Enter street, area and building details"
                value={formData.address}
                onChange={(e) =>
                  updateField("address", e.target.value)
                }
              />

              <div className="service-row">
                <div>
                  <label>Latitude (optional)</label>
                  <input
                    type="number"
                    step="any"
                    placeholder="Latitude"
                    value={formData.latitude}
                    onChange={(e) =>
                      updateField("latitude", e.target.value)
                    }
                  />
                </div>

                <div>
                  <label>Longitude (optional)</label>
                  <input
                    type="number"
                    step="any"
                    placeholder="Longitude"
                    value={formData.longitude}
                    onChange={(e) =>
                      updateField("longitude", e.target.value)
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="step-content">
              <h2>Review Your Information</h2>
              <p>Please review your details before submitting.</p>

              <div className="review-section">
                <h3>Business Profile</h3>
                <p><strong>Name:</strong> {formData.businessName}</p>
                <p><strong>Specialty:</strong> {formData.specialty}</p>
                <p><strong>Phone:</strong> {formData.phone}</p>
                <p><strong>Description:</strong> {formData.bio || "Not provided"}</p>
              </div>

              <div className="review-section">
                <h3>Services</h3>
                {formData.services.map((service, index) => (
                  <div key={index}>
                    <p><strong>{service.name}</strong></p>
                    <p>Price: {service.price}</p>
                    <p>Duration: {service.duration} minutes</p>
                  </div>
                ))}
              </div>

              <div className="review-section">
                <h3>Location</h3>
                <p><strong>City:</strong> {formData.city}</p>
                <p><strong>Address:</strong> {formData.address}</p>
              </div>
            </div>
          )}

          <div className="onboarding-actions">
            {currentStep > 0 && (
              <button
                type="button"
                className="back-button"
                onClick={() => setCurrentStep((prev) => prev - 1)}
              >
                Back
              </button>
            )}

            {currentStep < steps.length - 1 ? (
              <button
                type="button"
                className="next-button"
                onClick={handleNext}
              >
                Next
              </button>
            ) : (
              <button
  type="submit"
  className="next-button"
  disabled={isSubmitting}
>
  {isSubmitting ? "Submitting..." : "Submit Profile"}
</button>
            )}
          </div>

        </form>
      </div>
    </div>
  );
}

export default ProviderOnboarding;
