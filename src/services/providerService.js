
const BASE_URL = "http://localhost:5103";

// Create Provider Profile
export const createProviderProfile = async (profileData) => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You must login as a Provider first.");
  }

  const response = await fetch(`${BASE_URL}/api/providers/profile`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(profileData),
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result.message || `Failed to create provider profile (${response.status})`
    );
  }

  return result;
};
