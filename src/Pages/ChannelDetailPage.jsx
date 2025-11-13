"use client"

const ChannelDetailPage = ({ channel, goBack }) => {
  if (!channel) {
    return (
      <div
        style={{
          background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #bbf7d0 100%)",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#166534",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>📺</div>
          <h2 style={{ fontSize: "1.5rem", marginBottom: "0.5rem", color: "#14532d" }}>Channel not found</h2>
          <p style={{ color: "#166534", marginBottom: "2rem" }}>The requested channel could not be loaded.</p>
          <button
            onClick={goBack}
            style={{
              background: "#16a34a",
              color: "white",
              border: "none",
              padding: "0.75rem 1.5rem",
              borderRadius: "0.5rem",
              cursor: "pointer",
              fontWeight: "600",
            }}
          >
            ← Go Back
          </button>
        </div>
      </div>
    )
  }

  const getCategoryInfo = (category) => {
    const categoryIcons = {
      drama: "🎭",
      sports: "⚽",
      news: "📰",
      cartoon: "🎨",
      music: "🎵",
    }
    return {
      icon: categoryIcons[category] || "📺",
      color: "#16a34a",
    }
  }

  const categoryInfo = getCategoryInfo(channel.category)

  return (
    <div
      style={{
        background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #bbf7d0 100%)",
        minHeight: "100vh",
        color: "#166534",
      }}
    >
      {/* Header */}
      <div
        style={{
          background: "rgba(255, 255, 255, 0.8)",
          padding: "2rem",
          borderBottom: "1px solid rgba(22, 101, 52, 0.1)",
          backdropFilter: "blur(10px)",
        }}
      >
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1rem" }}>
            <button
              onClick={goBack}
              style={{
                background: "white",
                border: "2px solid #16a34a",
                color: "#16a34a",
                padding: "0.5rem 1rem",
                borderRadius: "0.5rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                fontWeight: "600",
              }}
            >
              ← Back to Channels
            </button>
            <span
              style={{
                background: "#16a34a",
                color: "white",
                padding: "0.25rem 0.75rem",
                borderRadius: "1rem",
                fontSize: "0.8rem",
                fontWeight: "600",
                display: "flex",
                alignItems: "center",
                gap: "0.25rem",
              }}
            >
              <span>{categoryInfo.icon}</span>
              {channel.category?.charAt(0).toUpperCase() + channel.category?.slice(1)}
            </span>
          </div>
        </div>
      </div>

      {/* Channel Details */}
      <div style={{ padding: "2rem" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          {/* Main Channel Info */}
          <div
            style={{
              background: "white",
              borderRadius: "1.5rem",
              padding: "2rem",
              border: "2px solid #16a34a",
              boxShadow: "0 8px 25px rgba(22, 163, 74, 0.1)",
              marginBottom: "2rem",
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "auto 1fr",
                gap: "2rem",
                alignItems: "start",
              }}
            >
              {/* Channel Logo */}
              <div
                style={{
                  width: "150px",
                  height: "150px",
                  borderRadius: "1rem",
                  overflow: "hidden",
                  border: "3px solid #16a34a",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "white",
                  flexShrink: 0,
                }}
              >
                <img
                  src={channel.image || "/placeholder.svg?height=150&width=150&query=TV channel logo"}
                  alt={`${channel.name} logo`}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    borderRadius: "0.5rem",
                  }}
                  onError={(e) => {
                    e.target.style.display = "none"
                    e.target.nextSibling.style.display = "flex"
                  }}
                />
                <div
                  style={{
                    display: "none",
                    width: "100%",
                    height: "100%",
                    background: channel.color || "#16a34a",
                    color: "white",
                    fontWeight: "bold",
                    fontSize: "1.5rem",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    lineHeight: "1.2",
                    borderRadius: "0.5rem",
                  }}
                >
                  {channel.name
                    ?.split(" ")
                    .map((word) => word[0])
                    .join("")
                    .substring(0, 3)}
                </div>
              </div>

              {/* Channel Info */}
              <div>
                <h1
                  style={{
                    fontSize: "2.5rem",
                    fontWeight: "bold",
                    margin: "0 0 1rem 0",
                    color: "#14532d",
                  }}
                >
                  {channel.name}
                </h1>
                <p
                  style={{
                    fontSize: "1.1rem",
                    lineHeight: "1.6",
                    color: "#166534",
                    margin: "0 0 1.5rem 0",
                  }}
                >
                  {channel.description}
                </p>

                {/* Quick Stats */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.5rem" }}>
                  {channel.language && (
                    <div
                      style={{
                        background: "rgba(22, 163, 74, 0.1)",
                        color: "#166534",
                        padding: "0.5rem 1rem",
                        borderRadius: "0.75rem",
                        fontSize: "0.9rem",
                        fontWeight: "600",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                      }}
                    >
                      🌐 {channel.language}
                    </div>
                  )}
                  {channel.hd_available === "true" && (
                    <div
                      style={{
                        background: "rgba(22, 163, 74, 0.1)",
                        color: "#166534",
                        padding: "0.5rem 1rem",
                        borderRadius: "0.75rem",
                        fontSize: "0.9rem",
                        fontWeight: "600",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                      }}
                    >
                      📺 HD Available
                    </div>
                  )}
                  {channel.rating && (
                    <div
                      style={{
                        background: "rgba(22, 163, 74, 0.1)",
                        color: "#166534",
                        padding: "0.5rem 1rem",
                        borderRadius: "0.75rem",
                        fontSize: "0.9rem",
                        fontWeight: "600",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                      }}
                    >
                      ⭐ {channel.rating} Rating
                    </div>
                  )}
                  {channel.established && (
                    <div
                      style={{
                        background: "rgba(22, 163, 74, 0.1)",
                        color: "#166534",
                        padding: "0.5rem 1rem",
                        borderRadius: "0.75rem",
                        fontSize: "0.9rem",
                        fontWeight: "600",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                      }}
                    >
                      📅 Est. {channel.established}
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                  <button
                    style={{
                      background: "#16a34a",
                      color: "white",
                      border: "none",
                      padding: "0.75rem 2rem",
                      borderRadius: "0.75rem",
                      fontSize: "1rem",
                      cursor: "pointer",
                      fontWeight: "600",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    🔴 Watch Live
                  </button>
                  <button
                    style={{
                      background: "white",
                      color: "#16a34a",
                      border: "2px solid #16a34a",
                      padding: "0.75rem 2rem",
                      borderRadius: "0.75rem",
                      fontSize: "1rem",
                      cursor: "pointer",
                      fontWeight: "600",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    ⭐ Add to Favorites
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Detailed Information Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "1.5rem",
            }}
          >
            {/* Technical Details */}
            <div
              style={{
                background: "white",
                borderRadius: "1rem",
                padding: "1.5rem",
                border: "2px solid #16a34a",
                boxShadow: "0 4px 6px rgba(22, 163, 74, 0.1)",
              }}
            >
              <h3
                style={{
                  fontSize: "1.3rem",
                  fontWeight: "600",
                  margin: "0 0 1rem 0",
                  color: "#14532d",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                📡 Technical Details
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {channel.frequency && (
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ color: "#166534", fontWeight: "500" }}>Frequency:</span>
                    <span style={{ color: "#14532d", fontWeight: "600" }}>{channel.frequency}</span>
                  </div>
                )}
                {channel.language && (
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ color: "#166534", fontWeight: "500" }}>Language:</span>
                    <span style={{ color: "#14532d", fontWeight: "600" }}>{channel.language}</span>
                  </div>
                )}
                {channel.hd_available && (
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ color: "#166534", fontWeight: "500" }}>HD Available:</span>
                    <span style={{ color: "#14532d", fontWeight: "600" }}>
                      {channel.hd_available === "true" ? "Yes" : "No"}
                    </span>
                  </div>
                )}
                {channel.category && (
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ color: "#166534", fontWeight: "500" }}>Category:</span>
                    <span
                      style={{
                        color: "#14532d",
                        fontWeight: "600",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.25rem",
                      }}
                    >
                      {categoryInfo.icon} {channel.category?.charAt(0).toUpperCase() + channel.category?.slice(1)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Channel Information */}
            <div
              style={{
                background: "white",
                borderRadius: "1rem",
                padding: "1.5rem",
                border: "2px solid #16a34a",
                boxShadow: "0 4px 6px rgba(22, 163, 74, 0.1)",
              }}
            >
              <h3
                style={{
                  fontSize: "1.3rem",
                  fontWeight: "600",
                  margin: "0 0 1rem 0",
                  color: "#14532d",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                ℹ️ Channel Information
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {channel.established && (
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ color: "#166534", fontWeight: "500" }}>Established:</span>
                    <span style={{ color: "#14532d", fontWeight: "600" }}>{channel.established}</span>
                  </div>
                )}
                {channel.rating && (
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ color: "#166534", fontWeight: "500" }}>Rating:</span>
                    <span
                      style={{
                        color: "#14532d",
                        fontWeight: "600",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.25rem",
                      }}
                    >
                      ⭐ {channel.rating}/5.0
                    </span>
                  </div>
                )}
                {channel.website && (
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ color: "#166534", fontWeight: "500" }}>Website:</span>
                    <a
                      href={`https://${channel.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: "#16a34a",
                        fontWeight: "600",
                        textDecoration: "none",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.25rem",
                      }}
                    >
                      🌐 {channel.website}
                    </a>
                  </div>
                )}
                {channel.contact && (
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ color: "#166534", fontWeight: "500" }}>Contact:</span>
                    <a
                      href={`tel:${channel.contact}`}
                      style={{
                        color: "#16a34a",
                        fontWeight: "600",
                        textDecoration: "none",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.25rem",
                      }}
                    >
                      📞 {channel.contact}
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Additional Actions */}
          <div
            style={{
              background: "white",
              borderRadius: "1rem",
              padding: "1.5rem",
              border: "2px solid #16a34a",
              boxShadow: "0 4px 6px rgba(22, 163, 74, 0.1)",
              marginTop: "1.5rem",
              textAlign: "center",
            }}
          >
            <h3
              style={{
                fontSize: "1.3rem",
                fontWeight: "600",
                margin: "0 0 1rem 0",
                color: "#14532d",
              }}
            >
              Quick Actions
            </h3>
            <div
              style={{
                display: "flex",
                gap: "1rem",
                justifyContent: "center",
                flexWrap: "wrap",
              }}
            >
              <button
                style={{
                  background: "rgba(22, 163, 74, 0.1)",
                  color: "#16a34a",
                  border: "2px solid #16a34a",
                  padding: "0.75rem 1.5rem",
                  borderRadius: "0.75rem",
                  fontSize: "0.9rem",
                  cursor: "pointer",
                  fontWeight: "600",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                📺 Program Schedule
              </button>
              <button
                style={{
                  background: "rgba(22, 163, 74, 0.1)",
                  color: "#16a34a",
                  border: "2px solid #16a34a",
                  padding: "0.75rem 1.5rem",
                  borderRadius: "0.75rem",
                  fontSize: "0.9rem",
                  cursor: "pointer",
                  fontWeight: "600",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                🔔 Set Reminder
              </button>
              <button
                style={{
                  background: "rgba(22, 163, 74, 0.1)",
                  color: "#16a34a",
                  border: "2px solid #16a34a",
                  padding: "0.75rem 1.5rem",
                  borderRadius: "0.75rem",
                  fontSize: "0.9rem",
                  cursor: "pointer",
                  fontWeight: "600",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                📤 Share Channel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ChannelDetailPage
