"use client"

import { useState } from "react"

const SignupPage = (props) => {
  const [formData, setFormData] = useState({
    fullname: "",
    email: "",
    password: "",
    confirmPassword: "",
    username: "",
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [showUsernameMessage, setShowUsernameMessage] = useState(false)

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleUsernameChange = (e) => {
    const { value } = e.target
    // Remove spaces from username
    const usernameWithoutSpaces = value.replace(/\s/g, '')
    setFormData((prev) => ({
      ...prev,
      username: usernameWithoutSpaces,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const newErrors = {}

    // Validate fields
    if (!formData.fullname.trim()) {
      newErrors.fullname = "Full name is required"
    } else if (!/^[a-zA-Z\s]+$/.test(formData.fullname)) {
      newErrors.fullname = "Name can only contain letters and spaces"
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Enter a valid email address"
    }

    if (!formData.password) {
      newErrors.password = "Password is required"
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters"
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password"
    } else if (formData.confirmPassword !== formData.password) {
      newErrors.confirmPassword = "Passwords do not match"
    }

    if (!formData.username.trim()) {
      newErrors.username = "Username is required"
    } else if (formData.username.includes(' ')) {
      newErrors.username = "Username cannot contain spaces"
    }

    setErrors(newErrors)

    if (Object.keys(newErrors).length === 0) {
      setLoading(true)
      try {
        const res = await fetch("http://localhost:5000/api/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formData.fullname,
            email: formData.email,
            password: formData.password,
            username: formData.username,
          }),
        })

        const data = await res.json()
        console.log("📩 Signup response:", data)
        setLoading(false)

        if (res.ok) {
          localStorage.setItem('pendingVerificationEmail', formData.email);
          // Call onSignupComplete with user data from the response
          if (props.onSignupComplete) {
            props.onSignupComplete({
              fullname: formData.fullname,
              email: formData.email,
              username: formData.username,
              // Include any additional user data from the response
              ...(data.user || {})
            });
          }
          alert("✅ Verification code sent! Please check your email to complete registration.")
        } else {
          if (data.error === 'Username already registered') {
            setErrors({ ...newErrors, username: 'Username already registered' })
          } else if (data.error === 'Email already registered') {
            setErrors({ ...newErrors, email: 'Email already registered' })
          } else {
            alert("❌ " + (data.error || "Signup failed"))
          }
        }
      } catch (err) {
        console.error("❌ Network error during signup:", err)
        alert("❌ Network error during signup")
        setLoading(false)
      }
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #1e3a8a 100%)",
        display: "flex",
      }}
    >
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
        <button
          onClick={props.onBack}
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
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <div style={{ maxWidth: "20rem", margin: "0 auto", width: "100%" }}>
          <div style={{ marginBottom: "2rem" }}>
            <h1 style={{ color: "white", fontSize: "2.25rem", fontWeight: "300", marginBottom: "2rem" }}>
              Welcome
            </h1>

            <div style={{ display: "flex", gap: "2rem", marginBottom: "2rem" }}>
              <button
                onClick={props.switchToLogin}
                style={{
                  fontSize: "0.875rem",
                  fontWeight: "500",
                  color: "#9ca3af",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                LOGIN
              </button>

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
                SIGNUP
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div>
              <input
                type="text"
                name="fullname"
                placeholder="Full Name"
                value={formData.fullname}
                onChange={handleInputChange}
                style={inputStyle}
              />
              {errors.fullname && <ErrorText message={errors.fullname} />}
            </div>

            <div>
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleInputChange}
                style={inputStyle}
              />
              {errors.email && <ErrorText message={errors.email} />}
            </div>

            <div>
              <input
                type="password"
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleInputChange}
                style={inputStyle}
              />
              {errors.password && <ErrorText message={errors.password} />}
            </div>

            <div>
              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                style={inputStyle}
              />
              {errors.confirmPassword && <ErrorText message={errors.confirmPassword} />}
            </div>

            <div>
              <input
                type="text"
                name="username"
                placeholder="Username"
                value={formData.username}
                onChange={handleUsernameChange}
                onFocus={() => setShowUsernameMessage(true)}
                style={inputStyle}
              />
              {errors.username && <ErrorText message={errors.username} />}
              {!errors.username && formData.username && showUsernameMessage && (
                <span style={{ color: "#10b981", fontSize: "0.75rem", marginTop: "0.25rem", display: "block" }}>
                  Username format is valid
                </span>
              )}
              {showUsernameMessage && (
                <span style={{ color: "#9ca3af", fontSize: "0.7rem", marginTop: "0.25rem", display: "block" }}>
                  Username cannot contain spaces
                </span>
              )}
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
                  Signing up...
                </span>
              ) : (
                "SIGNUP"
              )}
            </button>
          </form>
        </div>
      </div>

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
            alt="Signup illustration"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </div>
      </div>
    </div>
  )
}

const inputStyle = {
  width: "100%",
  background: "transparent",
  border: "1px solid #4b5563",
  borderRadius: "0.25rem",
  padding: "0.75rem",
  color: "white",
  fontSize: "0.875rem",
  outline: "none",
}

const ErrorText = ({ message }) => (
  <span style={{ color: "#f87171", fontSize: "0.75rem" }}>{message}</span>
)

export default SignupPage
