"use client"
import { useState, useEffect } from "react"

const NewsPage = ({ goBack }) => {
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState("top-stories")
  const [newsData, setNewsData] = useState([])
  const [error, setError] = useState(null)

  // Fetch real news data from ReviewIt.pk
  useEffect(() => {
    const fetchNews = async () => {
      setLoading(true)
      setError(null)

      try {
        const response = await fetch("/api/news")
        if (!response.ok) {
          throw new Error("Failed to fetch news")
        }

        const data = await response.json()
        setNewsData(data)
      } catch (err) {
        console.error("Error fetching news:", err)
        setError("Failed to load news. Please try again later.")

        // Fallback to basic data structure
        setNewsData({
          "top-stories": [],
          latest: [],
          "editors-picks": [],
        })
      } finally {
        setLoading(false)
      }
    }

    fetchNews()

    // Refresh news every 10 minutes
    const interval = setInterval(fetchNews, 10 * 60 * 1000)

    return () => clearInterval(interval)
  }, [])

  const getCurrentNews = () => {
    return newsData[selectedCategory] || []
  }

  const getTopThreeNews = () => {
    return newsData["top-stories"]?.slice(0, 3) || []
  }

  const categories = [
    { key: "top-stories", title: "Top Stories", icon: "🔥", color: "#dc2626" },
    { key: "latest", title: "Latest News", icon: "⚡", color: "#3b82f6" },
    { key: "editors-picks", title: "Editor's Picks", icon: "⭐", color: "#10b981" },
  ]

  // Loading component
  if (loading) {
    return (
      <div
        style={{
          background: "#f9fafb",
          minHeight: "100vh",
          color: "#111827",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: "60px",
              height: "60px",
              border: "4px solid rgba(16, 185, 129, 0.2)",
              borderTop: "4px solid #10b981",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              margin: "0 auto 1rem",
            }}
          />
          <h2 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>📰 Loading Latest News</h2>
          <p style={{ color: "#065f46" }}>Fetching top stories from ReviewIt.pk...</p>
        </div>
        <style jsx>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    )
  }

  return (
    <div
      style={{
        background: "#ffffff",
        minHeight: "100vh",
        color: "#111827",
      }}
    >
      {/* Header */}
      <div
        style={{
          background: "rgba(16, 185, 129, 0.08)",
          padding: "2rem",
          borderBottom: "1px solid rgba(16, 185, 129, 0.25)",
        }}
      >
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.75rem",
              marginBottom: "1.25rem",
            }}
          >
            <div style={{ minWidth: "140px", display: "flex", justifyContent: "flex-start" }}>
              <button
              onClick={goBack}
              style={{
                background: "rgba(16, 185, 129, 0.1)",
                border: "1px solid rgba(16, 185, 129, 0.4)",
                color: "#065f46",
                padding: "0.65rem 1.25rem",
                borderRadius: "0.6rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.6rem",
                fontSize: "1.05rem",
                fontWeight: 700,
                transition: "all 0.25s ease",
                boxShadow: "0 2px 8px rgba(16,185,129,0.15)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateX(-4px)";
                e.currentTarget.style.background = "rgba(16, 185, 129, 0.2)";
                e.currentTarget.style.boxShadow = "0 6px 14px rgba(16,185,129,0.25)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateX(0)";
                e.currentTarget.style.background = "rgba(16, 185, 129, 0.1)";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(16,185,129,0.15)";
              }}
            >
              ← Back
              </button>
            </div>
            <div style={{ flex: 1, textAlign: "center" }}>
              <h1 style={{ fontSize: "2.1rem", fontWeight: "800", margin: 0, color: "#065f46" }}>
                Top News of Pakistan Cinema Industry
              </h1>
            </div>
            <div style={{ minWidth: "140px" }} />
          </div>
          {/* Header subtext (optional error) */}
          {error && (
            <div style={{ marginTop: "0.75rem", color: "#dc2626", fontSize: "0.95rem" }}>⚠️ {error}</div>
          )}
        </div>
      </div>

      {/* Top 3 News Section */}
      <div style={{ padding: "3rem 2rem", background: "rgba(16, 185, 129, 0.06)" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "3rem" }}>
            <h2 style={{ fontSize: "2.2rem", fontWeight: "800", marginBottom: "1rem", color: "#065f46" }}>
              🔥 Top 5 News — Pakistan Cinema
            </h2>
            <p style={{ color: "#065f46", fontSize: "1.1rem" }}>
              Latest updates, box office, film announcements, and celebrity buzz from Pakistan's cinema industry
            </p>
          </div>

          {/* Show message if no news available */}
          {getTopThreeNews().length === 0 ? (
            <div style={{ textAlign: "center", padding: "3rem", color: "#9ca3af" }}>
              <h3 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>📰 News Loading...</h3>
              <p>We're fetching the latest news from ReviewIt.pk. Please check back in a moment.</p>
            </div>
          ) : (
            /* Top 3 News Grid */
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))",
                gap: "2rem",
                marginBottom: "4rem",
              }}
            >
              {getTopThreeNews().map((news, index) => (
                <div
                  key={news.id}
                  style={{
                    background: "#ffffff",
                    borderRadius: "1rem",
                    overflow: "hidden",
                    border: "1px solid rgba(16, 185, 129, 0.2)",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    position: "relative",
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.transform = "translateY(-8px)"
                    e.currentTarget.style.boxShadow = "0 12px 30px rgba(16, 185, 129, 0.2)"
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = "translateY(0)"
                    e.currentTarget.style.boxShadow = "none"
                  }}
                >
                  {/* Priority Badge */}
                  <div
                    style={{
                      position: "absolute",
                      top: "1rem",
                      left: "1rem",
                      background: index === 0 ? "#dc2626" : index === 1 ? "#f59e0b" : "#10b981",
                      color: "white",
                      padding: "0.5rem 1rem",
                      borderRadius: "2rem",
                      fontSize: "0.8rem",
                      fontWeight: "600",
                      zIndex: 2,
                    }}
                  >
                    #{index + 1} {index === 0 ? "LATEST" : "TOP STORY"}
                  </div>
                  {/* Live Badge */}
                  {news.isLive && (
                    <div
                      style={{
                        position: "absolute",
                        top: "1rem",
                        right: "1rem",
                        background: "#dc2626",
                        color: "white",
                        padding: "0.25rem 0.75rem",
                        borderRadius: "1rem",
                        fontSize: "0.7rem",
                        fontWeight: "600",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.25rem",
                        zIndex: 2,
                      }}
                    >
                      <div
                        style={{
                          width: "6px",
                          height: "6px",
                          background: "white",
                          borderRadius: "50%",
                          animation: "pulse 2s infinite",
                        }}
                      />
                      LIVE
                    </div>
                  )}
                  {/* News Image */}
                  <div
                    style={{
                      height: "250px",
                      background: `url('${news.image}')`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                      position: "relative",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        bottom: "0",
                        left: "0",
                        right: "0",
                        background: "linear-gradient(transparent, rgba(255, 255, 255, 0.95))",
                        padding: "3rem 1.5rem 1.5rem",
                      }}
                    >
                      <div
                        style={{
                          background: "rgba(16, 185, 129, 0.15)",
                          color: "#10b981",
                          padding: "0.25rem 0.75rem",
                          borderRadius: "1rem",
                          fontSize: "0.7rem",
                          fontWeight: "600",
                          display: "inline-block",
                          marginBottom: "0.5rem",
                        }}
                      >
                        {news.category}
                      </div>
                    </div>
                  </div>
                  {/* News Content */}
                  <div style={{ padding: "1.5rem" }}>
                    <h3
                      style={{
                        fontSize: "1.3rem",
                        fontWeight: "600",
                        lineHeight: "1.4",
                        marginBottom: "1rem",
                        color: "#111827",
                      }}
                    >
                      {news.title}
                    </h3>
                    <p
                      style={{
                        color: "#374151",
                        fontSize: "0.95rem",
                        lineHeight: "1.6",
                        marginBottom: "1rem",
                      }}
                    >
                      {news.summary}
                    </p>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        fontSize: "0.8rem",
                        color: "#6b7280",
                      }}
                    >
                      <span>{news.source}</span>
                      <span>{news.timestamp}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Category Navigation */}
      <div style={{ padding: "2rem", background: "rgba(16, 185, 129, 0.06)" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div
            style={{
              display: "flex",
              gap: "1rem",
              justifyContent: "center",
              marginBottom: "2rem",
            }}
          >
            {categories.map((category) => (
              <button
                key={category.key}
                onClick={() => setSelectedCategory(category.key)}
                style={{
                  background: selectedCategory === category.key ? "#10b981" : "rgba(16, 185, 129, 0.1)",
                  border: `${selectedCategory === category.key ? "2px solid #10b981" : "2px solid rgba(16, 185, 129, 0.3)"}`,
                  color: selectedCategory === category.key ? "white" : "#065f46",
                  padding: "1rem 2rem",
                  borderRadius: "2rem",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontWeight: selectedCategory === category.key ? "600" : "400",
                  fontSize: "1rem",
                  transition: "all 0.3s ease",
                }}
              >
                <span style={{ fontSize: "1.2rem" }}>{category.icon}</span>
                {category.title}
              </button>
            ))}
          </div>
          {/* Additional News */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "1.5rem",
            }}
          >
            {getCurrentNews().map((news) => (
              <div
                key={news.id}
                style={{
                  background: "#ffffff",
                  borderRadius: "0.5rem",
                  padding: "1.5rem",
                  border: "1px solid rgba(16, 185, 129, 0.2)",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = "#f0fdf4"
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = "#ffffff"
                }}
              >
                <div style={{ display: "flex", gap: "1rem" }}>
                  <div
                    style={{
                      width: "100px",
                      height: "80px",
                      background: `url('${news.image}')`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                      borderRadius: "0.5rem",
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        background: "rgba(16, 185, 129, 0.15)",
                        color: "#10b981",
                        padding: "0.125rem 0.5rem",
                        borderRadius: "0.75rem",
                        fontSize: "0.7rem",
                        fontWeight: "600",
                        display: "inline-block",
                        marginBottom: "0.5rem",
                      }}
                    >
                      {news.category}
                    </div>
                    <h4
                      style={{
                        fontSize: "1rem",
                        fontWeight: "600",
                        lineHeight: "1.3",
                        marginBottom: "0.5rem",
                        color: "#111827",
                      }}
                    >
                      {news.title}
                    </h4>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        fontSize: "0.7rem",
                        color: "#6b7280",
                      }}
                    >
                      <span>{news.source}</span>
                      <span>{news.timestamp}</span>
                    </div>
                    {news.author && (
                      <div style={{ fontSize: "0.7rem", color: "#065f46", marginTop: "0.25rem" }}>By {news.author}</div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ padding: "2rem", background: "rgba(16, 185, 129, 0.08)", textAlign: "center" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <p style={{ color: "#065f46", fontSize: "0.9rem", marginBottom: "1rem" }}>
            Top news from Pakistan's Cinema industry • Updated every 10 minutes
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: "2rem", flexWrap: "wrap" }}>
            <a href="#" style={{ color: "#10b981", textDecoration: "none", fontSize: "0.9rem" }}>Lollywood News</a>
            <a href="#" style={{ color: "#10b981", textDecoration: "none", fontSize: "0.9rem" }}>Box Office</a>
            <a href="#" style={{ color: "#10b981", textDecoration: "none", fontSize: "0.9rem" }}>Celebrities</a>
            <a href="#" style={{ color: "#10b981", textDecoration: "none", fontSize: "0.9rem" }}>Film Reviews</a>
          </div>
        </div>
      </div>
      <style jsx>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  )
}

export default NewsPage
