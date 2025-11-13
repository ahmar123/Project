"use client"

import { useState, useEffect } from "react"
import "./DramaDetailPage.css"
import userProfileService from "../services/userProfileService"

const DramaDetailPage = ({ drama, onBack }) => {
  const [isFavorite, setIsFavorite] = useState(false)
  const [userRating, setUserRating] = useState(0)
  const [showTrailer, setShowTrailer] = useState(false)
  const [hasSubmittedRating, setHasSubmittedRating] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isAddingToFavorites, setIsAddingToFavorites] = useState(false)

  // Load existing rating and favorite status on component mount
  useEffect(() => {
    const profile = userProfileService.getCurrentProfile()
    if (profile && profile.preferences) {
      // Load existing rating
      if (profile.preferences.ratings) {
        const existingRating = profile.preferences.ratings[drama.title]
        if (existingRating) {
          setUserRating(existingRating)
          setHasSubmittedRating(true)
        }
      }

      // Load existing favorite status
      if (profile.preferences.favorites) {
        const isFav = profile.preferences.favorites.includes(drama.title)
        setIsFavorite(isFav)
      }
    }
  }, [drama.title])

  const handleAddToFavorites = async () => {
    if (isAddingToFavorites) return

    setIsAddingToFavorites(true)
    try {
      const profile = userProfileService.getCurrentProfile()
      if (!profile) {
        alert("Please login to add favorites!")
        setIsAddingToFavorites(false)
        return
      }

      // Get current favorites or initialize empty array
      const currentFavorites = profile.preferences.favorites || []
      let updatedFavorites

      if (isFavorite) {
        // Remove from favorites
        updatedFavorites = currentFavorites.filter((title) => title !== drama.title)
      } else {
        // Add to favorites
        updatedFavorites = [...currentFavorites, drama.title]
      }

      // Update profile with new favorites
      const updatedProfile = userProfileService.updateProfile({
        preferences: {
          ...profile.preferences,
          favorites: updatedFavorites,
          totalFavorites: updatedFavorites.length,
        },
      })

      if (updatedProfile) {
        setIsFavorite(!isFavorite)

        // Dispatch custom event to notify App.js to refresh profile
        window.dispatchEvent(
          new CustomEvent("profileUpdated", {
            detail: { type: "favorite", updatedProfile },
          }),
        )

        const action = isFavorite ? "removed from" : "added to"
        alert(`"${drama.title}" ${action} favorites successfully!`)
      } else {
        alert("Failed to update favorites. Please try again.")
      }
    } catch (error) {
      console.error("Error updating favorites:", error)
      alert("Error updating favorites. Please try again.")
    } finally {
      setIsAddingToFavorites(false)
    }
  }

  const handleRating = (rating) => {
    setUserRating(rating)
    setHasSubmittedRating(false) // Reset submission status when rating changes
  }

  const handleSubmitRating = async () => {
    if (userRating === 0) {
      alert("Please select a rating before submitting!")
      return
    }

    setIsSubmitting(true)
    try {
      const profile = userProfileService.getCurrentProfile()
      if (!profile) {
        alert("Please login to submit ratings!")
        setIsSubmitting(false)
        return
      }

      // Update user's ratings in their profile
      const updatedRatings = {
        ...profile.preferences.ratings,
        [drama.title]: userRating,
      }

      // Count total ratings given
      const totalRatings = Object.keys(updatedRatings).length

      // Update profile with new rating
      const updatedProfile = userProfileService.updateProfile({
        preferences: {
          ...profile.preferences,
          ratings: updatedRatings,
          totalRatingsGiven: totalRatings,
        },
      })

      if (updatedProfile) {
        setHasSubmittedRating(true)

        // Dispatch custom event to notify App.js to refresh profile
        window.dispatchEvent(
          new CustomEvent("profileUpdated", {
            detail: { type: "rating", updatedProfile },
          }),
        )

        alert(`Rating submitted successfully! You rated "${drama.title}" ${userRating}/5 stars.`)
      } else {
        alert("Failed to submit rating. Please try again.")
      }
    } catch (error) {
      console.error("Error submitting rating:", error)
      alert("Error submitting rating. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handlePlayTrailer = () => {
    setShowTrailer(true)
  }

  // ✅ FIXED: Extract video ID safely from various YouTube URL formats
  const getEmbedUrl = (url) => {
    if (!url) return ""

    try {
      const parsedUrl = new URL(url)
      const hostname = parsedUrl.hostname

      if (hostname.includes("youtube.com")) {
        const videoId = parsedUrl.searchParams.get("v")
        return videoId ? `https://www.youtube.com/embed/${videoId}` : ""
      }

      if (hostname.includes("youtu.be")) {
        const videoId = parsedUrl.pathname.slice(1)
        return videoId ? `https://www.youtube.com/embed/${videoId}` : ""
      }

      return ""
    } catch (error) {
      console.error("Invalid YouTube URL:", url)
      return ""
    }
  }

  // Generate a placeholder image URL using picsum.photos
  const getPlaceholderImage = (title = '') => {
    const titleText = title ? `&text=${encodeURIComponent(title.substring(0, 30))}` : ''
    return `https://picsum.photos/400/600?random=${drama.id || Math.floor(Math.random() * 1000)}&blur=1&grayscale=1${titleText}`
  }

  // Create a fallback SVG as a data URL
  const createFallbackSvg = (title = '', year = '') => {
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
      `<svg width="400" height="600" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#1e293b"/>
        <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="16" fill="#ffffff" text-anchor="middle" dominant-baseline="middle">
          ${title || 'No Image Available'}\n\n${year || ''}
        </text>
      </svg>`
    )}`;
  }

  // Set the poster source with fallbacks
  const posterSrc = drama.poster_image || drama.ImageURL || getPlaceholderImage(drama.title)

  return (
    <div className="drama-detail-overlay">
      <div className="drama-detail-container">
        {/* Header */}
        <div className="drama-detail-header">
          <button className="back-btn" onClick={onBack}>
            ← Back to Dramas
          </button>
          <div className="header-actions">
            <button className="close-btn" onClick={onBack}>
              ✕
            </button>
          </div>
        </div>

        {/* Main */}
        <div className="drama-detail-content">
          <div className="drama-poster-section">
            <div className="drama-poster-large">
              <img
                src={posterSrc}
                alt={`${drama.title} Poster`}
                className="poster-large-image"
                onError={(e) => {
                  e.target.onerror = null;
                  // Fallback to a solid color with text if all else fails
                  e.target.src = createFallbackSvg(drama.title, drama.year);
                }}
              />
              {(drama.rating || drama.rating === 0) && (
                <div className="large-rating-badge">
                  ⭐ {typeof drama.rating === 'number' ? drama.rating.toFixed(1) : 'N/A'}
                </div>
              )}
            </div>

            <div className="drama-actions">
              <button className="play-btn" onClick={handlePlayTrailer}>
                ▶️ Play Trailer
              </button>
              <button
                className={`favorite-btn ${isFavorite ? "favorited" : ""}`}
                onClick={handleAddToFavorites}
                disabled={isAddingToFavorites}
              >
                {isAddingToFavorites
                  ? "⏳ Adding..."
                  : isFavorite
                    ? "❤️ Remove from Favourites"
                    : "🤍 Add to Favourites"}
              </button>
            </div>
          </div>

          <div className="drama-info-section">
            <div className="drama-title-section">
              <h1 className="drama-title-large">{drama.title}</h1>
              <div className="drama-meta-large">
                <span className="year-badge">{drama.year}</span>
                <span className="genre-badge">{drama.genre}</span>
                <span className="rating-info">
                  ⭐ {typeof drama.rating === 'number' ? drama.rating.toFixed(1) : 'N/A'}/10
                </span>
              </div>
            </div>

            <div className="drama-synopsis">
              <h3>Synopsis</h3>
              <p>{drama.description || "No description available for this drama."}</p>
            </div>

            {/* Combined Crew and User Rating Section */}
            <div className="drama-crew-and-rating">
              <div className="crew-section">
                <h4>Crew</h4>
                <div className="crew-list">
                  <div className="crew-member">
                    <span className="crew-role">Director:</span>
                    <span className="crew-name">{drama.director}</span>
                  </div>
                  <div className="crew-member">
                    <span className="crew-role">Genre:</span>
                    <span className="crew-name">{drama.genre}</span>
                  </div>
                  <div className="crew-member">
                    <span className="crew-role">Release Year:</span>
                    <span className="crew-name">{drama.year}</span>
                  </div>
                </div>
              </div>

              <div className="user-rating-section">
                <h4>Rate this Drama</h4>
                <div className="star-rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      className={`star ${userRating >= star ? "filled" : ""}`}
                      onClick={() => handleRating(star)}
                    >
                      ⭐
                    </button>
                  ))}
                </div>
                {userRating > 0 && (
                  <div className="rating-feedback">
                    <p className="rating-text">You rated: {userRating}/5 stars</p>
                    {!hasSubmittedRating && (
                      <button className="submit-rating-btn" onClick={handleSubmitRating} disabled={isSubmitting}>
                        {isSubmitting ? "Submitting..." : "Submit Rating"}
                      </button>
                    )}
                    {hasSubmittedRating && <p className="rating-submitted">✅ Rating submitted successfully!</p>}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Trailer Modal */}
        {showTrailer && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(0, 0, 0, 0.95)",
              zIndex: 10000,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "20px",
            }}
            onClick={() => setShowTrailer(false)}
          >
            <div
              className="trailer-content"
              onClick={(e) => e.stopPropagation()}
              style={{
                background: "linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(30, 41, 59, 0.95))",
                borderRadius: "20px",
                padding: "30px",
                maxWidth: "90vw",
                maxHeight: "90vh",
                width: "1000px",
                boxShadow: "0 25px 50px rgba(0, 0, 0, 0.5)",
                border: "1px solid rgba(16, 185, 129, 0.3)",
                position: "relative",
                animation: "scaleIn 0.3s ease-out",
              }}
            >
              <button
                className="trailer-close"
                onClick={() => setShowTrailer(false)}
                style={{
                  position: "absolute",
                  top: "15px",
                  right: "20px",
                  background: "rgba(220, 38, 38, 0.8)",
                  color: "white",
                  border: "none",
                  borderRadius: "50%",
                  width: "40px",
                  height: "40px",
                  fontSize: "18px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.3s ease",
                  zIndex: 10001,
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = "#dc2626"
                  e.target.style.transform = "scale(1.1)"
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "rgba(220, 38, 38, 0.8)"
                  e.target.style.transform = "scale(1)"
                }}
              >
                ✕
              </button>
              <div className="trailer-placeholder">
                <h3
                  style={{
                    color: "#ffffff",
                    fontSize: "28px",
                    fontWeight: "700",
                    marginBottom: "20px",
                    textAlign: "center",
                    textShadow: "0 2px 4px rgba(0, 0, 0, 0.5)",
                  }}
                >
                  🎬 {drama.title} - Official Trailer
                </h3>
                {drama.trailerUrl ? (
                  <div
                    style={{
                      position: "relative",
                      paddingBottom: "56.25%", // 16:9 aspect ratio
                      height: 0,
                      overflow: "hidden",
                      borderRadius: "15px",
                      boxShadow: "0 15px 35px rgba(0, 0, 0, 0.4)",
                      border: "2px solid rgba(16, 185, 129, 0.3)",
                    }}
                  >
                    <iframe
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        borderRadius: "15px",
                      }}
                      src={getEmbedUrl(drama.trailerUrl)}
                      title={`Trailer for ${drama.title}`}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      padding: "60px 20px",
                      textAlign: "center",
                      color: "#9ca3af",
                      fontSize: "18px",
                      background: "rgba(0, 0, 0, 0.3)",
                      borderRadius: "15px",
                      border: "2px dashed rgba(156, 163, 175, 0.3)",
                    }}
                  >
                    <p>🎥 Trailer not available for this drama</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default DramaDetailPage