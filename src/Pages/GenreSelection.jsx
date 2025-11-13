"use client"

import { useState } from "react"

const genres = [
  "Comedy",
  "Action Movies",
  "Drama",
  "Horror",
  "Romance",
  "Sci-Fi",
  "Thriller",
  "Animation",
  "Documentary",
  "Musical",
  "Fantasy",
  "Adventure",
  "Mystery",
  "Biography",
]

const GenreSelection = ({ name = "User", selectedAvatar, onBack, onContinue }) => {
  const [selectedGenres, setSelectedGenres] = useState([])

  const handleGenreClick = (genre) => {
    setSelectedGenres((prev) => {
      if (prev.includes(genre)) {
        return prev.filter((g) => g !== genre)
      } else {
        return [...prev, genre]
      }
    })
  }

  const handleContinue = () => {
    if (selectedGenres.length === 0) {
      alert("Please select at least one genre.")
      return
    }
    console.log("Selected genres:", selectedGenres)
    onContinue && onContinue(selectedGenres)
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #1e293b 100%)",
        color: "white",
        padding: "2rem",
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

      {/* Main Content */}
      <div
        style={{
          maxWidth: "800px",
          margin: "0 auto",
          paddingTop: "2rem",
        }}
      >
        {/* Header with Avatar and Greeting */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            marginBottom: "2rem",
          }}
        >
          {/* Selected Avatar */}
          <div>
            {selectedAvatar ? (
              <img
                src={selectedAvatar || "/placeholder.svg"}
                alt="User avatar"
                style={{
                  width: "80px",
                  height: "80px",
                  borderRadius: "50%",
                  border: "3px solid #60a5fa",
                }}
              />
            ) : (
              <div
                style={{
                  width: "80px",
                  height: "80px",
                  borderRadius: "50%",
                  background: "#3b82f6",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg width="40" height="40" fill="white" viewBox="0 0 24 24">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                </svg>
              </div>
            )}
          </div>

          {/* Greeting Text */}
          <div>
            <h1
              style={{
                fontSize: "1.5rem",
                fontWeight: "400",
                margin: "0",
                lineHeight: "1.4",
              }}
            >
              Hi {name}, What do you Like the most?
            </h1>
          </div>
        </div>

        {/* Select Genre Label */}
        <div
          style={{
            marginBottom: "1.5rem",
          }}
        >
          <h2
            style={{
              fontSize: "1.1rem",
              fontWeight: "500",
              margin: "0",
            }}
          >
            Select Genre:
          </h2>
        </div>

        {/* Genre Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
            gap: "1rem",
            marginBottom: "3rem",
          }}
        >
          {genres.map((genre, index) => (
            <button
              key={index}
              onClick={() => handleGenreClick(genre)}
              style={{
                background: selectedGenres.includes(genre)
                  ? "linear-gradient(135deg, #ec4899, #be185d)"
                  : "linear-gradient(135deg, #f472b6, #ec4899)",
                color: "white",
                border: "none",
                borderRadius: "25px",
                padding: "0.75rem 1.5rem",
                fontSize: "0.9rem",
                fontWeight: "500",
                cursor: "pointer",
                transition: "all 0.3s ease",
                transform: selectedGenres.includes(genre) ? "scale(1.05)" : "scale(1)",
                boxShadow: selectedGenres.includes(genre)
                  ? "0 4px 15px rgba(236, 72, 153, 0.4)"
                  : "0 2px 8px rgba(244, 114, 182, 0.3)",
              }}
              onMouseOver={(e) => {
                if (!selectedGenres.includes(genre)) {
                  e.target.style.transform = "scale(1.02)"
                  e.target.style.boxShadow = "0 4px 12px rgba(244, 114, 182, 0.4)"
                }
              }}
              onMouseOut={(e) => {
                if (!selectedGenres.includes(genre)) {
                  e.target.style.transform = "scale(1)"
                  e.target.style.boxShadow = "0 2px 8px rgba(244, 114, 182, 0.3)"
                }
              }}
            >
              {genre}
            </button>
          ))}
        </div>

        {/* Continue Button */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
          }}
        >
          <button
            onClick={handleContinue}
            disabled={selectedGenres.length === 0}
            style={{
              background: selectedGenres.length > 0 ? "linear-gradient(135deg, #ec4899, #be185d)" : "#4b5563",
              color: "white",
              fontWeight: "600",
              padding: "0.75rem 2rem",
              borderRadius: "25px",
              fontSize: "1rem",
              border: "none",
              cursor: selectedGenres.length > 0 ? "pointer" : "not-allowed",
              transition: "all 0.3s ease",
              opacity: selectedGenres.length > 0 ? 1 : 0.6,
              boxShadow: selectedGenres.length > 0 ? "0 4px 15px rgba(236, 72, 153, 0.4)" : "none",
            }}
            onMouseOver={(e) => {
              if (selectedGenres.length > 0) {
                e.target.style.transform = "scale(1.05)"
              }
            }}
            onMouseOut={(e) => {
              if (selectedGenres.length > 0) {
                e.target.style.transform = "scale(1)"
              }
            }}
          >
            Continue
          </button>
        </div>

        {/* Selected Count */}
        {selectedGenres.length > 0 && (
          <div
            style={{
              textAlign: "center",
              marginTop: "1rem",
              color: "#d1d5db",
              fontSize: "0.9rem",
            }}
          >
            {selectedGenres.length} genre{selectedGenres.length !== 1 ? "s" : ""} selected
          </div>
        )}
      </div>
    </div>
  )
}

export default GenreSelection
