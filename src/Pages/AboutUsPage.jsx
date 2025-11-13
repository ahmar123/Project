"use client"

const AboutUsPage = ({ goBack, goToHome }) => {
  return (
    <div
      style={{
        background: "linear-gradient(135deg, #ffffff 0%, #f0fdf4 30%, #dcfce7 60%, #16a34a 100%)",
        color: "#1f2937",
        minHeight: "100vh",
        padding: "2rem",
        position: "relative",
      }}
    >
      {/* Back Button */}
      <button
        onClick={goBack || (() => window.history.back())}
        style={{
          position: "absolute",
          top: "2rem",
          left: "2rem",
          background: "rgba(22, 163, 74, 0.1)",
          border: "2px solid rgba(22, 163, 74, 0.3)",
          color: "#16a34a",
          padding: "0.75rem 1.5rem",
          borderRadius: "50px",
          fontSize: "1rem",
          fontWeight: "600",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          transition: "all 0.3s ease",
          backdropFilter: "blur(10px)",
          boxShadow: "0 4px 15px rgba(22, 163, 74, 0.2)",
        }}
        onMouseEnter={(e) => {
          e.target.style.background = "rgba(22, 163, 74, 0.2)"
          e.target.style.borderColor = "#16a34a"
          e.target.style.transform = "translateY(-2px)"
          e.target.style.boxShadow = "0 6px 20px rgba(22, 163, 74, 0.3)"
        }}
        onMouseLeave={(e) => {
          e.target.style.background = "rgba(22, 163, 74, 0.1)"
          e.target.style.borderColor = "rgba(22, 163, 74, 0.3)"
          e.target.style.transform = "translateY(0)"
          e.target.style.boxShadow = "0 4px 15px rgba(22, 163, 74, 0.2)"
        }}
      >
        <span style={{ fontSize: "1.2rem" }}>←</span>
        Back
      </button>

      <div style={{ maxWidth: "1200px", margin: "0 auto", paddingTop: "4rem" }}>
        {/* Hero Header */}
        <div style={{ textAlign: "center", marginBottom: "4rem" }}>
          <div
            style={{
              display: "inline-block",
              background: "linear-gradient(135deg, #16a34a, #15803d)",
              color: "white",
              padding: "8px 20px",
              borderRadius: "25px",
              fontSize: "14px",
              fontWeight: "600",
              textTransform: "uppercase",
              letterSpacing: "1px",
              marginBottom: "2rem",
              boxShadow: "0 4px 15px rgba(22, 163, 74, 0.3)",
            }}
          >
            About PEAnalytics
          </div>
          <h1
            style={{
              fontSize: "4rem",
              fontWeight: "800",
              marginBottom: "1.5rem",
              background: "linear-gradient(135deg, #1f2937, #16a34a)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              textShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
            }}
          >
            About Us
          </h1>
          <p
            style={{
              maxWidth: "800px",
              margin: "0 auto",
              color: "#4b5563",
              fontSize: "1.3rem",
              lineHeight: "1.8",
              fontWeight: "300",
            }}
          >
            Welcome to Pakistan's premier entertainment platform—your one-stop destination for discovering, analyzing,
            and celebrating the best of Pakistani dramas and films.
          </p>
        </div>

        {/* Mission & Vision */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3rem", marginBottom: "5rem" }}>
          <div
            style={{
              background: "linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(240, 253, 244, 0.8))",
              padding: "3rem",
              borderRadius: "20px",
              border: "1px solid rgba(22, 163, 74, 0.2)",
              backdropFilter: "blur(10px)",
              boxShadow: "0 8px 32px rgba(22, 163, 74, 0.1)",
              transition: "transform 0.3s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-5px)"
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)"
            }}
          >
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🎯</div>
            <h2 style={{ fontSize: "1.8rem", fontWeight: "700", marginBottom: "1.5rem", color: "#16a34a" }}>
              Our Mission
            </h2>
            <p style={{ lineHeight: "1.8", color: "#4b5563", fontSize: "1.1rem" }}>
              To digitize and elevate the viewing experience for Pakistani audiences by providing an intuitive,
              data-rich platform that tracks ratings, trends, and casts of your favorite dramas and movies.
            </p>
          </div>
          <div
            style={{
              background: "linear-gradient(135deg, rgba(240, 253, 244, 0.8), rgba(255, 255, 255, 0.9))",
              padding: "3rem",
              borderRadius: "20px",
              border: "1px solid rgba(22, 163, 74, 0.2)",
              backdropFilter: "blur(10px)",
              boxShadow: "0 8px 32px rgba(22, 163, 74, 0.1)",
              transition: "transform 0.3s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-5px)"
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)"
            }}
          >
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🌍</div>
            <h2 style={{ fontSize: "1.8rem", fontWeight: "700", marginBottom: "1.5rem", color: "#16a34a" }}>
              Our Vision
            </h2>
            <p style={{ lineHeight: "1.8", color: "#4b5563", fontSize: "1.1rem" }}>
              To become the most trusted digital hub for Pakistani media insights, bridging the entertainment industry
              with fans worldwide—through transparency, analytics, and engagement.
            </p>
          </div>
        </div>

        {/* Features Section */}
        <div style={{ marginBottom: "5rem" }}>
          <h2
            style={{
              fontSize: "2.5rem",
              fontWeight: "700",
              marginBottom: "3rem",
              textAlign: "center",
              background: "linear-gradient(135deg, #1f2937, #16a34a)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            What Makes Us Unique?
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "2rem" }}>
            {[
              {
                title: "📊 Real-Time Analytics",
                desc: "Visualize top-rated dramas & movies with dynamic charts and real-time CSV-powered data.",
                color: "#16a34a",
              },
              {
                title: "🎥 Content Diversity",
                desc: "From classic hits to latest blockbusters, browse a rich catalog of Pakistani cinema & TV.",
                color: "#059669",
              },
              {
                title: "🌟 Celebrity Insights",
                desc: "Explore cast details, actor highlights, and rising stars—all in one dashboard.",
                color: "#15803d",
              },
              {
                title: "🤖 Smart Recommendations",
                desc: "Powered by real user behavior and ratings, our recommendation engine helps you discover movies and dramas you'll actually love—personalized just for you.",
                color: "#166534",
              },
            ].map((item, i) => (
              <div
                key={i}
                style={{
                  background: "linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(240, 253, 244, 0.8))",
                  padding: "2rem",
                  borderRadius: "20px",
                  color: "#374151",
                  border: `1px solid ${item.color}30`,
                  backdropFilter: "blur(10px)",
                  boxShadow: "0 8px 32px rgba(22, 163, 74, 0.1)",
                  transition: "all 0.3s ease",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-8px)"
                  e.currentTarget.style.boxShadow = `0 12px 40px ${item.color}40`
                  e.currentTarget.style.borderColor = item.color
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)"
                  e.currentTarget.style.boxShadow = "0 8px 32px rgba(22, 163, 74, 0.1)"
                  e.currentTarget.style.borderColor = `${item.color}30`
                }}
              >
                <h3
                  style={{
                    fontSize: "1.4rem",
                    fontWeight: "700",
                    marginBottom: "1rem",
                    color: item.color,
                  }}
                >
                  {item.title}
                </h3>
                <p style={{ fontSize: "1rem", lineHeight: "1.7" }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Meet the Team */}
        <div style={{ textAlign: "center", marginBottom: "5rem" }}>
          <h2
            style={{
              fontSize: "2.5rem",
              fontWeight: "700",
              marginBottom: "3rem",
              background: "linear-gradient(135deg, #1f2937, #16a34a)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Meet the Team
          </h2>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "2rem",
              flexWrap: "nowrap",
              overflowX: "auto",
            }}
          >
            {[
              { name: "Laiba Gull", role: "Lead Developer", emoji: "👩‍💻", color: "#16a34a" },
              { name: "Dirrah Asif", role: "UI/UX Designer", emoji: "👩‍🎨", color: "#059669" },
              { name: "Araiz Ahmad", role: "Backend Developer", emoji: "👨‍💻", color: "#15803d" },
              { name: "Ahmad Jalal", role: "Data Analyst", emoji: "👨‍📊", color: "#166534" },
            ].map((member, i) => (
              <div
                key={i}
                style={{
                  minWidth: "220px",
                  width: "220px",
                  background: "linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(240, 253, 244, 0.7))",
                  borderRadius: "25px",
                  padding: "1.5rem",
                  border: `1px solid ${member.color}40`,
                  backdropFilter: "blur(10px)",
                  boxShadow: "0 8px 32px rgba(22, 163, 74, 0.1)",
                  transition: "all 0.3s ease",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-10px) scale(1.02)"
                  e.currentTarget.style.boxShadow = `0 15px 40px ${member.color}60`
                  e.currentTarget.style.borderColor = member.color
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0) scale(1)"
                  e.currentTarget.style.boxShadow = "0 8px 32px rgba(22, 163, 74, 0.1)"
                  e.currentTarget.style.borderColor = `${member.color}40`
                }}
              >
                <div
                  style={{
                    width: "100px",
                    height: "100px",
                    margin: "0 auto",
                    background: `linear-gradient(135deg, ${member.color}, ${member.color}dd)`,
                    borderRadius: "50%",
                    marginBottom: "1rem",
                    border: `3px solid ${member.color}`,
                    boxShadow: `0 4px 20px ${member.color}60`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "2.5rem",
                  }}
                >
                  {member.emoji}
                </div>
                <h4
                  style={{
                    fontSize: "1.1rem",
                    fontWeight: "700",
                    marginBottom: "0.5rem",
                    color: "#1f2937",
                  }}
                >
                  {member.name}
                </h4>
                <p
                  style={{
                    fontSize: "0.9rem",
                    color: member.color,
                    fontWeight: "500",
                  }}
                >
                  {member.role}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Call to Action */}
        <div
          style={{
            textAlign: "center",
            padding: "3rem",
            background: "linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(240, 253, 244, 0.8))",
            borderRadius: "25px",
            border: "1px solid rgba(22, 163, 74, 0.3)",
            backdropFilter: "blur(10px)",
            boxShadow: "0 8px 32px rgba(22, 163, 74, 0.1)",
          }}
        >
          <h2
            style={{
              fontSize: "2.5rem",
              fontWeight: "700",
              marginBottom: "1.5rem",
              background: "linear-gradient(135deg, #1f2937, #16a34a)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Join the Movement
          </h2>
          <p
            style={{
              fontSize: "1.2rem",
              color: "#4b5563",
              marginBottom: "2.5rem",
              maxWidth: "600px",
              margin: "0 auto 2.5rem auto",
              lineHeight: "1.7",
            }}
          >
            We're on a mission to transform how Pakistani entertainment is consumed. Be part of the digital evolution!
          </p>
          <button
            onClick={goToHome || (() => (window.location.href = "/"))}
            style={{
              background: "linear-gradient(135deg, #16a34a, #15803d)",
              color: "white",
              border: "none",
              padding: "1rem 2.5rem",
              borderRadius: "50px",
              fontSize: "1.1rem",
              fontWeight: "600",
              cursor: "pointer",
              boxShadow: "0 4px 20px rgba(22, 163, 74, 0.4)",
              transition: "all 0.3s ease",
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = "translateY(-3px) scale(1.05)"
              e.target.style.boxShadow = "0 8px 30px rgba(22, 163, 74, 0.6)"
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = "translateY(0) scale(1)"
              e.target.style.boxShadow = "0 4px 20px rgba(22, 163, 74, 0.4)"
            }}
          >
            <span style={{ fontSize: "1.2rem" }}>🚀</span>
            Explore Platform
          </button>
        </div>
      </div>
    </div>
  )
}

export default AboutUsPage
