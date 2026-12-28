
const BASE_URL = "http://localhost:5103";

// Register
export const register = async (userData) => {
  const response = await fetch(`${BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  const result = await response.json().catch(() => ({}));

  console.log("Register Status:", response.status);
  console.log("Register Response:", result);

  if (!response.ok) {
    throw new Error(
      result.message ||
      JSON.stringify(result) ||
      `Registration failed (${response.status})`
    );
  }

  return result;
};

// Login
export const login = async (credentials) => {
  const response = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  console.log("Response Status:", response.status);
console.log("Response OK:", response.ok);
  const result = await response.json();

  console.log("Backend Login Result:", result);
  if (!response.ok) {
    throw new Error(result.message || "Login failed");
  }

  // Save authentication data
  localStorage.setItem("token", result.data.token);
  localStorage.setItem("role", result.data.role);
  localStorage.setItem("fullName", result.data.fullName);

  return result;
};

// Logout
export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("fullName");
};
