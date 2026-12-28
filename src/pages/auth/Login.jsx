
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";

import AuthLayout from "../../components/auth/AuthLayout";
import { login } from "../../services/authService";
import "./Auth.css";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!email.trim() || !password) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      setLoading(true);

      const result = await login({
        email: email.trim(),
        password,
      });
      console.log("Full Login Result:", result);
console.log("Role from Backend:", result.data?.role);
console.log("Saved Role:", localStorage.getItem("role"));


  console.log("Login response:", result);

      // Get user role from backend response
      const role = result.data?.role?.toLowerCase();

      // Redirect according to user role
      switch (role) {
        case "customer":
          navigate("/customer/dashboard", {
            replace: true,
          });
          break;

        case "provider":
          navigate("/provider/dashboard", {
            replace: true,
          });
          break;

        case "admin":
        case "superadmin":
          navigate("/admin/dashboard", {
            replace: true,
          });
          break;

        default:
          // Clear invalid authentication data
          localStorage.removeItem("token");
          localStorage.removeItem("role");
          localStorage.removeItem("fullName");

          setError("Your account role is not recognized.");
      }

    } catch (err) {
      setError(
        err.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome Back!"
      subtitle="Enter your details to access your account."
    >
      <form onSubmit={handleSubmit} className="auth-form">

        <div className="form-group">
          <label>Email Address</label>
          <input
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <div className="password-label">
            <label>Password</label>
            <Link to="/forgot-password">
              Forgot Password?
            </Link>
          </div>

          <div className="password-input">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
            >
              {showPassword ? (
                <EyeOff size={19} />
              ) : (
                <Eye size={19} />
              )}
            </button>
          </div>
        </div>

        {error && (
          <p className="auth-error">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="auth-submit"
          disabled={loading}
        >
          {loading ? "Signing In..." : "Sign In"}
        </button>

        <p className="auth-switch">
          Don't have an account?
          <Link to="/register"> Create Account</Link>
        </p>

      </form>
    </AuthLayout>
  );
}

export default Login;
