"use client"
import { useState } from "react"

const ContactUsPage = ({ goToHome, goToSignup, goToLogin, goToAbout, goToContact, goToDramas, goToMovies }) => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  })
  const [submitted, setSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000))

    setSubmitted(true)
    setIsLoading(false)
  }

  return (
    <div
      style={{
        background: "linear-gradient(135deg, #ffffff 0%, #f0fdf4 30%, #dcfce7 70%, #bbf7d0 100%)",
        minHeight: "100vh",
        color: "#1f2937",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Animated Background Elements */}
      <div
        style={{
          position: "absolute",
          top: "10%",
          left: "5%",
          width: "200px",
          height: "200px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(16, 185, 129, 0.2) 0%, transparent 70%)",
          animation: "float 6s ease-in-out infinite",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "60%",
          right: "10%",
          width: "150px",
          height: "150px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(34, 197, 94, 0.15) 0%, transparent 70%)",
          animation: "float 8s ease-in-out infinite reverse",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "20%",
          left: "15%",
          width: "100px",
          height: "100px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(16, 185, 129, 0.25) 0%, transparent 70%)",
          animation: "float 4s ease-in-out infinite",
        }}
      />

      {/* Navigation Bar */}
      <nav
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "1.5rem 3rem",
          background: "rgba(255, 255, 255, 0.8)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(0, 0, 0, 0.1)",
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "12px",
              background: "linear-gradient(135deg, #10b981, #059669)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontWeight: "bold",
              fontSize: "18px",
              boxShadow: "0 4px 15px rgba(16, 185, 129, 0.3)",
            }}
          >
            PE
          </div>
          <span style={{ fontSize: "24px", fontWeight: "700", color: "#10b981" }}>PEAnalytics</span>
        </div>

        {/* Back Button */}
        <button
          onClick={goToHome || (() => window.history.back())}
          style={{
            background: "rgba(16, 185, 129, 0.1)",
            border: "2px solid rgba(16, 185, 129, 0.3)",
            color: "#10b981",
            padding: "12px 24px",
            borderRadius: "50px",
            fontSize: "16px",
            fontWeight: "600",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            transition: "all 0.3s ease",
            backdropFilter: "blur(10px)",
          }}
          onMouseEnter={(e) => {
            e.target.style.background = "rgba(16, 185, 129, 0.2)"
            e.target.style.borderColor = "#10b981"
            e.target.style.transform = "translateY(-2px)"
            e.target.style.boxShadow = "0 8px 25px rgba(16, 185, 129, 0.3)"
          }}
          onMouseLeave={(e) => {
            e.target.style.background = "rgba(16, 185, 129, 0.1)"
            e.target.style.borderColor = "rgba(16, 185, 129, 0.3)"
            e.target.style.transform = "translateY(0)"
            e.target.style.boxShadow = "none"
          }}
        >
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Home
        </button>
      </nav>

      {/* Main Content */}
      <div
        style={{
          padding: "4rem 2rem",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Header Section */}
        <div style={{ textAlign: "center", marginBottom: "4rem", maxWidth: "800px" }}>
          <div
            style={{
              display: "inline-block",
              background: "linear-gradient(135deg, #10b981, #059669)",
              color: "white",
              padding: "8px 20px",
              borderRadius: "25px",
              fontSize: "14px",
              fontWeight: "600",
              textTransform: "uppercase",
              letterSpacing: "1px",
              marginBottom: "2rem",
              boxShadow: "0 4px 15px rgba(16, 185, 129, 0.3)",
            }}
          >
            Get In Touch
          </div>

          <h1
            style={{
              fontSize: "3.5rem",
              fontWeight: "800",
              marginBottom: "1.5rem",
              background: "linear-gradient(135deg, #1f2937 0%, #10b981 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              lineHeight: "1.2",
            }}
          >
            Contact Our Team
          </h1>

          <p
            style={{
              fontSize: "1.2rem",
              color: "#6b7280",
              lineHeight: "1.6",
              maxWidth: "600px",
              margin: "0 auto",
            }}
          >
            Have questions about PEAnalytics? Need support or want to share feedback? We're here to help you make the
            most of Pakistan's entertainment data.
          </p>
        </div>

        {/* Contact Cards */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginBottom: "4rem",
            maxWidth: "1000px",
            width: "100%",
          }}
        >
          <div
            style={{
              background: "rgba(255, 255, 255, 0.9)",
              backdropFilter: "blur(20px)",
              border: "1px solid rgba(0, 0, 0, 0.1)",
              borderRadius: "20px",
              padding: "2rem",
              textAlign: "center",
              transition: "all 0.3s ease",
              cursor: "pointer",
              maxWidth: "350px",
              width: "100%",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-5px)"
              e.currentTarget.style.boxShadow = "0 20px 40px rgba(16, 185, 129, 0.2)"
              e.currentTarget.style.borderColor = "#10b981"
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)"
              e.currentTarget.style.boxShadow = "0 4px 20px rgba(0, 0, 0, 0.1)"
              e.currentTarget.style.borderColor = "rgba(0, 0, 0, 0.1)"
            }}
          >
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📧</div>
            <h3 style={{ fontSize: "1.5rem", fontWeight: "600", marginBottom: "0.5rem", color: "#10b981" }}>
              Email Support
            </h3>
            <p style={{ color: "#6b7280", marginBottom: "1rem", fontSize: "1rem" }}>Get help from our support team</p>
            <p style={{ color: "#1f2937", fontWeight: "600", fontSize: "1.1rem" }}>support@peanalytics.com</p>
          </div>
        </div>

        {/* Contact Form */}
        <div
          style={{
            background: "rgba(255, 255, 255, 0.9)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(0, 0, 0, 0.1)",
            borderRadius: "24px",
            padding: "3rem",
            maxWidth: "600px",
            width: "100%",
            boxShadow: "0 25px 50px rgba(0, 0, 0, 0.1)",
          }}
        >
          {!submitted ? (
            <>
              <div style={{ textAlign: "center", marginBottom: "2rem" }}>
                <h2 style={{ fontSize: "2rem", fontWeight: "700", marginBottom: "0.5rem", color: "#10b981" }}>
                  Send us a Message
                </h2>
                <p style={{ color: "#6b7280", fontSize: "1rem" }}>
                  Fill out the form below and we'll get back to you within 24 hours
                </p>
              </div>

              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div>
                    <label
                      htmlFor="name"
                      style={{
                        display: "block",
                        marginBottom: "0.5rem",
                        color: "#374151",
                        fontWeight: "500",
                        fontSize: "0.9rem",
                      }}
                    >
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                      placeholder="Enter your name"
                      style={{
                        width: "100%",
                        padding: "1rem",
                        borderRadius: "12px",
                        border: "2px solid rgba(0,0,0,0.1)",
                        background: "rgba(255,255,255,0.8)",
                        color: "#1f2937",
                        fontSize: "1rem",
                        transition: "all 0.3s ease",
                        outline: "none",
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = "#10b981"
                        e.target.style.boxShadow = "0 0 0 3px rgba(16, 185, 129, 0.1)"
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "rgba(0,0,0,0.1)"
                        e.target.style.boxShadow = "none"
                      }}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      style={{
                        display: "block",
                        marginBottom: "0.5rem",
                        color: "#374151",
                        fontWeight: "500",
                        fontSize: "0.9rem",
                      }}
                    >
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      required
                      placeholder="Enter your email"
                      style={{
                        width: "100%",
                        padding: "1rem",
                        borderRadius: "12px",
                        border: "2px solid rgba(0,0,0,0.1)",
                        background: "rgba(255,255,255,0.8)",
                        color: "#1f2937",
                        fontSize: "1rem",
                        transition: "all 0.3s ease",
                        outline: "none",
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = "#10b981"
                        e.target.style.boxShadow = "0 0 0 3px rgba(16, 185, 129, 0.1)"
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "rgba(0,0,0,0.1)"
                        e.target.style.boxShadow = "none"
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="subject"
                    style={{
                      display: "block",
                      marginBottom: "0.5rem",
                      color: "#374151",
                      fontWeight: "500",
                      fontSize: "0.9rem",
                    }}
                  >
                    Subject *
                  </label>
                  <input
                    type="text"
                    name="subject"
                    value={form.subject}
                    onChange={handleChange}
                    required
                    placeholder="What's this about?"
                    style={{
                      width: "100%",
                      padding: "1rem",
                      borderRadius: "12px",
                      border: "2px solid rgba(0,0,0,0.1)",
                      background: "rgba(255,255,255,0.8)",
                      color: "#1f2937",
                      fontSize: "1rem",
                      transition: "all 0.3s ease",
                      outline: "none",
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "#10b981"
                      e.target.style.boxShadow = "0 0 0 3px rgba(16, 185, 129, 0.1)"
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "rgba(0,0,0,0.1)"
                      e.target.style.boxShadow = "none"
                    }}
                  />
                </div>

                <div>
                  <label
                    htmlFor="message"
                    style={{
                      display: "block",
                      marginBottom: "0.5rem",
                      color: "#374151",
                      fontWeight: "500",
                      fontSize: "0.9rem",
                    }}
                  >
                    Message *
                  </label>
                  <textarea
                    name="message"
                    rows="6"
                    value={form.message}
                    onChange={handleChange}
                    required
                    placeholder="Tell us more about your inquiry..."
                    style={{
                      width: "100%",
                      padding: "1rem",
                      borderRadius: "12px",
                      border: "2px solid rgba(0,0,0,0.1)",
                      background: "rgba(255,255,255,0.8)",
                      color: "#1f2937",
                      fontSize: "1rem",
                      resize: "vertical",
                      minHeight: "120px",
                      transition: "all 0.3s ease",
                      outline: "none",
                      fontFamily: "inherit",
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "#10b981"
                      e.target.style.boxShadow = "0 0 0 3px rgba(16, 185, 129, 0.1)"
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "rgba(0,0,0,0.1)"
                      e.target.style.boxShadow = "none"
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  style={{
                    background: isLoading ? "rgba(16, 185, 129, 0.5)" : "linear-gradient(135deg, #10b981, #059669)",
                    color: "white",
                    border: "none",
                    padding: "1rem 2rem",
                    borderRadius: "12px",
                    fontSize: "1.1rem",
                    fontWeight: "600",
                    cursor: isLoading ? "not-allowed" : "pointer",
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.5rem",
                    transition: "all 0.3s ease",
                    boxShadow: "0 4px 15px rgba(16, 185, 129, 0.3)",
                  }}
                  onMouseEnter={(e) => {
                    if (!isLoading) {
                      e.target.style.transform = "translateY(-2px)"
                      e.target.style.boxShadow = "0 8px 25px rgba(16, 185, 129, 0.4)"
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isLoading) {
                      e.target.style.transform = "translateY(0)"
                      e.target.style.boxShadow = "0 4px 15px rgba(16, 185, 129, 0.3)"
                    }
                  }}
                >
                  {isLoading ? (
                    <>
                      <div
                        style={{
                          width: "20px",
                          height: "20px",
                          border: "2px solid rgba(255,255,255,0.3)",
                          borderTop: "2px solid white",
                          borderRadius: "50%",
                          animation: "spin 1s linear infinite",
                        }}
                      />
                      Sending...
                    </>
                  ) : (
                    <>
                      <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                      Send Message
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            <div style={{ textAlign: "center", padding: "2rem 0" }}>
              <div
                style={{
                  width: "80px",
                  height: "80px",
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #10b981, #059669)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 2rem",
                  boxShadow: "0 10px 30px rgba(16, 185, 129, 0.3)",
                }}
              >
                <svg width="40" height="40" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>

              <h3 style={{ fontSize: "2rem", fontWeight: "700", marginBottom: "1rem", color: "#10b981" }}>
                Message Sent Successfully!
              </h3>

              <p style={{ color: "#6b7280", fontSize: "1.1rem", lineHeight: "1.6", marginBottom: "2rem" }}>
                Thank you for reaching out to us! We've received your message and our team will get back to you within
                24 hours.
              </p>

              <button
                onClick={() => {
                  setSubmitted(false)
                  setForm({ name: "", email: "", subject: "", message: "" })
                }}
                style={{
                  background: "rgba(16, 185, 129, 0.1)",
                  border: "2px solid #10b981",
                  color: "#10b981",
                  padding: "0.75rem 1.5rem",
                  borderRadius: "12px",
                  fontSize: "1rem",
                  fontWeight: "600",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = "#10b981"
                  e.target.style.color = "white"
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "rgba(16, 185, 129, 0.1)"
                  e.target.style.color = "#10b981"
                }}
              >
                Send Another Message
              </button>
            </div>
          )}
        </div>
      </div>

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-20px);
          }
        }
        
        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  )
}

export default ContactUsPage
