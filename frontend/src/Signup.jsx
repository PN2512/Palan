import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import myLogo from "./assets/logo.png";
import "./Palan.css";
import API from './api';
import "./Login.css"; // Uses the same shared CSS styles

const Signup = () => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const googleInitialized = useRef(false);

  useEffect(() => {
    const initGoogle = () => {
      if (!window.google?.accounts?.id || googleInitialized.current) return false;
      googleInitialized.current = true;

      window.google.accounts.id.initialize({
        client_id:
          "277186421866-i1u9eivhk8tv7pfe5j4m55j8vu5q9mve.apps.googleusercontent.com",
        callback: handleGoogleResponse,
      });

      const btnContainer = document.getElementById("google-signup-btn");
      if (btnContainer) {
        btnContainer.innerHTML = "";
        window.google.accounts.id.renderButton(btnContainer, {
          theme: "outline",
          size: "large",
          width: 260,
          text: "continue_with",
        });
      }
      return true;
    };

    if (!initGoogle()) {
      const interval = setInterval(() => {
        if (initGoogle()) clearInterval(interval);
      }, 250);
      return () => clearInterval(interval);
    }
  }, []);

  const handleGoogleResponse = async (response) => {
    try {
      // Use API instead of hardcoded fetch
      const res = await API.post("/api/auth/google", { credential: response.credential });
      const data = res.data; // Note: axios puts response body in .data

      localStorage.setItem("authToken", data.token);
      localStorage.setItem(
        "userName",
        data.name || data.user?.name || "User",
      );
      setError("");
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong with Google authentication.");
    }
  };

 const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      // Use API client which points to your backend via VITE_API_URL
      const response = await API.post("/api/auth/signup", { name: fullName, email, password });
      const data = response.data; // Axios data payload

      localStorage.setItem("authToken", data.token);
      localStorage.setItem(
        "userName",
        data.name || data.user?.name || fullName || "User",
      );
      setError("");
      navigate("/dashboard");
    } catch (error) {
      setError(error.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="palan-card">
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginBottom: "16px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "12px",
              marginBottom: "4px",
            }}
          >
            <img
              src={myLogo}
              alt="Palan Logo"
              style={{
                width: "46px",
                height: "46px",
                objectFit: "cover",
                borderRadius: "50%",
                filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.3))",
              }}
            />
            <h2
              style={{
                color: "#ffffff",
                fontSize: "28px",
                fontWeight: "700",
                margin: 0,
                letterSpacing: "0.5px",
              }}
            >
              Create Account
            </h2>
          </div>
          <p
            style={{
              color: "rgba(255,255,255,0.6)",
              fontSize: "13px",
              margin: 0,
            }}
          >
            Join Palan Today 🐾
          </p>
        </div>

        {error && (
          <p
            style={{ color: "#ffb3b3", textAlign: "center", fontSize: "14px" }}
          >
            {error}
          </p>
        )}

        {/* 1. Signup Form First */}
        <form onSubmit={handleSignup} className="palan-input-group">
          <input
            type="text"
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="palan-input"
          />
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="palan-input"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="palan-input"
          />
          <button type="submit" className="palan-btn-login" disabled={isSubmitting}>
            {isSubmitting ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        {/* 2. The OR Divider */}
        <div className="palan-divider">OR</div>

        {/* 3. Google Sign Up Button at the Bottom */}
        <div
          id="google-signup-btn"
          style={{
            display: "flex",
            justifyContent: "center",
            marginTop: "15px",
            width: "100%",
          }}
        ></div>

        <p
          style={{
            textAlign: "center",
            fontSize: "13px",
            color: "rgba(255,255,255,0.6)",
            marginTop: "24px",
          }}
        >
          Already have an account?{" "}
          <a
            href="/login"
            style={{
              color: "white",
              textDecoration: "underline",
              fontWeight: "500",
            }}
          >
            Log in
          </a>
        </p>
      </div>
    </div>
  );
};

export default Signup;