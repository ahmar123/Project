"use client";

import { useState } from "react";

const LoginPage = ({ onLoginComplete, onBack, switchToSignup }) => {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetStep, setResetStep] = useState(0); // 0=email, 1=code, 2=new password
  const [resetEmail, setResetEmail] = useState("");
  const [resetNewPassword, setResetNewPassword] = useState("");
  const [resetConfirmPassword, setResetConfirmPassword] = useState("");
  const [resetError, setResetError] = useState("");
  const [resetMessage, setResetMessage] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [resetCode, setResetCode] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
  
    // Validate inputs
    if (!formData.username.trim()) newErrors.username = "Username is required";
    if (!formData.password) newErrors.password = "Password is required";
  
    setErrors(newErrors);
  
    if (Object.keys(newErrors).length === 0) {
      setLoading(true);
      try {
        const res = await fetch("http://localhost:5000/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: formData.username, // assuming username is the email
            password: formData.password,
          }),
        });
  
        const data = await res.json();
        setLoading(false);
  
        // Agar request success nahi hui to sirf error dikhaye
        if (!res.ok || !data.token) {
          const message =
            data?.error || data?.message || `Login failed (status ${res.status})`;
          alert(`❌ ${message}`);
          return; // Yahan stop karna zaroori hai
        }
  
        // Success case
        localStorage.setItem("token", data.token);
        if (onLoginComplete) {
          onLoginComplete({
            email: formData.username,
            token: data.token,
            ...(data.user || {})
          });
        }
        alert("✅ Login successful!");
  
      } catch (err) {
        setLoading(false);
        console.error("❌ Login error:", err);
        alert(`❌ ${err?.message || "Something went wrong. Try again."}`);
      }
    }
  };
  

  const handleForgotPassword = () => {
    setShowForgotPassword(true);
  };

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!formData.username.trim()) {
      setErrors({ username: "Email is required for password reset" });
      return;
    }
    setResetLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: formData.username }),
      });
      const data = await res.json();
      setResetLoading(false);
      if (res.ok) {
        setResetEmail(formData.username);
        setResetStep(1);
        setResetError("");
        setResetMessage("Code sent to your email. Please enter it below.");
      } else {
        setResetError(data.error || "Failed to send reset email");
      }
    } catch (err) {
      setResetLoading(false);
      setResetError("Something went wrong. Try again.");
    }
  };

  const handleVerifyResetCode = async (e) => {
    e.preventDefault();
    const code = resetCode.join("");
    if (code.length !== 6) {
      setResetError("Please enter the complete 6-digit code.");
      return;
    }
    setVerifyLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/verify-reset-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail, code: code }),
      });
      const data = await res.json();
      setVerifyLoading(false);
      if (res.ok && data.success) {
        setResetStep(2);
        setResetError("");
        setResetMessage("Code verified! Enter your new password.");
      } else {
        setResetError(data.message || "Invalid or expired code");
      }
    } catch (err) {
      setVerifyLoading(false);
      setResetError("Something went wrong. Try again.");
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetNewPassword.trim()) {
      setResetError("Please enter a new password.");
      return;
    }
    if (!resetConfirmPassword.trim()) {
      setResetError("Please confirm your new password.");
      return;
    }
    if (resetNewPassword !== resetConfirmPassword) {
      setResetError("Passwords do not match.");
      return;
    }
    setUpdateLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email: resetEmail, 
          code: resetCode.join(""), 
          newPassword: resetNewPassword 
        }),
      });
      const data = await res.json();
      setUpdateLoading(false);
      if (res.ok && data.success) {
        setResetStep(0);
        setShowForgotPassword(false);
        setResetError("");
        setResetMessage("");
        setResetNewPassword("");
        setResetConfirmPassword("");
        setResetCode(["", "", "", "", "", ""]);
        alert("✅ Password updated! Please login with your new password.");
      } else {
        setResetError(data.message || "Failed to update password");
      }
    } catch (err) {
      setUpdateLoading(false);
      setResetError("Something went wrong. Try again.");
    }
  };

  const handleCodeChange = (index, value) => {
    if (value.length > 1) return; // Only allow single digit
    const newCode = [...resetCode];
    newCode[index] = value;
    setResetCode(newCode);
    setResetError("");
    
    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`code-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  if (showForgotPassword) {
    return (
      <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #1e3a8a 100%)", display: "flex" }}>
        <div style={{ width: "50%", padding: "2rem", display: "flex", flexDirection: "column", justifyContent: "center", position: "relative" }}>
          <button onClick={() => { setShowForgotPassword(false); setResetStep(0); setResetError(""); setResetMessage(""); }} style={{ position: "absolute", top: "1.5rem", left: "1.5rem", color: "#9ca3af", background: "none", border: "none", cursor: "pointer" }}>
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <div style={{ maxWidth: "20rem", margin: "0 auto", width: "100%" }}>
            <h1 style={{ color: "white", fontSize: "2.25rem", fontWeight: "300", marginBottom: "2rem" }}>Forgot Password</h1>
            <p style={{ color: "#9ca3af", marginBottom: "2rem" }}>Enter your email address and we'll send you a code to reset your password.</p>
            {resetMessage && <span style={{ color: "#4ade80", fontSize: "0.85rem" }}>{resetMessage}</span>}
            {resetStep === 0 && (
              <form onSubmit={handleForgotPasswordSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div>
                  <input type="email" name="username" placeholder="Enter your email" value={formData.username} onChange={handleInputChange} style={inputStyle} />
                  {errors.username && <ErrorText message={errors.username} />}
                </div>
                <button 
                  type="submit" 
                  disabled={resetLoading}
                  style={{ 
                    width: "100%", 
                    background: resetLoading ? "#1e293b" : "#2563eb", 
                    color: "white", 
                    fontWeight: "500", 
                    padding: "0.75rem 1rem", 
                    borderRadius: "0.25rem", 
                    fontSize: "0.875rem", 
                    border: "none", 
                    cursor: resetLoading ? "not-allowed" : "pointer", 
                    marginTop: "1rem",
                    opacity: resetLoading ? 0.7 : 1
                  }} 
                  onMouseOver={e => { if (!resetLoading) e.target.style.background = "#1d4ed8" }} 
                  onMouseOut={e => { if (!resetLoading) e.target.style.background = "#2563eb" }}
                >
                  {resetLoading ? (
                    <span style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span className="spinner" style={{
                        width: "1.2em",
                        height: "1.2em",
                        border: "3px solid #fff",
                        borderTop: "3px solid #2563eb",
                        borderRadius: "50%",
                        animation: "spin 1s linear infinite",
                        marginRight: "0.5em"
                      }}></span>
                      Sending Code...
                    </span>
                  ) : (
                    "SEND CODE"
                  )}
                </button>
              </form>
            )}
            {resetStep === 1 && (
              <form onSubmit={handleVerifyResetCode} style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1.5rem" }}>
                <div style={{ display: "flex", gap: "0.5rem", justifyContent: "center" }}>
                  {resetCode.map((digit, index) => (
                    <input
                      key={index}
                      id={`code-${index}`}
                      type="text"
                      maxLength="1"
                      value={digit}
                      onChange={(e) => handleCodeChange(index, e.target.value)}
                      disabled={verifyLoading}
                      style={{
                        width: "3rem",
                        height: "3rem",
                        textAlign: "center",
                        fontSize: "1.5rem",
                        border: "1px solid #4b5563",
                        borderRadius: "0.25rem",
                        background: verifyLoading ? "#1e293b" : "transparent",
                        color: "white",
                        outline: "none",
                        opacity: verifyLoading ? 0.7 : 1,
                        cursor: verifyLoading ? "not-allowed" : "text"
                      }}
                    />
                  ))}
                </div>
                <button 
                  type="submit" 
                  disabled={verifyLoading}
                  style={{ 
                    width: "100%", 
                    background: verifyLoading ? "#1e293b" : "#2563eb", 
                    color: "white", 
                    fontWeight: "500", 
                    padding: "0.75rem 1rem", 
                    borderRadius: "0.25rem", 
                    fontSize: "0.875rem", 
                    border: "none", 
                    cursor: verifyLoading ? "not-allowed" : "pointer" 
                  }} 
                  onMouseOver={e => { if (!verifyLoading) e.target.style.background = "#1d4ed8" }} 
                  onMouseOut={e => { if (!verifyLoading) e.target.style.background = "#2563eb" }}
                >
                  {verifyLoading ? (
                    <span style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span className="spinner" style={{
                        width: "1.2em",
                        height: "1.2em",
                        border: "3px solid #fff",
                        borderTop: "3px solid #2563eb",
                        borderRadius: "50%",
                        animation: "spin 1s linear infinite",
                        marginRight: "0.5em"
                      }}></span>
                      Verifying...
                    </span>
                  ) : (
                    "VERIFY CODE"
                  )}
                </button>
              </form>
            )}
            {resetStep === 2 && (
              <form onSubmit={handleResetPassword} style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1.5rem" }}>
                <input type="password" placeholder="Enter new password" value={resetNewPassword} onChange={e => { setResetNewPassword(e.target.value); setResetError(""); }} style={inputStyle} />
                <input type="password" placeholder="Confirm new password" value={resetConfirmPassword} onChange={e => { setResetConfirmPassword(e.target.value); setResetError(""); }} style={inputStyle} />
                <button 
                  type="submit" 
                  disabled={updateLoading}
                  style={{ 
                    width: "100%", 
                    background: updateLoading ? "#1e293b" : "#2563eb", 
                    color: "white", 
                    fontWeight: "500", 
                    padding: "0.75rem 1rem", 
                    borderRadius: "0.25rem", 
                    fontSize: "0.875rem", 
                    border: "none", 
                    cursor: updateLoading ? "not-allowed" : "pointer" 
                  }} 
                  onMouseOver={e => { if (!updateLoading) e.target.style.background = "#1d4ed8" }} 
                  onMouseOut={e => { if (!updateLoading) e.target.style.background = "#2563eb" }}
                >
                  {updateLoading ? (
                    <span style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span className="spinner" style={{
                        width: "1.2em",
                        height: "1.2em",
                        border: "3px solid #fff",
                        borderTop: "3px solid #2563eb",
                        borderRadius: "50%",
                        animation: "spin 1s linear infinite",
                        marginRight: "0.5em"
                      }}></span>
                      Updating Password...
                    </span>
                  ) : (
                    "UPDATE PASSWORD"
                  )}
                </button>
              </form>
            )}
            {resetError && <ErrorText message={resetError} />}
          </div>
        </div>
        <div style={{ width: "50%", padding: "2rem", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: "100%", height: "24rem", maxWidth: "32rem", borderRadius: "1rem", overflow: "hidden", boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)" }}>
            <img src="/Analytics.png" alt="Forgot password illustration" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #1e3a8a 100%)",
        display: "flex",
      }}
    >
      {/* Left Side - Login Form */}
      <div
        style={{
          width: "50%",
          padding: "2rem",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          position: "relative",
        }}
      >
        {/* Back Arrow */}
        <button
          onClick={onBack}
          style={{
            position: "absolute",
            top: "1.5rem",
            left: "1.5rem",
            color: "#9ca3af",
            background: "none",
            border: "none",
            cursor: "pointer",
          }}
        >
          <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>

        <div style={{ maxWidth: "20rem", margin: "0 auto", width: "100%" }}>
          <h1
            style={{
              color: "white",
              fontSize: "2.25rem",
              fontWeight: "300",
              marginBottom: "2rem",
            }}
          >
            Welcome Back
          </h1>

          {/* Login/Signup Toggle Buttons */}
          <div style={{ display: "flex", gap: "2rem", marginBottom: "2rem" }}>
            <button
              style={{
                fontSize: "0.875rem",
                fontWeight: "500",
                color: "white",
                borderBottom: "2px solid white",
                background: "none",
                border: "none",
                cursor: "pointer",
              }}
            >
              LOGIN
            </button>

            <button
              onClick={switchToSignup}
              style={{
                fontSize: "0.875rem",
                fontWeight: "500",
                color: "#9ca3af",
                background: "none",
                border: "none",
                cursor: "pointer",
              }}
            >
              SIGNUP
            </button>
          </div>

          {/* Login Form */}
          <form
            onSubmit={handleSubmit}
            style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            <div>
              <input
                type="text"
                name="username"
                id="username"
                placeholder="Username or Email"
                value={formData.username}
                onChange={handleInputChange}
                style={inputStyle}
              />
              {errors.username && <ErrorText message={errors.username} />}
            </div>
            <div>
              <input
                type="password"
                name="password"
                id="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleInputChange}
                style={inputStyle}
              />
              {errors.password && <ErrorText message={errors.password} />}
            </div>
            <button
              type="submit"
              style={{
                width: "100%",
                background: loading ? "#1e293b" : "#2563eb",
                color: "white",
                fontWeight: "500",
                padding: "0.75rem 1rem",
                borderRadius: "0.25rem",
                fontSize: "0.875rem",
                border: "none",
                cursor: loading ? "not-allowed" : "pointer",
                marginTop: "1rem",
                position: "relative",
                opacity: loading ? 0.7 : 1,
              }}
              disabled={loading}
              onMouseOver={(e) => { if (!loading) e.target.style.background = "#1d4ed8"; }}
              onMouseOut={(e) => { if (!loading) e.target.style.background = "#2563eb"; }}
            >
              {loading ? (
                <span style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span className="spinner" style={{
                    width: "1.2em",
                    height: "1.2em",
                    border: "3px solid #fff",
                    borderTop: "3px solid #2563eb",
                    borderRadius: "50%",
                    animation: "spin 1s linear infinite",
                    marginRight: "0.5em"
                  }}></span>
                  Logging in...
                </span>
              ) : (
                "LOGIN"
              )}
            </button>
          </form>

          {/* Forgot Password Button */}
          <button
            onClick={handleForgotPassword}
            style={{
              width: "100%",
              background: "transparent",
              color: "#9ca3af",
              fontWeight: "400",
              padding: "0.5rem 1rem",
              borderRadius: "0.25rem",
              fontSize: "0.875rem",
              border: "none",
              cursor: "pointer",
              marginTop: "1rem",
              textDecoration: "underline",
            }}
            onMouseOver={(e) => (e.target.style.color = "#d1d5db")}
            onMouseOut={(e) => (e.target.style.color = "#9ca3af")}
          >
            Forgot Password?
          </button>
        </div>
      </div>

      {/* Right Side - Image */}
      <div
        style={{
          width: "50%",
          padding: "2rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "24rem",
            maxWidth: "32rem",
            borderRadius: "1rem",
            overflow: "hidden",
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          }}
        >
          <img
            src="/Analytics.png"
            alt="Login illustration"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </div>
      </div>
    </div>
  );
};

const inputStyle = {
  width: "100%",
  background: "transparent",
  border: "1px solid #4b5563",
  borderRadius: "0.25rem",
  padding: "0.75rem",
  color: "white",
  fontSize: "0.875rem",
  outline: "none",
};

const ErrorText = ({ message }) => (
  <span style={{ color: "#f87171", fontSize: "0.75rem" }}>{message}</span>
);

export default LoginPage;
