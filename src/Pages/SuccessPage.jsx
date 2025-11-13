"use client"

import { useEffect } from "react"

const SuccessPage = ({ name = "User", selectedAvatar, onComplete }) => {
  useEffect(() => {
    // Auto-redirect after 3 seconds (optional)
    const timer = setTimeout(() => {
      onComplete && onComplete()
    }, 3000)

    return () => clearTimeout(timer)
  }, [onComplete])

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #1e293b 100%)",
        color: "white",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
        textAlign: "center",
      }}
    >
      {/* User Avatar */}
      <div
        style={{
          marginBottom: "1.5rem",
        }}
      >
        {selectedAvatar ? (
          <img
            src={selectedAvatar || "/placeholder.svg"}
            alt="User avatar"
            style={{
              width: "120px",
              height: "120px",
              borderRadius: "50%",
              border: "4px solid #60a5fa",
              boxShadow: "0 8px 32px rgba(96, 165, 250, 0.3)",
            }}
          />
        ) : (
          <div
            style={{
              width: "120px",
              height: "120px",
              borderRadius: "50%",
              background: "#3b82f6",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "4px solid #60a5fa",
              boxShadow: "0 8px 32px rgba(96, 165, 250, 0.3)",
            }}
          >
            <svg width="60" height="60" fill="white" viewBox="0 0 24 24">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
            </svg>
          </div>
        )}
      </div>

      {/* User Name */}
      <h2
        style={{
          fontSize: "1.5rem",
          fontWeight: "400",
          marginBottom: "2rem",
          color: "white",
        }}
      >
        {name}
      </h2>

      {/* Success Message */}
      <h1
        style={{
          fontSize: "1.25rem",
          fontWeight: "400",
          lineHeight: "1.6",
          maxWidth: "500px",
          margin: "0 auto",
          color: "white",
        }}
      >
        Your account has been successfully created
      </h1>

      {/* Optional: Loading dots or success animation */}
      <div
        style={{
          marginTop: "3rem",
          display: "flex",
          gap: "0.5rem",
          justifyContent: "center",
        }}
      >
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              background: "#60a5fa",
              animation: `pulse 1.5s ease-in-out ${i * 0.2}s infinite`,
            }}
          />
        ))}
      </div>

      {/* CSS Animation */}
      <style jsx>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 0.4;
            transform: scale(1);
          }
          50% {
            opacity: 1;
            transform: scale(1.2);
          }
        }
      `}</style>
    </div>
  )
}

export default SuccessPage
