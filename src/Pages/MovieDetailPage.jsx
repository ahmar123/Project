"use client"

import { useState, useEffect } from "react"
import "./DramaDetailPage.css"
import userProfileService from "../services/userProfileService"

const MovieDetailPage = ({ movie, onBack }) => {
  const [isFavorite, setIsFavorite] = useState(false)
  const [userRating, setUserRating] = useState(0)
  const [showTrailer, setShowTrailer] = useState(false)
  const [hasSubmittedRating, setHasSubmittedRating] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isAddingToFavorites, setIsAddingToFavorites] = useState(false)
  const [trailerKey, setTrailerKey] = useState('');
  const [loadingTrailer, setLoadingTrailer] = useState(false);

  // Extract trailer key from movie data
  useEffect(() => {
    const fetchTrailer = async () => {
      if (!movie || !movie.id) return;
      
      setLoadingTrailer(true);
      try {
        // Check if we already have videos data from the movie prop
        if (movie.videos && movie.videos.results) {
          const trailer = movie.videos.results.find(video => 
            video.type === 'Trailer' && video.site === 'YouTube'
          );
          if (trailer) {
            setTrailerKey(trailer.key);
            return;
          }
        }

        // Fallback: Fetch videos if not already in movie prop
        const response = await fetch(
          `https://api.themoviedb.org/3/movie/${movie.id}/videos?api_key=a3f85f25823a998d7304ea8c3acd0a8c`
        );
        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
          const trailer = data.results.find(video => 
            video.type === 'Trailer' && video.site === 'YouTube'
          );
          if (trailer) {
            setTrailerKey(trailer.key);
          }
        }
      } catch (error) {
        console.error('Error fetching trailer:', error);
      } finally {
        setLoadingTrailer(false);
      }
    };

    fetchTrailer();
    
    return () => {
      setTrailerKey('');
      setShowTrailer(false);
    };
  }, [movie]);

  // Create fallback SVG
  const createFallbackSvg = (title = '', year = '') => {
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
      `<svg width="400" height="600" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#1e293b"/>
        <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="16" fill="#ffffff" text-anchor="middle" dominant-baseline="middle">
          ${title || 'No Image Available'}\n\n${year || ''}
        </text>
      </svg>`
    )}`;
  };

  // Get placeholder image
  const getPlaceholderImage = (title) => {
    const titleText = title ? `&text=${encodeURIComponent(title.substring(0, 30))}` : '';
    return `https://picsum.photos/400/600?random=${movie.id || Math.floor(Math.random() * 1000)}&blur=1&grayscale=1${titleText}`;
  };

  // loadTrailer function has been replaced with useEffect hook

  // Load existing rating and favorite status on component mount
  useEffect(() => {
    const profile = userProfileService.getCurrentProfile();
    if (profile && profile.preferences) {
      // Load existing rating
      if (profile.preferences.ratings) {
        const existingRating = profile.preferences.ratings[movie.title];
        if (existingRating) {
          setUserRating(existingRating);
          setHasSubmittedRating(true);
        }
      }

      // Load existing favorite status
      if (profile.preferences.favorites) {
        const isFav = profile.preferences.favorites.includes(movie.title);
        setIsFavorite(isFav);
      }
    }
    
      // Trailer loading is now handled by the useEffect hook above
    
    return () => {
      // Cleanup
      setTrailerKey('');
      setShowTrailer(false);
    };
  }, [movie.title, movie.trailerUrl, movie.id])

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
      const currentFavorites = profile.preferences?.favorites || []
      let updatedFavorites

      if (isFavorite) {
        // Remove from favorites
        updatedFavorites = currentFavorites.filter((title) => title !== movie.title)
      } else {
        // Add to favorites
        updatedFavorites = [...currentFavorites, movie.title]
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
        alert(`"${movie.title}" ${action} favorites successfully!`)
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
        ...(profile.preferences?.ratings || {}),
        [movie.title]: userRating,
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

        alert(`Rating submitted successfully! You rated "${movie.title}" ${userRating}/5 stars.`)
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

  const handleTrailerClick = () => {
    if (loadingTrailer) return;
    
    if (!trailerKey) {
      alert("No trailer available for this movie.");
      return;
    }
    
    setShowTrailer(!showTrailer);
  }

  return (
    <div className="drama-detail-overlay" style={{ paddingTop: '0' }}>
      <div className="drama-detail-container" style={{ paddingTop: '80px' }}>
        <button 
          className="back-btn" 
          onClick={onBack}
          style={{
            position: 'fixed',
            top: '20px',
            left: '20px',
            background: 'rgba(0, 0, 0, 0.9)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            padding: '12px 24px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '16px',
            zIndex: 1001,
            transition: 'all 0.3s ease',
            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.3)',
            fontWeight: '600',
            backdropFilter: 'blur(5px)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}
          onMouseEnter={(e) => {
            e.target.style.background = 'rgba(220, 38, 38, 0.95)';
            e.target.style.transform = 'translateX(-3px)';
            e.target.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.target.style.background = 'rgba(0, 0, 0, 0.9)';
            e.target.style.transform = 'translateX(0)';
            e.target.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.3)';
          }}
        >
          <span style={{ fontSize: '20px', fontWeight: 'bold' }}>←</span> Back to Movies
        </button>

        {/* Main */}
        <div className="drama-detail-content">
          {/* Poster Section */}
          <div className="drama-poster-section">
            <div className="poster-container">
              <img 
                src={movie.poster_image || getPlaceholderImage(movie.title)} 
                alt={movie.title}
                className="poster-image"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = createFallbackSvg(movie.title, movie.year);
                }}
              />
              <div className="rating-badge">
                <span className="rating-icon">⭐</span>
                <span className="rating-value">
                  {movie.rating || movie.rating === 0 
                    ? (typeof movie.rating === 'number' ? movie.rating.toFixed(1) : 'N/A')
                    : 'N/A'}
                </span>
              </div>
            </div>

            <div className="action-buttons">
              <button 
                className="play-button"
                onClick={handleTrailerClick}
                disabled={loadingTrailer}
              >
                {loadingTrailer ? (
                  <span>⏳ Loading...</span>
                ) : (
                  <>
                    <span className="play-icon">▶</span>
                    <span>Play Trailer</span>
                  </>
                )}
              </button>
              <button
                className={`favorite-button ${isFavorite ? 'favorited' : ''}`}
                onClick={handleAddToFavorites}
                disabled={isAddingToFavorites}
              >
                {isAddingToFavorites ? (
                  'Adding...'
                ) : isFavorite ? (
                  '❤️ Remove from Favorites'
                ) : (
                  '🤍 Add to Favorites'
                )}
              </button>
            </div>
          </div>

          <div className="drama-info-section">
            <div className="movie-title-section">
              <h1 className="drama-title">{movie.title}</h1>
              <div className="movie-meta-large">
                <span className="year-badge">{movie.year?.toString().replace(/-+$/, "") || "N/A"}</span>
                <span className="genre-badge">{movie.genre}</span>
                <span className="rating-badge">
                  ⭐ {movie.rating || movie.rating === 0 
                    ? (typeof movie.rating === 'number' ? movie.rating.toFixed(1) : 'N/A')
                    : 'N/A'}/10
                </span>
              </div>
            </div>

            <div className="movie-synopsis">
              <h3>Synopsis</h3>
              <p>{movie.description || movie.overview || "No description available for this movie."}</p>
            </div>

            {/* Combined Crew and User Rating Section */}
            <div className="movie-crew-and-rating">
              <div className="crew-section">
                <h4>Crew</h4>
                <div className="crew-list">
                  <div className="crew-member">
                    <span className="crew-role">Director:</span>
                    <span className="crew-name">{movie.director || "Unknown Director"}</span>
                  </div>
                  <div className="crew-member">
                    <span className="crew-role">Actor:</span>
                    <span className="crew-name">{movie.actor || "Unknown Actor"}</span>
                  </div>
                  <div className="crew-member">
                    <span className="crew-role">Genre:</span>
                    <span className="crew-name">{movie.genre}</span>
                  </div>
                  <div className="crew-member">
                    <span className="crew-role">Release Year:</span>
                    <span className="crew-name">{movie.year?.toString().replace(/-+$/, "") || "N/A"}</span>
                  </div>
                </div>
              </div>

              <div className="user-rating-section">
                <h4>Rate this Movie</h4>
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

        {/* Enhanced Trailer Modal */}
        {showTrailer && (
          <div
            className="trailer-modal"
            onClick={() => setShowTrailer(false)}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0, 0, 0, 0.9)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10000,
              backdropFilter: "blur(10px)",
              animation: "fadeIn 0.3s ease-out",
            }}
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
                🎬 {movie.title} - Official Trailer
              </h3>
              {trailerKey ? (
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
                    src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1`}
                    title={`${movie.title} Trailer`}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "300px",
                    color: "#9ca3af",
                    fontSize: "18px",
                    background: "rgba(0, 0, 0, 0.3)",
                    borderRadius: "15px",
                    border: "2px dashed rgba(156, 163, 175, 0.3)",
                  }}
                >
                  <p>🎥 Trailer not available for this movie</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default MovieDetailPage