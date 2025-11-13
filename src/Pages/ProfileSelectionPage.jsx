"use client"

import { useState } from "react"

const avatars = [
 "/avatars/profile1.jpg",
  "/avatars/profile2.jpeg",
  "/avatars/profile3.jpg",
  "/avatars/profile4.jpeg",
  "/avatars/profile5.png",
  "/avatars/profile6.jpeg",
  "/avatars/profile7.jpg",
  "/avatars/profile8.jpg",
  "/avatars/profile9.jpg",
  "/avatars/profile10.jpg", // default avatar or upload icon
]

const ProfileSelectionPage = ({ name = "User", onBack, onConfirm }) => {
  const [selectedAvatar, setSelectedAvatar] = useState(null)

  const handleAvatarClick = (index) => {
    setSelectedAvatar(index)
  }

  const handleConfirm = () => {
    if (selectedAvatar === null) {
      alert("Please select a profile picture.")
      return
    }
    console.log("Profile selected:", avatars[selectedAvatar])
    onConfirm && onConfirm(avatars[selectedAvatar])
  }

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
        position: "relative",
      }}
    >
      {/* Back Button */}
      <div
        style={{
          position: "absolute",
          top: "1.5rem",
          left: "1.5rem",
          zIndex: 10,
        }}
      >
        <button
          onClick={onBack}
          style={{
            color: "white",
            background: "rgba(255, 255, 255, 0.1)",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            borderRadius: "50%",
            width: "40px",
            height: "40px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            transition: "all 0.3s ease",
          }}
          onMouseOver={(e) => {
            e.target.style.background = "rgba(255, 255, 255, 0.2)"
            e.target.style.color = "#93c5fd"
          }}
          onMouseOut={(e) => {
            e.target.style.background = "rgba(255, 255, 255, 0.1)"
            e.target.style.color = "white"
          }}
        >
          <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>

      {/* Selected Avatar Display */}
      <div
        style={{
          marginBottom: "1rem",
        }}
      >
        {selectedAvatar !== null ? (
          <img
            src={avatars[selectedAvatar] || "/placeholder.svg"}
            alt="Selected avatar"
            style={{
              width: "100px",
              height: "100px",
              borderRadius: "50%",
              border: "4px solid #60a5fa",
              transition: "all 0.3s ease",
            }}
          />
        ) : (
          <div
            style={{
              width: "100px",
              height: "100px",
              borderRadius: "50%",
              background: "#3b82f6",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="50" height="50" fill="white" viewBox="0 0 24 24">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
            </svg>
          </div>
        )}
      </div>

      {/* Main Content */}
      <h1
        style={{
          fontSize: "1.5rem",
          fontWeight: "600",
          marginBottom: "0.5rem",
        }}
      >
        Hi {name}
      </h1>

      <p
        style={{
          color: "#d1d5db",
          marginBottom: "1.5rem",
        }}
      >
        choose your profile
      </p>

      {/* Avatar Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, 1fr)",
          gap: "1.5rem",
          marginBottom: "2.5rem",
        }}
      >
        {avatars.map((src, index) => (
          <img
            key={index}
            src={src || "/placeholder.svg"}
            alt={`avatar-${index}`}
            style={{
              width: "80px",
              height: "80px",
              borderRadius: "50%",
              border: selectedAvatar === index ? "4px solid #60a5fa" : "4px solid transparent",
              transform: selectedAvatar === index ? "scale(1.1)" : "scale(1)",
              transition: "all 0.2s ease",
              cursor: "pointer",
              opacity: selectedAvatar === index ? 1 : 0.7,
            }}
            onClick={() => handleAvatarClick(index)}
            onMouseOver={(e) => {
              if (selectedAvatar !== index) {
                e.target.style.transform = "scale(1.05)"
                e.target.style.opacity = "1"
              }
            }}
            onMouseOut={(e) => {
              if (selectedAvatar !== index) {
                e.target.style.transform = "scale(1)"
                e.target.style.opacity = "0.7"
              }
            }}
          />
        ))}
      </div>

      {/* Confirm Button */}
      <button
        style={{
          marginTop: "2.5rem",
          padding: "0.5rem 1.5rem",
          background: selectedAvatar !== null ? "#2563eb" : "#4b5563",
          color: "white",
          fontWeight: "600",
          borderRadius: "0.25rem",
          border: "none",
          cursor: selectedAvatar !== null ? "pointer" : "not-allowed",
          transition: "background-color 0.3s",
          opacity: selectedAvatar !== null ? 1 : 0.6,
        }}
        onClick={handleConfirm}
        disabled={selectedAvatar === null}
        onMouseOver={(e) => {
          if (selectedAvatar !== null) {
            e.target.style.background = "#1d4ed8"
          }
        }}
        onMouseOut={(e) => {
          if (selectedAvatar !== null) {
            e.target.style.background = "#2563eb"
          }
        }}
      >
        Confirm
      </button>
    </div>
  )
}

export default ProfileSelectionPage
