"use client"

import { useState, useEffect } from "react"
import { Bar, BarChart, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from "recharts"

const categories = ["drama", "movie", "sports", "news", "cartoon", "music"]

const icons = {
  drama: "🎭",
  movie: "🎬",
  sports: "⚽",
  news: "📰",
  cartoon: "🎨",
  music: "🎵",
}

const colors = {
  drama: "#e11d48",
  movie: "#7c3aed",
  sports: "#059669",
  news: "#dc2626",
  cartoon: "#f59e0b",
  music: "#8b5cf6",
}

const getCategoryIcon = (category) => {
  return icons[category] || "📺"
}

const getCategoryColor = (category) => {
  return colors[category] || "#6b7280"
}

// Custom Tooltip Component
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div
        style={{
          backgroundColor: "white",
          padding: "10px",
          border: "1px solid #ccc",
          borderRadius: "5px",
          boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
        }}
      >
        <p style={{ margin: 0, fontWeight: "bold" }}>{label}</p>
        <p style={{ margin: 0, color: "#16a34a" }}>{`Subscribers: ${payload[0].value}M`}</p>
      </div>
    )
  }
  return null
}

const ChannelDetailModal = ({ channel, onClose }) => {
  if (!channel) return null

  const socialLinks = [
    { name: "YouTube", url: channel.youtubeLink, icon: "🎥", color: "#FF0000" },
    { name: "Instagram", url: channel.instagram, icon: "📷", color: "#E4405F" },
    { name: "Facebook", url: channel.facebook, icon: "👥", color: "#1877F2" },
    { name: "Website", url: channel.website, icon: "🌐", color: "#16a34a" },
  ]

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: "1rem",
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: "white",
          borderRadius: "1rem",
          padding: "2rem",
          maxWidth: "600px",
          width: "100%",
          maxHeight: "90vh",
          overflowY: "auto",
          position: "relative",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "1rem",
            right: "1rem",
            background: "none",
            border: "none",
            fontSize: "1.5rem",
            cursor: "pointer",
            color: "#6b7280",
          }}
        >
          ✕
        </button>

        {/* Channel Header */}
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
          <div
            style={{
              width: "80px",
              height: "80px",
              borderRadius: "1rem",
              overflow: "hidden",
              border: "3px solid #86efac",
              flexShrink: 0,
            }}
          >
            <img
              src={
                channel.image ||
                `/placeholder.svg?height=80&width=80&query=${encodeURIComponent(channel.name + " TV channel logo") || "/placeholder.svg"}`
              }
              alt={`${channel.name} logo`}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
              onError={(e) => {
                const target = e.target
                target.style.display = "none"
                const fallback = target.nextElementSibling
                if (fallback) fallback.style.display = "flex"
              }}
            />
            <div
              style={{
                width: "100%",
                height: "100%",
                backgroundColor: getCategoryColor(channel.category),
                color: "white",
                fontWeight: "bold",
                fontSize: "1rem",
                display: "none",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                borderRadius: "0.75rem",
              }}
            >
              {channel.name
                .split(" ")
                .map((word) => word[0])
                .join("")
                .substring(0, 3)}
            </div>
          </div>
          <div>
            <h2 style={{ margin: "0 0 0.5rem 0", color: "#166534", fontSize: "1.5rem", fontWeight: "bold" }}>
              {channel.name}
            </h2>
            <span
              style={{
                padding: "0.25rem 0.75rem",
                borderRadius: "9999px",
                color: "white",
                fontSize: "0.875rem",
                fontWeight: "500",
                backgroundColor: getCategoryColor(channel.category),
                display: "inline-flex",
                alignItems: "center",
                gap: "0.25rem",
              }}
            >
              <span>{getCategoryIcon(channel.category)}</span>
              {channel.category.charAt(0).toUpperCase() + channel.category.slice(1)}
            </span>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
          <div style={{ textAlign: "center", padding: "1rem", backgroundColor: "#f0fdf4", borderRadius: "0.5rem" }}>
            <div style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#16a34a" }}>{channel.subscribers}</div>
            <div style={{ fontSize: "0.875rem", color: "#6b7280" }}>Subscribers</div>
          </div>
          <div style={{ textAlign: "center", padding: "1rem", backgroundColor: "#f0fdf4", borderRadius: "0.5rem" }}>
            <div style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#16a34a" }}>{channel.views}</div>
            <div style={{ fontSize: "0.875rem", color: "#6b7280" }}>Views</div>
          </div>
        </div>

        {/* Description */}
        {channel.description && (
          <div style={{ marginBottom: "1.5rem" }}>
            <h3 style={{ margin: "0 0 0.5rem 0", color: "#166534", fontSize: "1.125rem", fontWeight: "600" }}>
              Description
            </h3>
            <p style={{ margin: 0, color: "#6b7280", lineHeight: "1.6" }}>{channel.description}</p>
          </div>
        )}

        {/* Social Links */}
        <div>
          <h3 style={{ margin: "0 0 1rem 0", color: "#166534", fontSize: "1.125rem", fontWeight: "600" }}>
            Links & Social Media
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "0.75rem" }}>
            {socialLinks.map(
              (link) =>
                link.url && (
                  <a
                    key={link.name}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      padding: "0.75rem",
                      backgroundColor: link.color,
                      color: "white",
                      textDecoration: "none",
                      borderRadius: "0.5rem",
                      fontSize: "0.875rem",
                      fontWeight: "500",
                      transition: "opacity 0.2s",
                    }}
                    onMouseOver={(e) => (e.target.style.opacity = "0.9")}
                    onMouseOut={(e) => (e.target.style.opacity = "1")}
                  >
                    <span style={{ fontSize: "1.25rem" }}>{link.icon}</span>
                    {link.name}
                  </a>
                ),
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ChannelsPage({ goToHome }) {
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [channels, setChannels] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedChannel, setSelectedChannel] = useState(null)

  const handleBackToHome = () => {
    if (typeof goToHome === "function") {
      try {
        goToHome()
        return
      } catch (e) {
        console.error("goToHome handler threw:", e)
      }
    }
    window.location.href = "/"
  }

  // Load CSV data
  useEffect(() => {
    const loadChannelsFromCSV = async () => {
      try {
        const response = await fetch(
          "/data/Channels.csv",
        )
        const csvText = await response.text()

        const parseCSV = (text) => {
          const lines = text.trim().split("\n")
          const headers = lines[0].split(",").map((h) => h.trim().replace(/"/g, ""))

          const data = []
          for (let i = 1; i < lines.length; i++) {
            const line = lines[i]
            const values = []
            let current = ""
            let inQuotes = false

            for (let j = 0; j < line.length; j++) {
              const char = line[j]

              if (char === '"') {
                inQuotes = !inQuotes
              } else if (char === "," && !inQuotes) {
                values.push(current.trim().replace(/"/g, ""))
                current = ""
              } else {
                current += char
              }
            }
            values.push(current.trim().replace(/"/g, ""))

            const obj = {}
            headers.forEach((header, index) => {
              obj[header] = values[index] || ""
            })

            const mappedChannel = {
              name: obj["Channel"] || "",
              category: obj["Category"]
                ? obj["Category"]
                    .toLowerCase()
                    .replace(/\s+channels?/i, "")
                    .replace(/\s+tv/i, "")
                    .replace(/\s+shows?/i, "")
                    .trim()
                : "undefined",
              description: obj["Description"] || "",
              subscribers: obj["Subscribers"] || "",
              subscribersNum:
                Number.parseFloat(obj["Subscribers"]?.replace(/[^\d.]/g, "") || "0") *
                (obj["Subscribers"]?.includes("M") ? 1000000 : obj["Subscribers"]?.includes("K") ? 1000 : 1),
              views: obj["Views"] || "",
              youtubeLink: obj["Youtube Links"] || "",
              instagram: obj["Instagram"] || "",
              website: obj["Website"] || "",
              facebook: obj["Facebook"] || "",
              image: obj["Images"] || "",
            }

            data.push(mappedChannel)
          }

          return data
        }

        const channelsData = parseCSV(csvText)
        console.log("All categories found in CSV:", [...new Set(channelsData.map((ch) => ch.category))])
        console.log(
          "Drama channels found:",
          channelsData.filter((ch) => ch.category.includes("drama")),
        )

        const filteredChannels = channelsData.filter((channel) => categories.includes(channel.category))
        console.log("Loaded channels:", filteredChannels)
        console.log(
          "Channels by category:",
          categories.map((cat) => ({
            category: cat,
            count: filteredChannels.filter((ch) => ch.category === cat).length,
          })),
        )

        setChannels(filteredChannels)
        setLoading(false)
      } catch (error) {
        console.error("Error loading channels:", error)
        setLoading(false)
      }
    }

    loadChannelsFromCSV()
  }, [])

  const filteredChannels = channels.filter(
    (channel) =>
      channel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      channel.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      channel.description.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const chartData =
    selectedCategory === "all"
      ? categories.map((category) => {
          const categoryChannels = filteredChannels.filter((channel) => channel.category === category)
          const totalSubscribers = categoryChannels.reduce((sum, channel) => sum + channel.subscribersNum, 0)
          return {
            name: category.charAt(0).toUpperCase() + category.slice(1),
            subscribers: totalSubscribers / 1000000,
            color: getCategoryColor(category),
          }
        })
      : filteredChannels
          .filter((channel) => channel.category === selectedCategory)
          .sort((a, b) => b.subscribersNum - a.subscribersNum)
          .slice(0, 10) // Show top 10 channels
          .map((channel) => ({
            name: channel.name,
            subscribers: channel.subscribersNum / 1000000,
            color: getCategoryColor(channel.category),
          }))

  // Download CSV function
  const downloadCSV = () => {
    const headers = [
      "Channel",
      "Category",
      "Subscribers",
      "Views",
      "Youtube Links",
      "Description",
      "Instagram",
      "Website",
      "Facebook",
      "Images",
    ]
    const csvContent = [
      headers.join(","),
      ...channels.map((channel) =>
        [
          `"${channel.name}"`,
          channel.category,
          channel.subscribers,
          channel.views,
          channel.youtubeLink,
          `"${channel.description}"`,
          channel.instagram,
          channel.website,
          channel.facebook,
          channel.image,
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", "channels_data.csv")
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 50%, #f0fdfa 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>📺</div>
          <div style={{ fontSize: "1.5rem", fontWeight: "600", color: "#166534" }}>Loading Channels...</div>
        </div>
      </div>
    )
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 50%, #f0fdfa 100%)",
      }}
    >
      {/* Header */}
      <div
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.8)",
          backdropFilter: "blur(8px)",
          borderBottom: "1px solid #bbf7d0",
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}
      >
        <div
          style={{
            maxWidth: "1280px",
            margin: "0 auto",
            padding: "1rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <button
              style={{
                padding: "0.5rem 1rem",
                border: "1px solid #22c55e",
                backgroundColor: "transparent",
                color: "#16a34a",
                borderRadius: "0.375rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                fontSize: "0.875rem",
              }}
              onClick={handleBackToHome}
              onMouseOver={(e) => (e.target.style.backgroundColor = "#f0fdf4")}
              onMouseOut={(e) => (e.target.style.backgroundColor = "transparent")}
            >
              ← Back to Home
            </button>
            <h1 style={{ fontSize: "1.875rem", fontWeight: "bold", color: "#166534", margin: 0 }}>TV Channels</h1>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <div style={{ position: "relative" }}>
              <input
                type="text"
                placeholder="Search channels..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  padding: "0.5rem 1rem 0.5rem 2.5rem",
                  border: "1px solid #86efac",
                  borderRadius: "0.375rem",
                  fontSize: "0.875rem",
                  width: "250px",
                  outline: "none",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#22c55e")}
                onBlur={(e) => (e.target.style.borderColor = "#86efac")}
              />
              <span
                style={{
                  position: "absolute",
                  left: "0.75rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#6b7280",
                  fontSize: "1rem",
                }}
              >
                🔍
              </span>
            </div>
            <button
              onClick={downloadCSV}
              style={{
                padding: "0.5rem 1rem",
                backgroundColor: "#16a34a",
                color: "white",
                border: "none",
                borderRadius: "0.375rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                fontSize: "0.875rem",
              }}
              onMouseOver={(e) => (e.target.style.backgroundColor = "#15803d")}
              onMouseOut={(e) => (e.target.style.backgroundColor = "#16a34a")}
            >
              ⬇ Download CSV
            </button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "2rem 1rem" }}>
        {searchTerm && (
          <div style={{ marginBottom: "1rem", color: "#6b7280", fontSize: "0.875rem" }}>
            Found {filteredChannels.length} channel{filteredChannels.length !== 1 ? "s" : ""} matching "{searchTerm}"
          </div>
        )}

        {/* Channels Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: "1.5rem",
            marginBottom: "3rem",
          }}
        >
          {filteredChannels.map((channel, index) => (
            <div
              key={index}
              style={{
                backgroundColor: "white",
                border: "2px solid #bbf7d0",
                borderRadius: "0.5rem",
                padding: "1.5rem",
                boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
                transition: "all 0.3s ease",
                cursor: "pointer",
              }}
              onClick={() => setSelectedChannel(channel)}
              onMouseOver={(e) => {
                e.currentTarget.style.boxShadow = "0 10px 25px rgba(0, 0, 0, 0.15)"
                e.currentTarget.style.borderColor = "#22c55e"
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.boxShadow = "0 1px 3px rgba(0, 0, 0, 0.1)"
                e.currentTarget.style.borderColor = "#bbf7d0"
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem" }}>
                {/* Channel Logo */}
                <div
                  style={{
                    width: "64px",
                    height: "64px",
                    borderRadius: "0.5rem",
                    overflow: "hidden",
                    border: "2px solid #86efac",
                    flexShrink: 0,
                  }}
                >
                  <img
                    src={
                      channel.image ||
                      `/placeholder.svg?height=80&width=80&query=${encodeURIComponent(channel.name + " TV channel logo") || "/placeholder.svg"}`
                    }
                    alt={`${channel.name} logo`}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    onError={(e) => {
                      const target = e.target
                      target.style.display = "none"
                      const fallback = target.nextElementSibling
                      if (fallback) fallback.style.display = "flex"
                    }}
                  />
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      backgroundColor: getCategoryColor(channel.category),
                      color: "white",
                      fontWeight: "bold",
                      fontSize: "0.875rem",
                      display: "none",
                      alignItems: "center",
                      justifyContent: "center",
                      textAlign: "center",
                      lineHeight: "1.2",
                      borderRadius: "0.375rem",
                    }}
                  >
                    {channel.name
                      .split(" ")
                      .map((word) => word[0])
                      .join("")
                      .substring(0, 3)}
                  </div>
                </div>

                {/* Channel Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3
                    style={{
                      fontWeight: "600",
                      color: "#166534",
                      fontSize: "1.125rem",
                      marginBottom: "0.5rem",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      margin: "0 0 0.5rem 0",
                    }}
                  >
                    {channel.name}
                  </h3>

                  {/* Category Badge */}
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
                    <span
                      style={{
                        padding: "0.25rem 0.75rem",
                        borderRadius: "9999px",
                        color: "white",
                        fontSize: "0.875rem",
                        fontWeight: "500",
                        backgroundColor: getCategoryColor(channel.category),
                        display: "flex",
                        alignItems: "center",
                        gap: "0.25rem",
                      }}
                    >
                      <span>{getCategoryIcon(channel.category)}</span>
                      {channel.category.charAt(0).toUpperCase() + channel.category.slice(1)}
                    </span>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#15803d" }}>
                      <span style={{ fontSize: "1.25rem", fontWeight: "bold" }}>{channel.subscribers}</span>
                      <span style={{ fontSize: "0.75rem", color: "#16a34a" }}>subscribers</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#059669" }}>
                      <span style={{ fontSize: "1rem", fontWeight: "600" }}>{channel.views}</span>
                      <span style={{ fontSize: "0.75rem", color: "#16a34a" }}>views</span>
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "#6b7280", marginTop: "0.25rem" }}>
                      Click to view details
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Chart Section */}
        <div
          style={{
            backgroundColor: "white",
            border: "2px solid #bbf7d0",
            borderRadius: "0.5rem",
            padding: "1.5rem",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "1.5rem",
            }}
          >
            <div>
              <h2
                style={{
                  color: "#166534",
                  fontSize: "1.5rem",
                  fontWeight: "bold",
                  margin: "0 0 0.5rem 0",
                }}
              >
                {selectedCategory === "all"
                  ? "Subscribers by Category"
                  : `Top Channels in ${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)}`}
              </h2>
              <p
                style={{
                  color: "#6b7280",
                  fontSize: "0.875rem",
                  margin: 0,
                }}
              >
                {selectedCategory === "all"
                  ? "Channel subscribers distribution across categories"
                  : `Top 10 channels performance in ${selectedCategory} category`}
              </p>
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{
                width: "200px",
                padding: "0.5rem",
                border: "1px solid #86efac",
                borderRadius: "0.375rem",
                fontSize: "0.875rem",
              }}
            >
              <option value="all">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {getCategoryIcon(category)} {category.charAt(0).toUpperCase() + category.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div style={{ height: "400px", width: "100%" }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d1fae5" />
                <XAxis
                  dataKey="name"
                  stroke="#166534"
                  fontSize={12}
                  angle={selectedCategory !== "all" ? -45 : 0}
                  textAnchor={selectedCategory !== "all" ? "end" : "middle"}
                  height={selectedCategory !== "all" ? 80 : 60}
                />
                <YAxis
                  stroke="#166534"
                  fontSize={12}
                  label={{ value: "Subscribers (M)", angle: -90, position: "insideLeft" }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="subscribers" fill="#16a34a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {selectedCategory !== "all" && chartData.length > 0 && (
            <div
              style={{
                marginTop: "1rem",
                padding: "1rem",
                backgroundColor: "#f0fdf4",
                borderRadius: "0.5rem",
                border: "1px solid #bbf7d0",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <span style={{ color: "#166534", fontWeight: "600" }}>🏆 Top Channel:</span>
                <span style={{ color: "#15803d", fontWeight: "bold" }}>{chartData[0].name}</span>
                <span style={{ color: "#16a34a" }}>with {chartData[0].subscribers.toFixed(1)}M subscribers</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <ChannelDetailModal channel={selectedChannel} onClose={() => setSelectedChannel(null)} />
    </div>
  )
}
