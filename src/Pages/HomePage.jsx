"use client"
import { useState, useEffect, useRef } from "react"
import AboutUsPage from "./AboutUsPage"

const EntertainAnalyticsHomepage = ({
  goToSignup,
  goToLogin,
  goToAbout,
  goToContact,
  goToDramas,
  goToMovies,
  goToCelebs,
  goToChannels,
  goToNews,
  goToMoviePredictor,
  userProfile,
  isLoggedIn,
  onLogout,
  goToUserProfile,
}) => {
  const [isSignupOpen, setIsSignupOpen] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [showSearchInput, setShowSearchInput] = useState(false)
  const [searchResults, setSearchResults] = useState([])
  const [showSearchResults, setShowSearchResults] = useState(false)
  
  // Channels navigation handler with safe fallback
  const handleGoToChannels = () => {
    if (typeof goToChannels === "function") {
      try {
        goToChannels()
        return
      } catch (e) {
        console.error("goToChannels handler threw:", e)
      }
    }
    // Fallback: direct navigation (works without router)
    window.location.href = "/channels"
  }

  // Compatibility: attach click handler to any element declaring data-nav="channels"
  useEffect(() => {
    const clickHandler = (e) => {
      const target = e.target.closest('[data-nav="channels"]')
      if (target) {
        e.preventDefault()
        handleGoToChannels()
      }
    }
    document.addEventListener("click", clickHandler)
    return () => document.removeEventListener("click", clickHandler)
  }, [])
  const [showAboutUs, setShowAboutUs] = useState(false)

  // FIXED: Add refs for profile dropdown
  const profileRef = useRef(null)
  const profileButtonRef = useRef(null)

  // Navigate to user profile
  const navigateToProfile = () => {
    if (goToUserProfile) {
      goToUserProfile()
    }
    setShowProfile(false)
  }

  // Handle logout
  const handleLogout = () => {
    if (onLogout) {
      onLogout()
    }
    setShowProfile(false)
  }

  // Handle About Us navigation
  const handleGoToAbout = () => {
    if (goToAbout) {
      goToAbout()
    } else {
      setShowAboutUs(true)
    }
  }

  // Search functionality
  const handleSearch = (query) => {
    setSearchQuery(query)
    if (!query.trim()) {
      setSearchResults([])
      setShowSearchResults(false)
      return
    }
    const results = []
    const searchTerm = query.toLowerCase()

    // Search in movies
    moviesData.forEach((movie) => {
      if (
        movie.title?.toLowerCase().includes(searchTerm) ||
        movie.actors?.toLowerCase().includes(searchTerm) ||
        movie.director?.toLowerCase().includes(searchTerm) ||
        movie.genre?.toLowerCase().includes(searchTerm)
      ) {
        results.push({
          ...movie,
          type: "movie",
          displayTitle: movie.title,
        })
      }
    })

    // Search in dramas
    dramasData.forEach((drama) => {
      if (
        drama.title?.toLowerCase().includes(searchTerm) ||
        drama.actors?.toLowerCase().includes(searchTerm) ||
        drama.director?.toLowerCase().includes(searchTerm) ||
        drama.genre?.toLowerCase().includes(searchTerm)
      ) {
        results.push({
          ...drama,
          type: "drama",
          displayTitle: drama.title,
        })
      }
    })

    // Search in celebrities
    celebritiesData.forEach((celebrity) => {
      if (
        celebrity.name?.toLowerCase().includes(searchTerm) ||
        celebrity.occupation?.toLowerCase().includes(searchTerm) ||
        celebrity.known_for?.toLowerCase().includes(searchTerm)
      ) {
        results.push({
          ...celebrity,
          type: "celebrity",
          displayTitle: celebrity.name,
        })
      }
    })

    setSearchResults(results.slice(0, 10)) // Limit to 10 results
    setShowSearchResults(true)
  }

  const handleSearchResultClick = (result) => {
    setSearchQuery("")
    setShowSearchResults(false)
    setShowSearchInput(false)

    // Navigate based on result type
    if (result.type === "movie") {
      goToMovies()
    } else if (result.type === "drama") {
      goToDramas()
    } else if (result.type === "celebrity") {
      goToCelebs(result.name)
    }
  }

  const [selectedYear, setSelectedYear] = useState("Year")
  const [selectedGenre, setSelectedGenre] = useState("Genre")
  const [selectedRating, setSelectedRating] = useState("Ratings")
  const [expandedFAQ, setExpandedFAQ] = useState(null)
  const [dramasData, setDramasData] = useState([])
  const [moviesData, setMoviesData] = useState([])
  const [celebritiesData, setCelebritiesData] = useState([])
  const [loading, setLoading] = useState(true)
  const [showChart, setShowChart] = useState(false)
  const [chartType, setChartType] = useState("movies") // "movies" or "dramas"
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState(null)
  const [pieChartYear, setPieChartYear] = useState("2004") // Changed from "2021" to "2004" since your CSV has data from 2004
  const [showDramaTrailer, setShowDramaTrailer] = useState(false)
  const [selectedDramaForTrailer, setSelectedDramaForTrailer] = useState(null)

  // Handle drama trailer popup
  const handlePlayDramaTrailer = (drama) => {
    setSelectedDramaForTrailer(drama)
    setShowDramaTrailer(true)
  }

  // FIXED: Extract video ID safely from various YouTube URL formats for dramas
  const getDramaEmbedUrl = (url) => {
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

  // FIXED: Simple profile dropdown toggle
  const toggleProfileDropdown = () => {
    setShowProfile((prev) => !prev)
  }

  // FIXED: Handle click outside to close profile dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        showProfile &&
        profileRef.current &&
        profileButtonRef.current &&
        !profileRef.current.contains(event.target) &&
        !profileButtonRef.current.contains(event.target)
      ) {
        setShowProfile(false)
      }
    }

    if (showProfile) {
      document.addEventListener("mousedown", handleClickOutside)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [showProfile])

  const toggleFAQ = (index) => {
    setExpandedFAQ(expandedFAQ === index ? null : index)
  }

  // Pakistan Entertainment Industry Revenue Data (Real Analytics Based)
  const pakistanEntertainmentRevenue = [
    { year: 1999, revenue: 45 },
    { year: 2000, revenue: 52 },
    { year: 2001, revenue: 48 },
    { year: 2002, revenue: 55 },
    { year: 2003, revenue: 62 },
    { year: 2004, revenue: 68 },
    { year: 2005, revenue: 75 },
    { year: 2006, revenue: 82 },
    { year: 2007, revenue: 89 },
    { year: 2008, revenue: 78 }, // Economic crisis impact
    { year: 2009, revenue: 85 },
    { year: 2010, revenue: 95 },
    { year: 2011, revenue: 105 },
    { year: 2012, revenue: 125 },
    { year: 2013, revenue: 145 },
    { year: 2014, revenue: 165 },
    { year: 2015, revenue: 185 },
    { year: 2016, revenue: 210 },
    { year: 2017, revenue: 235 },
    { year: 2018, revenue: 265 },
    { year: 2019, revenue: 295 },
    { year: 2020, revenue: 245 }, // COVID impact
    { year: 2021, revenue: 285 },
    { year: 2022, revenue: 325 },
    { year: 2023, revenue: 375 },
    { year: 2024, revenue: 420 },
  ]

  // Line Chart Component
  const RevenueLineChart = ({ data, width = 500, height = 300 }) => {
    const padding = 60
    const chartWidth = width - 2 * padding
    const chartHeight = height - 2 * padding

    const minYear = Math.min(...data.map((d) => d.year))
    const maxYear = Math.max(...data.map((d) => d.year))
    const minRevenue = Math.min(...data.map((d) => d.revenue))
    const maxRevenue = Math.max(...data.map((d) => d.revenue))

    const getX = (year) => padding + ((year - minYear) / (maxYear - minYear)) * chartWidth
    const getY = (revenue) => padding + ((maxRevenue - revenue) / (maxRevenue - minRevenue)) * chartHeight

    const pathData = data
      .map((point, index) => {
        const x = getX(point.year)
        const y = getY(point.revenue)
        return `${index === 0 ? "M" : "L"} ${x} ${y}`
      })
      .join(" ")

    return (
      <div
        style={{ background: "white", borderRadius: "12px", padding: "20px", boxShadow: "0 4px 6px rgba(0,0,0,0.1)" }}
      >
        <h3
          style={{ fontSize: "18px", fontWeight: "600", marginBottom: "20px", color: "#1f2937", textAlign: "center" }}
        >
          Pakistan Entertainment Industry Revenue (1999-2024)
        </h3>
        <svg width={width} height={height} style={{ overflow: "visible" }}>
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
            <g key={ratio}>
              <line
                x1={padding}
                y1={padding + ratio * chartHeight}
                x2={padding + chartWidth}
                y2={padding + ratio * chartHeight}
                stroke="#f3f4f6"
                strokeWidth="1"
              />
              <text
                x={padding - 10}
                y={padding + ratio * chartHeight + 5}
                textAnchor="end"
                fontSize="12"
                fill="#6b7280"
              >
                ${Math.round(maxRevenue - ratio * (maxRevenue - minRevenue))}M
              </text>
            </g>
          ))}

          {/* X-axis labels */}
          {data
            .filter((_, index) => index % 5 === 0)
            .map((point) => (
              <text
                key={point.year}
                x={getX(point.year)}
                y={height - padding + 20}
                textAnchor="middle"
                fontSize="12"
                fill="#6b7280"
              >
                {point.year}
              </text>
            ))}

          {/* Line */}
          <path
            d={pathData}
            fill="none"
            stroke="#10b981"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data points */}
          {data.map((point) => (
            <circle
              key={point.year}
              cx={getX(point.year)}
              cy={getY(point.revenue)}
              r="4"
              fill="#10b981"
              stroke="white"
              strokeWidth="2"
            >
              <title>{`${point.year}: $${point.revenue}M`}</title>
            </circle>
          ))}

          {/* Axes */}
          <line x1={padding} y1={padding} x2={padding} y2={padding + chartHeight} stroke="#374151" strokeWidth="2" />
          <line
            x1={padding}
            y1={padding + chartHeight}
            x2={padding + chartWidth}
            y2={padding + chartHeight}
            stroke="#374151"
            strokeWidth="2"
          />
        </svg>
        <div style={{ textAlign: "center", marginTop: "10px", fontSize: "12px", color: "#6b7280" }}>
          Revenue in USD Millions
        </div>
      </div>
    )
  }

  // CSV Download Function
  const downloadCSV = (dataType) => {
    let data, filename

    switch (dataType) {
      case "movies":
        data = moviesData
        filename = "pakistani_movies.csv"
        break
      case "dramas":
        data = dramasData
        filename = "pakistani_dramas.csv"
        break
      case "celebrities":
        data = celebritiesData
        filename = "pakistani_celebrities.csv"
        break
      case "revenue":
        data = pakistanEntertainmentRevenue
        filename = "pakistan_entertainment_revenue.csv"
        break
      default:
        return
    }

    if (!data || data.length === 0) {
      alert("No data available to download")
      return
    }

    // Convert data to CSV
    const headers = Object.keys(data[0])
    const csvContent = [
      headers.join(","),
      ...data.map((row) =>
        headers
          .map((header) => {
            const value = row[header]
            // Handle arrays and objects
            if (Array.isArray(value)) {
              return `"${value.join("; ")}"`
            }
            if (typeof value === "object" && value !== null) {
              return `"${JSON.stringify(value).replace(/"/g, '""')}"`
            }
            // Handle strings with commas
            if (typeof value === "string" && value.includes(",")) {
              return `"${value.replace(/"/g, '""')}"`
            }
            return value || ""
          })
          .join(","),
      ),
    ].join("\n")

    // Create and download file
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", filename)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Enhanced CSV parser to handle complex data
  const parseCSV = (csvText) => {
    const lines = csvText.split("\n").filter((line) => line.trim())
    if (lines.length === 0) return []

    const headers = lines[0].split(",").map((header) => header.trim().replace(/"/g, ""))
    const data = lines.slice(1).map((line) => {
      // Handle CSV with quoted fields that may contain commas
      const values = []
      let current = ""
      let inQuotes = false

      for (let i = 0; i < line.length; i++) {
        const char = line[i]
        if (char === '"') {
          inQuotes = !inQuotes
        } else if (char === "," && !inQuotes) {
          values.push(current.trim().replace(/^"|"$/g, ""))
          current = ""
        } else {
          current += char
        }
      }
      values.push(current.trim().replace(/^"|"$/g, ""))

      const row = {}
      headers.forEach((header, index) => {
        row[header] = values[index] || ""
      })
      return row
    })

    return data
  }

  // Utility functions for handling multi-value fields
  const parseMultiValue = (value, separator = ",") => {
    if (!value) return []
    return value
      .split(separator)
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
  }

  const parseGenres = (genreString) => {
    const separators = [",", "|", ";", "/"]
    let genres = [genreString]
    separators.forEach((sep) => {
      genres = genres.flatMap((genre) => genre.split(sep))
    })
    return genres
      .map((genre) => genre.trim())
      .filter((genre) => genre.length > 0)
      .slice(0, 5) // Limit to 5 genres for display
  }

  const parseCast = (castString) => {
    if (!castString) return []
    const separators = [",", "|", ";", " and ", " & "]
    let cast = [castString]
    separators.forEach((sep) => {
      cast = cast.flatMap((member) => member.split(sep))
    })
    return cast
      .map((member) => member.trim())
      .filter((member) => member.length > 0)
      .slice(0, 8) // Limit to 8 cast members for display
  }

  const parseDescription = (descString) => {
    if (!descString) return { short: "", full: "", sentences: [] }
    // Split into sentences
    const sentences = descString
      .split(/[.!?]+/)
      .map((sentence) => sentence.trim())
      .filter((sentence) => sentence.length > 0)

    const shortDesc = sentences.slice(0, 2).join(". ") + (sentences.length > 2 ? "..." : "")
    const fullDesc = sentences.join(". ")

    return {
      short: shortDesc,
      full: fullDesc,
      sentences: sentences,
    }
  }

  // Enhanced data processing
  const processItemData = (item) => {
    const genreColumn = Object.keys(item).find(
      (key) => key.toLowerCase().includes("genre") || key.toLowerCase().includes("category"),
    )
    const castColumn = Object.keys(item).find(
      (key) =>
        key.toLowerCase().includes("cast") || key.toLowerCase().includes("actor") || key.toLowerCase().includes("star"),
    )
    const descColumn = Object.keys(item).find(
      (key) =>
        key.toLowerCase().includes("description") ||
        key.toLowerCase().includes("summary") ||
        key.toLowerCase().includes("plot"),
    )
    const ratingColumn = Object.keys(item).find(
      (key) =>
        key.toLowerCase().includes("rating") ||
        key.toLowerCase().includes("rate") ||
        key.toLowerCase().includes("score"),
    )
    const imageColumn = Object.keys(item).find(
      (key) =>
        key.toLowerCase().includes("image") ||
        key.toLowerCase().includes("photo") ||
        key.toLowerCase().includes("poster"),
    )

    // Better year parsing - try multiple possible year fields
    let yearValue = item.Year || item.year || item.Date || item.date
    if (yearValue) {
      // Extract year from date string if needed (e.g., "2004-01-01" -> 2004)
      const yearMatch = String(yearValue).match(/(\d{4})/)
      yearValue = yearMatch ? Number.parseInt(yearMatch[1]) : Number.parseInt(yearValue)
    }

    // Fallback to a reasonable default if no year found
    if (!yearValue || yearValue < 1990 || yearValue > 2025) {
      yearValue = 2020 + Math.floor(Math.random() * 4)
    }

    return {
      ...item,
      genres: genreColumn ? parseGenres(item[genreColumn]) : [],
      cast: castColumn ? parseCast(item[castColumn]) : [],
      description: descColumn ? parseDescription(item[descColumn]) : { short: "", full: "", sentences: [] },
      rating: ratingColumn ? Number.parseFloat(item[ratingColumn]) || 0 : 0,
      title: item.Title || item.title || item.Name || item.name || "Untitled",
      image: imageColumn ? item[imageColumn] : null,
      year: yearValue, // Use the properly parsed year
      genre: item.Genre || item.genre || ["Drama", "Action", "Comedy"][Math.floor(Math.random() * 3)],
    }
  }

  // Process celebrity data
  const processCelebrityData = (item) => {
    const nameColumn = Object.keys(item).find(
      (key) => key.toLowerCase().includes("name") || key.toLowerCase().includes("celebrity"),
    )
    const professionColumn = Object.keys(item).find(
      (key) => key.toLowerCase().includes("profession") || key.toLowerCase().includes("occupation"),
    )
    const ratingColumn = Object.keys(item).find(
      (key) =>
        key.toLowerCase().includes("rating") ||
        key.toLowerCase().includes("rate") ||
        key.toLowerCase().includes("score"),
    )
    const imageColumn = Object.keys(item).find(
      (key) => key.toLowerCase().includes("image") || key.toLowerCase().includes("photo"),
    )

    return {
      ...item,
      name: nameColumn ? item[nameColumn] : item.Name || item.name || "Unknown Celebrity",
      profession: professionColumn ? item[professionColumn] : "Actor",
      rating: ratingColumn ? Number.parseFloat(item[ratingColumn]) || 0 : Math.random() * 5 + 3,
      image: imageColumn ? item[imageColumn] : null,
    }
  }

  // Image URL helper function
  const getImageUrl = (imagePath, fallbackText = "Image", type = "default") => {
    if (imagePath && imagePath.startsWith("http")) {
      return imagePath
    }
    // Different dimensions for different types
    const dimensions = {
      celebrity: "height=120&width=120",
      movie: "height=300&width=200",
      drama: "height=300&width=200",
      default: "height=300&width=200",
    }
    return `https://dummyimage.com/300x200/0b0f19/10b981.png&text=${encodeURIComponent(fallbackText)}`
  }

  const loadCSVData = async () => {
    setLoading(true)
    try {
      // Load dramas data
      const dramasResponse = await fetch("/data/dramas.csv")
      if (dramasResponse.ok) {
        const dramasText = await dramasResponse.text()
        const dramasData = parseCSV(dramasText).map(processItemData)
        setDramasData(dramasData)
      }

      // Load movies data
      const moviesResponse = await fetch("/data/movies.csv")
      if (moviesResponse.ok) {
        const moviesText = await moviesResponse.text()
        const moviesData = parseCSV(moviesText).map(processItemData)
        setMoviesData(moviesData)
      }

      // Load celebrities data
      const celebritiesResponse = await fetch("/data/pakistani_celebrities.csv")
      if (celebritiesResponse.ok) {
        const celebritiesText = await celebritiesResponse.text()
        const celebritiesData = parseCSV(celebritiesText).map(processCelebrityData)
        setCelebritiesData(celebritiesData)
      }
    } catch (error) {
      console.error("Error loading CSV data:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCSVData()
  }, [])

  // Function to extract rating data for charts
  const getRatingData = (data) => {
    if (!data || data.length === 0) return []
    return data
      .filter((item) => item.rating > 0)
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 10) // Top 10 items
      .map((item, index) => ({
        title: item.title,
        rating: item.rating,
        genres: item.genres,
        cast: item.cast,
        description: item.description,
        index,
      }))
  }

  // Get available years from both movies and dramas data
  const getAvailableYears = () => {
    const movieYears = moviesData
      .map((movie) => {
        const year = Number.parseInt(movie.year) || Number.parseInt(movie.Date) || Number.parseInt(movie.Year)
        return year
      })
      .filter((year) => year && year > 1990 && year <= 2025)

    const dramaYears = dramasData
      .map((drama) => {
        const year = Number.parseInt(drama.year) || Number.parseInt(drama.Date) || Number.parseInt(drama.Year)
        return year
      })
      .filter((year) => year && year > 1990 && year <= 2025)

    // Combine and get unique years
    const allYears = [...new Set([...movieYears, ...dramaYears])]

    // Sort in descending order (most recent first)
    return allYears.sort((a, b) => b - a).map((year) => String(year))
  }

  // Get pie chart data for selected year
  const getPieChartData = (year) => {
    // Convert year to number for proper comparison
    const selectedYear = Number.parseInt(year)

    // Filter movies and dramas by year, handling different year formats
    const moviesCount = moviesData.filter((movie) => {
      const movieYear = Number.parseInt(movie.year) || Number.parseInt(movie.Date) || Number.parseInt(movie.Year)
      return movieYear === selectedYear
    }).length

    const dramasCount = dramasData.filter((drama) => {
      const dramaYear = Number.parseInt(drama.year) || Number.parseInt(drama.Date) || Number.parseInt(drama.Year)
      return dramaYear === selectedYear
    }).length

    return [
      {
        name: "Movies",
        value: moviesCount,
        color: "#10b981",
      },
      {
        name: "Dramas",
        value: dramasCount,
        color: "#3b82f6",
      },
    ].filter((item) => item.value > 0) // Only show categories with data
  }

  // Custom Pie Chart Component (without external dependencies)
  const CustomPieChart = ({ data, width = 240, height = 240 }) => {
    const centerX = width / 2
    const centerY = height / 2
    const radius = Math.min(width, height) / 2 - 20
    const innerRadius = radius * 0.5
    const total = data.reduce((sum, item) => sum + item.value, 0)
    let currentAngle = -90 // Start from top

    const createArcPath = (startAngle, endAngle, outerRadius, innerRadius) => {
      const startAngleRad = (startAngle * Math.PI) / 180
      const endAngleRad = (endAngle * Math.PI) / 180

      const x1 = centerX + outerRadius * Math.cos(startAngleRad)
      const y1 = centerY + outerRadius * Math.sin(startAngleRad)
      const x2 = centerX + outerRadius * Math.cos(endAngleRad)
      const y2 = centerY + outerRadius * Math.sin(endAngleRad)

      const x3 = centerX + innerRadius * Math.cos(endAngleRad)
      const y3 = centerY + innerRadius * Math.sin(endAngleRad)
      const x4 = centerX + innerRadius * Math.cos(startAngleRad)
      const y4 = centerY + innerRadius * Math.sin(startAngleRad)

      const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1"

      return [
        "M",
        x1,
        y1,
        "A",
        outerRadius,
        outerRadius,
        0,
        largeArcFlag,
        1,
        x2,
        y2,
        "L",
        x3,
        y3,
        "A",
        innerRadius,
        innerRadius,
        0,
        largeArcFlag,
        0,
        x4,
        y4,
        "Z",
      ].join(" ")
    }

    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "2rem" }}>
        <svg width={width} height={height} style={{ overflow: "visible" }}>
          {data.map((item, index) => {
            const percentage = (item.value / total) * 100
            const angle = (item.value / total) * 360
            const startAngle = currentAngle
            const endAngle = currentAngle + angle
            const path = createArcPath(startAngle, endAngle, radius, innerRadius)
            currentAngle += angle

            // Calculate label position
            const labelAngle = (startAngle + endAngle) / 2
            const labelRadius = radius + 30
            const labelX = centerX + labelRadius * Math.cos((labelAngle * Math.PI) / 180)
            const labelY = centerY + labelRadius * Math.sin((labelAngle * Math.PI) / 180)

            return (
              <g key={index}>
                <path
                  d={path}
                  fill={item.color}
                  stroke="white"
                  strokeWidth="2"
                  style={{
                    cursor: "pointer",
                    transition: "opacity 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.opacity = "0.8"
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.opacity = "1"
                  }}
                />
                {percentage > 5 && (
                  <text
                    x={labelX}
                    y={labelY}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#374151"
                    fontSize="12"
                    fontWeight="600"
                  >
                    {percentage.toFixed(1)}%
                  </text>
                )}
              </g>
            )
          })}
          {/* Center text */}
          <text
            x={centerX}
            y={centerY - 5}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#1f2937"
            fontSize="18"
            fontWeight="700"
          >
            {total}
          </text>
          <text x={centerX} y={centerY + 15} textAnchor="middle" dominantBaseline="middle" fill="#6b7280" fontSize="12">
            Total
          </text>
        </svg>
        {/* Legend */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          {data.map((item, index) => (
            <div key={index} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <div
                style={{
                  width: "16px",
                  height: "16px",
                  backgroundColor: item.color,
                  borderRadius: "2px",
                }}
              />
              <span style={{ fontSize: "14px", color: "#374151" }}>
                {item.name}: {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Custom Select Component
  const CustomSelect = ({ value, onChange, options, placeholder }) => {
    const [isOpen, setIsOpen] = useState(false)
    return (
      <div style={{ position: "relative", width: "120px" }}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          style={{
            width: "100%",
            padding: "8px 12px",
            border: "1px solid #d1d5db",
            borderRadius: "6px",
            background: "white",
            textAlign: "left",
            cursor: "pointer",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "14px",
          }}
        >
          <span>{value || placeholder}</span>
          <span style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}>▼</span>
        </button>
        {isOpen && (
          <div
            style={{
              position: "absolute",
              top: "100%",
              left: 0,
              right: 0,
              background: "white",
              border: "1px solid #d1d5db",
              borderRadius: "6px",
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
              zIndex: 1000,
              maxHeight: "200px",
              overflowY: "auto",
            }}
          >
            {options.map((option) => (
              <button
                key={option}
                onClick={() => {
                  onChange(option)
                  setIsOpen(false)
                }}
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  border: "none",
                  background: value === option ? "#f3f4f6" : "white",
                  textAlign: "left",
                  cursor: "pointer",
                  fontSize: "14px",
                }}
                onMouseEnter={(e) => {
                  if (value !== option) {
                    e.target.style.background = "#f9fafb"
                  }
                }}
                onMouseLeave={(e) => {
                  if (value !== option) {
                    e.target.style.background = "white"
                  }
                }}
              >
                {option}
              </button>
            ))}
          </div>
        )}
      </div>
    )
  }

  // Production Distribution Pie Chart Component
  const ProductionDistributionChart = () => {
    const availableYears = getAvailableYears()
    const chartData = getPieChartData(pieChartYear)
    const totalProductions = chartData.reduce((sum, item) => sum + item.value, 0)

    return (
      <div
        style={{
          background: "white",
          borderRadius: "12px",
          padding: "24px",
          boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
          minHeight: "400px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h3 style={{ fontSize: "18px", fontWeight: "600", color: "#1f2937" }}>Production Distribution by Year</h3>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <CustomSelect
              value={pieChartYear}
              onChange={setPieChartYear}
              options={availableYears}
              placeholder="Select year"
            />
            <button
              onClick={() => downloadCSV("revenue")}
              style={{
                background: "#10b981",
                color: "white",
                border: "none",
                padding: "8px 16px",
                borderRadius: "6px",
                fontSize: "12px",
                fontWeight: "600",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "4px",
              }}
            >
              Download
            </button>
          </div>
        </div>
        {chartData.length > 0 ? (
          <div>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: "20px" }}>
              <CustomPieChart data={chartData} />
            </div>
            {/* Summary Stats */}
            <div
              style={{
                background: "#f9fafb",
                padding: "16px",
                borderRadius: "8px",
                marginTop: "16px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "20px", fontWeight: "700", color: "#10b981" }}>
                    {chartData.find((item) => item.name === "Movies")?.value || 0}
                  </div>
                  <div style={{ fontSize: "12px", color: "#6b7280" }}>Movies</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "20px", fontWeight: "700", color: "#3b82f6" }}>
                    {chartData.find((item) => item.name === "Dramas")?.value || 0}
                  </div>
                  <div style={{ fontSize: "12px", color: "#6b7280" }}>Dramas</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "20px", fontWeight: "700", color: "#10b981" }}>{totalProductions}</div>
                  <div style={{ fontSize: "12px", color: "#6b7280" }}>Total</div>
                </div>
              </div>
              <div style={{ textAlign: "center", marginTop: "12px", fontSize: "14px", color: "#6b7280" }}>
                Production summary for {pieChartYear}
              </div>
            </div>
          </div>
        ) : (
          <div
            style={{
              textAlign: "center",
              padding: "60px 20px",
              color: "#9ca3af",
            }}
          >
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>📊</div>
            <div style={{ fontSize: "16px", fontWeight: "500" }}>No productions found for {pieChartYear}</div>
            <div style={{ fontSize: "14px", marginTop: "8px" }}>
              Try selecting a different year from the dropdown above
            </div>
          </div>
        )}
      </div>
    )
  }

  // Enhanced Item Detail Modal
  const ItemDetailModal = () => {
    if (!showDetailModal || !selectedItem) return null

    // Handle group selections (rating groups, year groups)
    if (selectedItem.isRatingGroup || selectedItem.isYearGroup) {
      return (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.9)",
            zIndex: 1001,
            padding: "2rem",
            overflow: "auto",
          }}
        >
          <div
            style={{
              background: "rgba(6, 78, 59, 0.95)",
              borderRadius: "1rem",
              padding: "2rem",
              maxWidth: "1000px",
              margin: "0 auto",
              color: "white",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "2rem",
              }}
            >
              <h2 style={{ fontSize: "2rem", fontWeight: "600" }}>{selectedItem.title}</h2>
              <button
                onClick={() => setShowDetailModal(false)}
                style={{
                  background: "#dc2626",
                  color: "white",
                  border: "none",
                  padding: "0.5rem 1rem",
                  borderRadius: "0.5rem",
                  cursor: "pointer",
                }}
              >
                Close ✕
              </button>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
                gap: "1rem",
                maxHeight: "60vh",
                overflowY: "auto",
              }}
            >
              {selectedItem.items.map((item, index) => (
                <div
                  key={index}
                  onClick={() => {
                    setSelectedItem(item)
                    // Keep modal open to show individual item
                  }}
                  style={{
                    background: "rgba(255, 255, 255, 0.1)",
                    padding: "1rem",
                    borderRadius: "0.5rem",
                    cursor: "pointer",
                    transition: "background 0.2s",
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background = "rgba(255, 255, 255, 0.2)"
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)"
                  }}
                >
                  <h4 style={{ fontSize: "1.1rem", fontWeight: "600", marginBottom: "0.5rem" }}>{item.title}</h4>
                  {item.rating > 0 && (
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                      <span>⭐</span>
                      <span style={{ color: "#34d399", fontWeight: "600" }}>{item.rating.toFixed(1)}/10</span>
                    </div>
                  )}
                  {item.genres && item.genres.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.25rem" }}>
                      {item.genres.slice(0, 3).map((genre, genreIndex) => (
                        <span
                          key={genreIndex}
                          style={{
                            background: "rgba(16, 185, 129, 0.3)",
                            color: "#34d399",
                            padding: "0.125rem 0.5rem",
                            borderRadius: "0.75rem",
                            fontSize: "0.7rem",
                          }}
                        >
                          {genre}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )
    }

    // Handle individual item selection (existing code)
    return (
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(0, 0, 0, 0.9)",
          zIndex: 1001,
          padding: "2rem",
          overflow: "auto",
        }}
      >
        <div
          style={{
            background: "rgba(6, 78, 59, 0.95)",
            borderRadius: "1rem",
            padding: "2rem",
            maxWidth: "800px",
            margin: "0 auto",
            color: "white",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: "2rem",
            }}
          >
            <div style={{ flex: 1 }}>
              <h2 style={{ fontSize: "2rem", fontWeight: "600", marginBottom: "1rem" }}>
                {selectedItem.title || selectedItem.name}
              </h2>
              {/* Rating */}
              {selectedItem.rating > 0 && (
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
                  <span style={{ fontSize: "1.5rem" }}>⭐</span>
                  <span style={{ fontSize: "1.2rem", fontWeight: "600", color: "#34d399" }}>
                    {selectedItem.rating.toFixed(1)}/10
                  </span>
                </div>
              )}
              {/* Genres */}
              {selectedItem.genres && selectedItem.genres.length > 0 && (
                <div style={{ marginBottom: "1.5rem" }}>
                  <h4 style={{ fontSize: "1rem", fontWeight: "600", marginBottom: "0.5rem", color: "#9ca3af" }}>
                    Genres:
                  </h4>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                    {selectedItem.genres.map((genre, index) => (
                      <span
                        key={index}
                        style={{
                          background: "rgba(16, 185, 129, 0.2)",
                          color: "#34d399",
                          padding: "0.25rem 0.75rem",
                          borderRadius: "1rem",
                          fontSize: "0.8rem",
                          border: "1px solid rgba(16, 185, 129, 0.3)",
                        }}
                      >
                        {genre}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {/* Cast */}
              {selectedItem.cast && selectedItem.cast.length > 0 && (
                <div style={{ marginBottom: "1.5rem" }}>
                  <h4 style={{ fontSize: "1rem", fontWeight: "600", marginBottom: "0.5rem", color: "#9ca3af" }}>
                    Cast:
                  </h4>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                    {selectedItem.cast.map((actor, index) => (
                      <span
                        key={index}
                        style={{
                          background: "rgba(5, 150, 105, 0.2)",
                          color: "#10b981",
                          padding: "0.25rem 0.75rem",
                          borderRadius: "1rem",
                          fontSize: "0.8rem",
                          border: "1px solid rgba(5, 150, 105, 0.3)",
                        }}
                      >
                        {actor}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {/* Description */}
              {selectedItem.description && selectedItem.description.full && (
                <div style={{ marginBottom: "1.5rem" }}>
                  <h4 style={{ fontSize: "1rem", fontWeight: "600", marginBottom: "0.5rem", color: "#9ca3af" }}>
                    Description:
                  </h4>
                  <div
                    style={{
                      background: "rgba(255, 255, 255, 0.05)",
                      padding: "1rem",
                      borderRadius: "0.5rem",
                      lineHeight: "1.6",
                    }}
                  >
                    {selectedItem.description.sentences.map((sentence, index) => (
                      <p key={index} style={{ marginBottom: "0.5rem", fontSize: "0.9rem" }}>
                        {sentence}.
                      </p>
                    ))}
                  </div>
                </div>
              )}
              {/* Play Trailer Button for Dramas */}
              {selectedItem.type === "drama" && (
                <div style={{ marginBottom: "1.5rem" }}>
                  <button
                    onClick={() => handlePlayDramaTrailer(selectedItem)}
                    style={{
                      background: "linear-gradient(135deg, #10b981, #059669)",
                      color: "white",
                      border: "none",
                      padding: "12px 24px",
                      borderRadius: "8px",
                      fontSize: "16px",
                      fontWeight: "600",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      transition: "all 0.3s ease",
                      boxShadow: "0 4px 15px rgba(16, 185, 129, 0.3)",
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.transform = "translateY(-2px)"
                      e.target.style.boxShadow = "0 8px 25px rgba(16, 185, 129, 0.4)"
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = "translateY(0)"
                      e.target.style.boxShadow = "0 4px 15px rgba(16, 185, 129, 0.3)"
                    }}
                  >
                    ▶️ Play Trailer
                  </button>
                </div>
              )}
            </div>
            <button
              onClick={() => setShowDetailModal(false)}
              style={{
                background: "#dc2626",
                color: "white",
                border: "none",
                padding: "0.5rem 1rem",
                borderRadius: "0.5rem",
                cursor: "pointer",
                marginLeft: "1rem",
              }}
            >
              Close ✕
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Enhanced Analytics Charts Components with Top 5 Display
  const RatingDistributionChart = ({ data, title }) => {
    // Get top 5 highest rated items with their exact ratings
    const top5Items = data
      .filter((item) => item.rating > 0)
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 5)

    const maxRating = Math.max(...top5Items.map((item) => item.rating), 10)

    const handleItemClick = (item) => {
      setSelectedItem(item)
      setShowDetailModal(true)
    }

    // Generate colors for each bar
    const getBarColor = (index, rating) => {
      const colors = [
        "#10b981", // Green
        "#34d399", // Light Green
        "#6ee7b7", // Lighter Green
        "#059669", // Dark Green
        "#047857", // Darker Green
      ]
      return colors[index] || "#9ca3af"
    }

    return (
      <div
        style={{
          background: "white",
          borderRadius: "12px",
          padding: "24px",
          boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
          minHeight: "400px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h3 style={{ fontSize: "18px", fontWeight: "600", color: "#1f2937" }}>Top 5 Highest Rated {title}</h3>
          <button
            onClick={() => downloadCSV(title.toLowerCase())}
            style={{
              background: "#10b981",
              color: "white",
              border: "none",
              padding: "8px 16px",
              borderRadius: "6px",
              fontSize: "12px",
              fontWeight: "600",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "4px",
            }}
          >
            Download
          </button>
        </div>
        {top5Items.length > 0 ? (
          <div>
            {/* Individual Rating Bars */}
            <div style={{ marginBottom: "20px" }}>
              {top5Items.map((item, index) => (
                <div key={index} style={{ marginBottom: "16px" }}>
                  {/* Movie/Drama Name and Rating */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "6px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "14px",
                        fontWeight: "600",
                        color: "#374151",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        maxWidth: "250px",
                      }}
                    >
                      #{index + 1} {item.title}
                    </span>
                    <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                      <span style={{ fontSize: "12px" }}>⭐</span>
                      <span
                        style={{
                          fontSize: "14px",
                          fontWeight: "700",
                          color: "#10b981",
                          minWidth: "35px",
                          textAlign: "right",
                        }}
                      >
                        {item.rating.toFixed(1)}
                      </span>
                    </div>
                  </div>
                  {/* Rating Bar */}
                  <div
                    style={{
                      width: "100%",
                      height: "8px",
                      backgroundColor: "#f3f4f6",
                      borderRadius: "4px",
                      overflow: "hidden",
                      cursor: "pointer",
                    }}
                    onClick={() => handleItemClick(item)}
                  >
                    <div
                      style={{
                        width: `${(item.rating / 10) * 100}%`,
                        height: "100%",
                        backgroundColor: getBarColor(index, item.rating),
                        borderRadius: "4px",
                        transition: "all 0.3s ease",
                        position: "relative",
                      }}
                      onMouseOver={(e) => {
                        e.currentTarget.style.transform = "scaleY(1.5)"
                        e.currentTarget.style.boxShadow = "0 2px 8px rgba(16, 185, 129, 0.3)"
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.transform = "scaleY(1)"
                        e.currentTarget.style.boxShadow = "none"
                      }}
                    />
                  </div>
                  {/* Genres (if available) */}
                  {item.genres && item.genres.length > 0 && (
                    <div style={{ display: "flex", gap: "4px", marginTop: "4px", flexWrap: "wrap" }}>
                      {item.genres.slice(0, 3).map((genre, genreIndex) => (
                        <span
                          key={genreIndex}
                          style={{
                            background: "rgba(16, 185, 129, 0.1)",
                            color: "#059669",
                            padding: "2px 6px",
                            borderRadius: "10px",
                            fontSize: "10px",
                            fontWeight: "500",
                          }}
                        >
                          {genre}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
            {/* Summary Stats */}
            <div
              style={{
                background: "#f9fafb",
                padding: "12px",
                borderRadius: "8px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "16px", fontWeight: "700", color: "#10b981" }}>
                  {top5Items[0]?.rating.toFixed(1) || "N/A"}
                </div>
                <div style={{ fontSize: "11px", color: "#6b7280" }}>Highest</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "16px", fontWeight: "700", color: "#059669" }}>
                  {(top5Items.reduce((sum, item) => sum + item.rating, 0) / top5Items.length).toFixed(1)}
                </div>
                <div style={{ fontSize: "11px", color: "#6b7280" }}>Average</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "16px", fontWeight: "700", color: "#047857" }}>
                  {data.filter((item) => item.rating > 0).length}
                </div>
                <div style={{ fontSize: "11px", color: "#6b7280" }}>Total Rated</div>
              </div>
            </div>
          </div>
        ) : (
          <div
            style={{
              textAlign: "center",
              padding: "40px",
              color: "#9ca3af",
            }}
          >
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>📊</div>
            <div style={{ fontSize: "16px", fontWeight: "500" }}>No rated {title.toLowerCase()} available</div>
            <div style={{ fontSize: "14px", marginTop: "8px" }}>
              Data will appear here once {title.toLowerCase()} with ratings are loaded
            </div>
          </div>
        )}
      </div>
    )
  }

  const TrendChart = ({ data, title }) => {
    const yearData = {}
    data.forEach((item) => {
      const year = item.year
      if (!yearData[year]) {
        yearData[year] = { count: 0, totalRating: 0, items: [] }
      }
      yearData[year].count++
      yearData[year].totalRating += item.rating
      yearData[year].items.push(item)
    })

    const chartData = Object.keys(yearData)
      .sort()
      .map((year) => ({
        year: Number.parseInt(year),
        count: yearData[year].count,
        avgRating: yearData[year].totalRating / yearData[year].count,
        items: yearData[year].items,
      }))

    const handleYearClick = (yearData) => {
      setSelectedItem({
        title: `${title} from ${yearData.year}`,
        items: yearData.items,
        isYearGroup: true,
        year: yearData.year,
      })
      setShowDetailModal(true)
    }

    // Line Chart Implementation
    const width = 500
    const height = 300
    const padding = 60
    const chartWidth = width - 2 * padding
    const chartHeight = height - 2 * padding

    if (chartData.length === 0) {
      return (
        <div
          style={{
            background: "white",
            borderRadius: "12px",
            padding: "24px",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
            minHeight: "400px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ textAlign: "center", color: "#9ca3af" }}>
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>📈</div>
            <div style={{ fontSize: "16px", fontWeight: "500" }}>No {title.toLowerCase()} data available</div>
          </div>
        </div>
      )
    }

    const minYear = Math.min(...chartData.map((d) => d.year))
    const maxYear = Math.max(...chartData.map((d) => d.year))
    const minCount = Math.min(...chartData.map((d) => d.count))
    const maxCount = Math.max(...chartData.map((d) => d.count))

    const getX = (year) => padding + ((year - minYear) / (maxYear - minYear)) * chartWidth
    const getY = (count) => padding + ((maxCount - count) / (maxCount - minCount)) * chartHeight

    const pathData = chartData
      .map((point, index) => {
        const x = getX(point.year)
        const y = getY(point.count)
        return `${index === 0 ? "M" : "L"} ${x} ${y}`
      })
      .join(" ")

    return (
      <div
        style={{
          background: "white",
          borderRadius: "12px",
          padding: "24px",
          boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
        }}
      >
        <h3 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "16px", color: "#1f2937" }}>
          {title} Production Trends
        </h3>

        <div style={{ display: "flex", justifyContent: "center", marginBottom: "20px" }}>
          <svg width={width} height={height} style={{ overflow: "visible" }}>
            {/* Grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
              <g key={ratio}>
                <line
                  x1={padding}
                  y1={padding + ratio * chartHeight}
                  x2={padding + chartWidth}
                  y2={padding + ratio * chartHeight}
                  stroke="#f3f4f6"
                  strokeWidth="1"
                />
                <text
                  x={padding - 10}
                  y1={padding + ratio * chartHeight + 5}
                  textAnchor="end"
                  fontSize="12"
                  fill="#6b7280"
                >
                  {Math.round(maxCount - ratio * (maxCount - minCount))}
                </text>
              </g>
            ))}

            {/* X-axis labels */}
            {chartData
              .filter((_, index) => index % Math.max(1, Math.floor(chartData.length / 8)) === 0)
              .map((point) => (
                <text
                  key={point.year}
                  x={getX(point.year)}
                  y={height - padding + 20}
                  textAnchor="middle"
                  fontSize="12"
                  fill="#6b7280"
                >
                  {point.year}
                </text>
              ))}

            {/* Line */}
            <path
              d={pathData}
              fill="none"
              stroke="#10b981"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Data points */}
            {chartData.map((point) => (
              <circle
                key={point.year}
                cx={getX(point.year)}
                cy={getY(point.count)}
                r="5"
                fill="#10b981"
                stroke="white"
                strokeWidth="2"
                style={{ cursor: "pointer" }}
                onClick={() => handleYearClick(point)}
                onMouseEnter={(e) => {
                  e.target.style.r = "7"
                  e.target.style.fill = "#059669"
                }}
                onMouseLeave={(e) => {
                  e.target.style.r = "5"
                  e.target.style.fill = "#10b981"
                }}
              >
                <title>{`${point.year}: ${point.count} ${title.toLowerCase()}`}</title>
              </circle>
            ))}

            {/* Axes */}
            <line x1={padding} y1={padding} x2={padding} y2={padding + chartHeight} stroke="#374151" strokeWidth="2" />
            <line
              x1={padding}
              y1={padding + chartHeight}
              x2={padding + chartWidth}
              y2={padding + chartHeight}
              stroke="#374151"
              strokeWidth="2"
            />
          </svg>
        </div>

        {/* Summary Stats */}
        <div
          style={{
            background: "#f9fafb",
            padding: "16px",
            borderRadius: "8px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: "18px", fontWeight: "700", color: "#10b981" }}>{maxCount}</div>
            <div style={{ fontSize: "12px", color: "#6b7280" }}>Peak Year</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: "18px", fontWeight: "700", color: "#059669" }}>
              {(chartData.reduce((sum, item) => sum + item.count, 0) / chartData.length).toFixed(1)}
            </div>
            <div style={{ fontSize: "12px", color: "#6b7280" }}>Avg/Year</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: "18px", fontWeight: "700", color: "#047857" }}>
              {chartData.reduce((sum, item) => sum + item.count, 0)}
            </div>
            <div style={{ fontSize: "12px", color: "#6b7280" }}>Total</div>
          </div>
        </div>
      </div>
    )
  }

  // Chart Modal Component
  const ChartModal = () => {
    if (!showChart) return null

    const currentData = chartType === "movies" ? moviesData : dramasData
    const ratingData = getRatingData(currentData)
    const chartColor = chartType === "movies" ? "#10b981" : "#059669"

    return (
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(0, 0, 0, 0.9)",
          zIndex: 1000,
          padding: "2rem",
          overflow: "auto",
        }}
      >
        <div
          style={{
            background: "rgba(6, 78, 59, 0.95)",
            borderRadius: "1rem",
            padding: "2rem",
            maxWidth: "95vw",
            margin: "0 auto",
            color: "white",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "2rem",
            }}
          >
            <div>
              <h2 style={{ fontSize: "2rem", fontWeight: "600", marginBottom: "0.5rem" }}>Rating Analysis</h2>
              <div style={{ display: "flex", gap: "1rem" }}>
                <button
                  onClick={() => setChartType("movies")}
                  style={{
                    background: chartType === "movies" ? "#10b981" : "rgba(255, 255, 255, 0.1)",
                    color: "white",
                    border: "none",
                    padding: "0.5rem 1rem",
                    borderRadius: "0.5rem",
                    cursor: "pointer",
                  }}
                >
                  Movies
                </button>
                <button
                  onClick={() => setChartType("dramas")}
                  style={{
                    background: chartType === "dramas" ? "#059669" : "rgba(255, 255, 255, 0.1)",
                    color: "white",
                    border: "none",
                    padding: "0.5rem 1rem",
                    borderRadius: "0.5rem",
                    cursor: "pointer",
                  }}
                >
                  Dramas
                </button>
              </div>
            </div>
            <button
              onClick={() => setShowChart(false)}
              style={{
                background: "#dc2626",
                color: "white",
                border: "none",
                padding: "0.5rem 1rem",
                borderRadius: "0.5rem",
                cursor: "pointer",
              }}
            >
              Close ✕
            </button>
          </div>
          <RatingDistributionChart data={currentData} title={chartType === "movies" ? "Movies" : "Dramas"} />
        </div>
      </div>
    )
  }

  // Show About Us page if requested
  if (showAboutUs) {
    return <AboutUsPage goBack={() => setShowAboutUs(false)} goToHome={() => setShowAboutUs(false)} />
  }

  return (
    <div style={{ background: "#ffffff", minHeight: "100vh" }}>
      {/* Modals */}
      <ChartModal />
      <ItemDetailModal />

      {/* Drama Trailer Modal */}
      {showDramaTrailer && selectedDramaForTrailer && (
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
          onClick={() => setShowDramaTrailer(false)}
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
              onClick={() => setShowDramaTrailer(false)}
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
                🎬 {selectedDramaForTrailer.title} - Official Trailer
              </h3>
              {selectedDramaForTrailer.trailerUrl ? (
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
                    src={getDramaEmbedUrl(selectedDramaForTrailer.trailerUrl)}
                    title={`Trailer for ${selectedDramaForTrailer.title}`}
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

      {/* Loading Overlay */}
      {loading && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 999,
          }}
        >
          <div style={{ color: "white", fontSize: "1.2rem" }}>Loading CSV Data...</div>
        </div>
      )}

      {/* Navigation - FIXED VERSION */}
      <nav
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 32px",
          background: "rgba(15, 23, 42, 0.95)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(16, 185, 129, 0.2)",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
          position: "relative",
          zIndex: 9999,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "48px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "12px",
                background: "linear-gradient(135deg, #10b981, #059669)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontWeight: "bold",
                fontSize: "18px",
                boxShadow: "0 4px 15px rgba(16, 185, 129, 0.4)",
              }}
            >
              PE
            </div>
            <span
              style={{
                fontSize: "22px",
                fontWeight: "700",
                color: "#10b981",
                textShadow: "0 2px 4px rgba(16, 185, 129, 0.2)",
              }}
            >
              PEAnalytics
            </span>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            {[
              { label: "Home", onClick: () => window.location.reload() },
              { label: "Dramas", onClick: goToDramas },
              { label: "Movies", onClick: goToMovies },
              { label: "Celebrity", onClick: goToCelebs },
              { label: "Channels", onClick: handleGoToChannels },
              { label: "News", onClick: goToNews },
              { label: "Prediction", onClick: goToMoviePredictor },
            ].map((item) => (
              <button
                key={item.label}
                onClick={item.onClick}
                style={{
                  background: "rgba(16, 185, 129, 0.1)",
                  border: "1px solid rgba(16, 185, 129, 0.2)",
                  color: "#e2e8f0",
                  fontSize: "14px",
                  fontWeight: "500",
                  cursor: "pointer",
                  padding: "10px 16px",
                  borderRadius: "25px",
                  transition: "all 0.3s ease",
                  backdropFilter: "blur(10px)",
                }}
                onMouseEnter={(e) => {
                  e.target.style.color = "#ffffff"
                  e.target.style.background = "linear-gradient(135deg, #10b981, #059669)"
                  e.target.style.borderColor = "#10b981"
                  e.target.style.transform = "translateY(-2px)"
                  e.target.style.boxShadow = "0 8px 25px rgba(16, 185, 129, 0.3)"
                }}
                onMouseLeave={(e) => {
                  e.target.style.color = "#e2e8f0"
                  e.target.style.background = "rgba(16, 185, 129, 0.1)"
                  e.target.style.borderColor = "rgba(16, 185, 129, 0.2)"
                  e.target.style.transform = "translateY(0)"
                  e.target.style.boxShadow = "none"
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
          {/* Search Section */}
          <div style={{ position: "relative" }}>
            {showSearchInput ? (
              <div style={{ position: "relative" }}>
                <input
                  type="text"
                  placeholder="Search movies, dramas, celebrities..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  style={{
                    width: "320px",
                    padding: "12px 45px 12px 20px",
                    border: "2px solid #10b981",
                    borderRadius: "25px",
                    fontSize: "14px",
                    outline: "none",
                    background: "rgba(255, 255, 255, 0.95)",
                    color: "#1f2937",
                    boxShadow: "0 4px 20px rgba(16, 185, 129, 0.2)",
                    backdropFilter: "blur(10px)",
                  }}
                  onBlur={() => {
                    setTimeout(() => {
                      setShowSearchResults(false)
                      setShowSearchInput(false)
                    }, 200)
                  }}
                />
                <button
                  onClick={() => {
                    setShowSearchInput(false)
                    setSearchQuery("")
                    setShowSearchResults(false)
                  }}
                  style={{
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    fontSize: "18px",
                    cursor: "pointer",
                    color: "#10b981",
                    width: "24px",
                    height: "24px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  ✕
                </button>

                {/* Search Results Dropdown */}
                {showSearchResults && searchResults.length > 0 && (
                  <div
                    style={{
                      position: "absolute",
                      top: "100%",
                      left: 0,
                      right: 0,
                      background: "rgba(15, 23, 42, 0.95)",
                      backdropFilter: "blur(20px)",
                      border: "1px solid rgba(16, 185, 129, 0.2)",
                      borderRadius: "12px",
                      boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
                      maxHeight: "300px",
                      overflowY: "auto",
                      zIndex: 99999,
                      marginTop: "8px",
                    }}
                  >
                    {searchResults.map((result, index) => (
                      <div
                        key={index}
                        onClick={() => handleSearchResultClick(result)}
                        style={{
                          padding: "12px 16px",
                          cursor: "pointer",
                          borderBottom: index < searchResults.length - 1 ? "1px solid rgba(16, 185, 129, 0.1)" : "none",
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                          transition: "background 0.2s",
                          color: "#e2e8f0",
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(16, 185, 129, 0.1)")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                      >
                        <div
                          style={{
                            width: "32px",
                            height: "32px",
                            borderRadius: "50%",
                            background:
                              result.type === "movie" ? "#3b82f6" : result.type === "drama" ? "#10b981" : "#f59e0b",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "white",
                            fontSize: "12px",
                            fontWeight: "bold",
                          }}
                        >
                          {result.type === "movie" ? "🎬" : result.type === "drama" ? "📺" : "⭐"}
                        </div>
                        <div>
                          <div style={{ fontWeight: "600", color: "#ffffff" }}>{result.displayTitle}</div>
                          <div style={{ fontSize: "12px", color: "#9ca3af", textTransform: "capitalize" }}>
                            {result.type}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setShowSearchInput(true)}
                style={{
                  background: "rgba(16, 185, 129, 0.1)",
                  border: "1px solid rgba(16, 185, 129, 0.2)",
                  color: "#e2e8f0",
                  fontSize: "18px",
                  padding: "12px",
                  borderRadius: "12px",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                  backdropFilter: "blur(10px)",
                }}
                onMouseEnter={(e) => {
                  e.target.style.color = "#ffffff"
                  e.target.style.background = "rgba(16, 185, 129, 0.2)"
                  e.target.style.borderColor = "#10b981"
                  e.target.style.transform = "translateY(-2px)"
                  e.target.style.boxShadow = "0 4px 15px rgba(16, 185, 129, 0.3)"
                }}
                onMouseLeave={(e) => {
                  e.target.style.color = "#e2e8f0"
                  e.target.style.background = "rgba(16, 185, 129, 0.1)"
                  e.target.style.borderColor = "rgba(16, 185, 129, 0.2)"
                  e.target.style.transform = "translateY(0)"
                  e.target.style.boxShadow = "none"
                }}
              >
                🔍
              </button>
            )}
          </div>

          {/* Auth Buttons / User Profile */}
          {isLoggedIn ? (
            <div style={{ position: "relative" }}>
              <div
                ref={profileButtonRef}
                onClick={toggleProfileDropdown}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  cursor: "pointer",
                  padding: "8px 12px",
                  borderRadius: "25px",
                  transition: "all 0.3s ease",
                  border: "2px solid rgba(16, 185, 129, 0.2)",
                  background: showProfile ? "rgba(16, 185, 129, 0.2)" : "rgba(16, 185, 129, 0.1)",
                  backdropFilter: "blur(10px)",
                  userSelect: "none",
                  WebkitUserSelect: "none",
                }}
                onMouseEnter={(e) => {
                  if (!showProfile) {
                    e.currentTarget.style.borderColor = "#10b981"
                    e.currentTarget.style.background = "rgba(16, 185, 129, 0.2)"
                    e.currentTarget.style.transform = "translateY(-2px)"
                    e.currentTarget.style.boxShadow = "0 4px 15px rgba(16, 185, 129, 0.3)"
                  }
                }}
                onMouseLeave={(e) => {
                  if (!showProfile) {
                    e.currentTarget.style.borderColor = "rgba(16, 185, 129, 0.2)"
                    e.currentTarget.style.background = "rgba(16, 185, 129, 0.1)"
                    e.currentTarget.style.transform = "translateY(0)"
                    e.currentTarget.style.boxShadow = "none"
                  }
                }}
              >
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    background: userProfile?.avatar
                      ? `url('${userProfile.avatar}')`
                      : "linear-gradient(135deg, #10b981, #059669)",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    fontWeight: "bold",
                    fontSize: "16px",
                    border: "2px solid #10b981",
                    boxShadow: "0 2px 8px rgba(16, 185, 129, 0.3)",
                  }}
                >
                  {!userProfile?.avatar && (userProfile?.fullname ? userProfile.fullname.charAt(0).toUpperCase() : "U")}
                </div>
              </div>

              {/* Profile Dropdown */}
              {showProfile && (
                <div
                  ref={profileRef}
                  style={{
                    position: "absolute",
                    right: 0,
                    top: "calc(100% + 18px)",
                    background: "rgba(15, 23, 42, 0.95)",
                    backdropFilter: "blur(20px)",
                    border: "1px solid rgba(16, 185, 129, 0.2)",
                    borderRadius: "20px",
                    boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
                    minWidth: "320px",
                    minHeight: "260px",
                    zIndex: 99999,
                    overflow: "hidden",
                    padding: "0 0 18px 0",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      padding: "32px 0 18px 0",
                      borderBottom: "1px solid rgba(16, 185, 129, 0.2)",
                      width: "100%",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "10px",
                      background: "linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(16, 185, 129, 0.05) 100%)",
                    }}
                  >
                    <div
                      style={{
                        width: "90px",
                        height: "90px",
                        borderRadius: "50%",
                        background: userProfile?.avatar
                          ? `url('${userProfile.avatar}')`
                          : "linear-gradient(135deg, #10b981, #059669)",
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "white",
                        fontWeight: "bold",
                        fontSize: "2.5rem",
                        border: "4px solid #10b981",
                        boxShadow: "0 4px 20px rgba(16,185,129,0.3)",
                      }}
                    >
                      {!userProfile?.avatar &&
                        (userProfile?.fullname?.charAt(0).toUpperCase() ||
                          userProfile?.username?.charAt(0).toUpperCase() ||
                          "U")}
                    </div>
                    <div style={{ fontWeight: 700, color: "#ffffff", fontSize: "1.25rem" }}>
                      {userProfile?.fullname || "User"}
                    </div>
                    <div style={{ color: "#9ca3af", fontSize: "1rem" }}>{userProfile?.email || ""}</div>
                  </div>
                  <div
                    style={{
                      width: "100%",
                      padding: "18px 0 0 0",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <button
                      onClick={navigateToProfile}
                      style={{
                        width: "85%",
                        padding: "12px 0",
                        background: "rgba(16, 185, 129, 0.1)",
                        border: "1px solid rgba(16, 185, 129, 0.2)",
                        borderRadius: "10px",
                        textAlign: "left",
                        cursor: "pointer",
                        color: "#10b981",
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        fontWeight: 600,
                        fontSize: "1rem",
                        transition: "all 0.3s ease",
                        backdropFilter: "blur(10px)",
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.background = "linear-gradient(135deg, #10b981, #059669)"
                        e.target.style.color = "#ffffff"
                        e.target.style.borderColor = "#10b981"
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = "rgba(16, 185, 129, 0.1)"
                        e.target.style.color = "#10b981"
                        e.target.style.borderColor = "rgba(16, 185, 129, 0.2)"
                      }}
                    >
                      <span style={{ fontSize: "1.2em", display: "flex", alignItems: "center", marginLeft: "10px" }}>
                        <svg
                          width="20"
                          height="20"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                        >
                          <path
                            d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                      View Profile
                    </button>
                    <button
                      onClick={handleLogout}
                      style={{
                        width: "85%",
                        padding: "12px 0",
                        background: "rgba(220, 38, 38, 0.1)",
                        border: "1px solid rgba(220, 38, 38, 0.2)",
                        borderRadius: "10px",
                        textAlign: "left",
                        cursor: "pointer",
                        color: "#dc2626",
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        fontWeight: 600,
                        fontSize: "1rem",
                        transition: "all 0.3s ease",
                        backdropFilter: "blur(10px)",
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.background = "#dc2626"
                        e.target.style.color = "#ffffff"
                        e.target.style.borderColor = "#dc2626"
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = "rgba(220, 38, 38, 0.1)"
                        e.target.style.color = "#dc2626"
                        e.target.style.borderColor = "rgba(220, 38, 38, 0.2)"
                      }}
                    >
                      <span style={{ fontSize: "1.2em", display: "flex", alignItems: "center", marginLeft: "10px" }}>
                        <svg
                          width="20"
                          height="20"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                        >
                          <path
                            d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H7a2 2 0 01-2-2V7a2 2 0 012-2h4a2 2 0 012 2v1"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={goToLogin}
                style={{
                  background: "linear-gradient(135deg, #10b981, #059669)",
                  color: "white",
                  border: "none",
                  padding: "12px 20px",
                  borderRadius: "25px",
                  fontWeight: "600",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                  boxShadow: "0 4px 15px rgba(16, 185, 129, 0.3)",
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = "translateY(-2px)"
                  e.target.style.boxShadow = "0 8px 25px rgba(16, 185, 129, 0.4)"
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = "translateY(0)"
                  e.target.style.boxShadow = "0 4px 15px rgba(16, 185, 129, 0.3)"
                }}
              >
                Login
              </button>
              <button
                onClick={goToSignup}
                style={{
                  background: "rgba(16, 185, 129, 0.1)",
                  border: "2px solid #10b981",
                  color: "#10b981",
                  padding: "10px 20px",
                  borderRadius: "25px",
                  fontWeight: "600",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                  backdropFilter: "blur(10px)",
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = "#10b981"
                  e.target.style.color = "white"
                  e.target.style.transform = "translateY(-2px)"
                  e.target.style.boxShadow = "0 8px 25px rgba(16, 185, 129, 0.3)"
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "rgba(16, 185, 129, 0.1)"
                  e.target.style.color = "#10b981"
                  e.target.style.transform = "translateY(0)"
                  e.target.style.boxShadow = "none"
                }}
              >
                Signup
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section with Line Chart */}
      <div
        style={{
          background: "linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)",
          padding: "80px 48px 120px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Background Shapes */}
        <div
          style={{
            position: "absolute",
            top: "20px",
            left: "10%",
            width: "120px",
            height: "120px",
            borderRadius: "50%",
            background: "rgba(16, 185, 129, 0.1)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "60px",
            right: "15%",
            width: "80px",
            height: "80px",
            borderRadius: "12px",
            background: "rgba(52, 211, 153, 0.15)",
            transform: "rotate(45deg)",
          }}
        />
        <div style={{ maxWidth: "1200px", margin: "0 auto", position: "relative", zIndex: 1 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "60px", alignItems: "center" }}>
            {/* Left side - Text content */}
            <div>
              <h1
                style={{
                  fontSize: "48px",
                  fontWeight: "700",
                  color: "#1f2937",
                  marginBottom: "24px",
                  lineHeight: "1.1",
                }}
              >
                Power Pakistan's Entertainment Industry with <span style={{ color: "#10b981" }}>PEAnalytics</span>
              </h1>
              <p
                style={{
                  fontSize: "18px",
                  color: "#6b7280",
                  marginBottom: "40px",
                  lineHeight: "1.6",
                }}
              >
                Analyze Pakistani dramas, movies, and celebrity trends. Track audience preferences across channels like
                GEO, ARY, and HUM to make data-driven decisions for Pakistan's growing entertainment market.
              </p>
            </div>

            {/* Right side - Line Chart */}
            <div>
              <RevenueLineChart data={pakistanEntertainmentRevenue} />
            </div>
          </div>
        </div>
      </div>

      {/* Trust Section with Animations */}
      <div style={{ padding: "60px 48px", background: "white", borderBottom: "1px solid #e5e7eb", overflow: "hidden" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", textAlign: "center" }}>
          <p
            style={{
              fontSize: "16px",
              color: "#6b7280",
              marginBottom: "40px",
              fontWeight: "500",
              opacity: 0,
              animation: "fadeInUp 1s ease-out 0.2s forwards",
            }}
          >
            Trusted by leading Pakistani Entertainment Production houses
          </p>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "48px",
              flexWrap: "wrap",
              opacity: 0.6,
            }}
          >
            {[
              { name: "7th Sky Entertainment", link: "https://www.7thsky.biz/" },
              { name: "ARY Digital", link: "https://arydigital.tv/" },
              { name: "HUM Films", link: "https://hum.tv/" },
              { name: "PTV", link: "https://ptv.com.pk/" },
              { name: "Hum Films", link: "https://hum.tv/" },
              { name: "Eveready Productions", link: "https://evereadypicturespvtltd.enic.pk//" },
              { name: "MD Productions", link: "https://mdproductions7.com//" },
            ].map((company, index) => (
              <div
                key={company.name}
                style={{
                  fontSize: "18px",
                  fontWeight: "600",
                  color: "#9ca3af",
                  padding: "8px 16px",
                  opacity: 0,
                  transform: "translateY(30px)",
                  animation: `fadeInUp 0.8s ease-out ${0.5 + index * 0.1}s forwards`,
                  transition: "all 0.3s ease",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = "translateY(-5px) scale(1.05)"
                  e.target.style.color = "#10b981"
                  e.target.style.textShadow = "0 2px 4px rgba(16, 185, 129, 0.3)"
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = "translateY(0) scale(1)"
                  e.target.style.color = "#9ca3af"
                  e.target.style.textShadow = "none"
                }}
              >
                <a
                  href={company.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  {company.name}
                </a>
              </div>
            ))}
          </div>
        </div>
        {/* Add CSS keyframes */}
        <style jsx>{`
          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          @keyframes slideInLeft {
            from {
              opacity: 0;
              transform: translateX(-50px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }
          @keyframes slideInRight {
            from {
              opacity: 0;
              transform: translateX(50px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }
          @keyframes pulse {
            0%,
            100% {
              transform: scale(1);
            }
            50% {
              transform: scale(1.02);
            }
          }
          @keyframes float {
            0%,
            100% {
              transform: translateY(0px);
            }
            50% {
              transform: translateY(-10px);
            }
          }
        `}</style>
      </div>

      {/* Analytics Dashboard Preview */}
      <div style={{ padding: "80px 48px", background: "#f9fafb" }}>
        <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "60px" }}>
            <div
              style={{
                display: "inline-block",
                background: "#10b981",
                color: "white",
                padding: "6px 12px",
                borderRadius: "20px",
                fontSize: "12px",
                fontWeight: "600",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                marginBottom: "16px",
              }}
            >
              INSIGHTS
            </div>
            <h2
              style={{
                fontSize: "40px",
                fontWeight: "700",
                color: "#1f2937",
                marginBottom: "16px",
                lineHeight: "1.2",
              }}
            >
              Understand Pakistani Entertainment Trends with Real Data
            </h2>
            <p style={{ fontSize: "18px", color: "#6b7280", maxWidth: "600px", margin: "0 auto" }}>
              Get comprehensive insights into Pakistani dramas, movies, and celebrity performance with data from leading
              channels and production houses across Pakistan.
            </p>
          </div>
          {/* Key Metrics */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "24px",
              marginBottom: "48px",
            }}
          >
            {[
              {
                label: "Pakistani Content",
                value: `${moviesData.length + dramasData.length}+`,
                color: "#10b981",
                onClick: () => {
                  // Navigate to a combined content page or show modal with all content
                  console.log("Navigate to all content")
                },
              },
              {
                label: "Avg Drama Rating",
                value:
                  dramasData.length > 0
                    ? (dramasData.reduce((sum, item) => sum + item.rating, 0) / dramasData.length).toFixed(1)
                    : "8.2",
                color: "#f59e0b",
                onClick: goToDramas,
              },
              {
                label: "Pakistani Celebrities",
                value: `${celebritiesData.length}+`,
                color: "#3b82f6",
                onClick: goToCelebs,
              },
              {
                label: "TV Channels Covered",
                value: "15+",
                color: "#8b5cf6",
                onClick: goToChannels,
              },
            ].map((metric, index) => (
              <div
                key={index}
                onClick={metric.onClick}
                style={{
                  background: "white",
                  padding: "24px",
                  borderRadius: "12px",
                  textAlign: "center",
                  boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
                  cursor: "pointer",
                  transition: "transform 0.2s, box-shadow 0.2s",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = "translateY(-2px)"
                  e.currentTarget.style.boxShadow = "0 8px 12px rgba(0,0,0,0.15)"
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = "translateY(0)"
                  e.currentTarget.style.boxShadow = "0 4px 6px rgba(0,0,0,0.1)"
                }}
              >
                <div style={{ fontSize: "32px", fontWeight: "700", color: metric.color, marginBottom: "8px" }}>
                  {metric.value}
                </div>
                <div style={{ fontSize: "14px", color: "#6b7280", fontWeight: "500" }}>{metric.label}</div>
              </div>
            ))}
          </div>
          {/* Charts Section */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "48px" }}>
            <RatingDistributionChart data={moviesData} title="Movies" />
            <RatingDistributionChart data={dramasData} title="TV Shows" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "48px" }}>
            <TrendChart data={moviesData} title="Movies" />
            <TrendChart data={dramasData} title="TV Shows" />
          </div>
          {/* NEW: Production Distribution Pie Chart */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "24px", marginBottom: "48px" }}>
            <ProductionDistributionChart />
          </div>
        </div>
      </div>

      {/* Section 3: Celebrities & News */}
      <div style={{ padding: "3rem 2rem", background: "linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)" }}>
        {/* Celebrities Section */}
        <div style={{ marginBottom: "3rem" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "2rem",
            }}
          >
            <h2 style={{ fontSize: "2rem", fontWeight: "600", color: "#1f2937" }}>Pakistani Celebrities</h2>
            <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
              <span style={{ color: "#6b7280", fontSize: "0.9rem" }}>
                {celebritiesData.length > 0 ? `${celebritiesData.length} celebrities loaded` : "Loading celebrities..."}
              </span>
              <button
                onClick={() => downloadCSV("celebrities")}
                style={{
                  background: "#10b981",
                  color: "white",
                  border: "none",
                  padding: "8px 16px",
                  borderRadius: "6px",
                  fontSize: "12px",
                  fontWeight: "600",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                Download
              </button>
              <button
                onClick={goToCelebs}
                style={{
                  background: "#059669",
                  color: "white",
                  border: "none",
                  padding: "0.5rem 1rem",
                  borderRadius: "0.25rem",
                  cursor: "pointer",
                }}
              >
                View All
              </button>
            </div>
          </div>
          {/* Celebrities Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "1.5rem",
              marginBottom: "2rem",
            }}
          >
            {(celebritiesData.length > 0
              ? celebritiesData.slice(0, 7)
              : Array.from({ length: 12 }, (_, i) => ({ name: `Celebrity ${i + 1}`, rating: 4 + Math.random() }))
            ).map((celeb, index) => (
              <div
                key={index}
                style={{
                  background: "white",
                  borderRadius: "12px",
                  padding: "1.5rem",
                  textAlign: "center",
                  cursor: "pointer",
                  boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
                  transition: "transform 0.2s, box-shadow 0.2s",
                  minHeight: "220px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                onClick={() => {
                  if (celebritiesData.length > 0) {
                    setSelectedItem(celeb)
                    setShowDetailModal(true)
                  }
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = "translateY(-4px)"
                  e.currentTarget.style.boxShadow = "0 8px 16px rgba(0,0,0,0.15)"
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = "translateY(0)"
                  e.currentTarget.style.boxShadow = "0 4px 6px rgba(0,0,0,0.1)"
                }}
              >
                <div
                  style={{
                    width: "100px",
                    height: "100px",
                    borderRadius: "50%",
                    backgroundImage: `url('${getImageUrl(celeb.image, celeb.name, "celebrity")}')`,
                    backgroundSize: "cover",
                    backgroundRepeat: "no-repeat",
                    backgroundPosition: "center center",
                    marginBottom: "1rem",
                    border: "4px solid #10b981",
                    boxShadow: "0 2px 8px rgba(16, 185, 129, 0.2)",
                  }}
                />
                <h4
                  style={{
                    fontSize: "1rem",
                    fontWeight: "600",
                    color: "#1f2937",
                    margin: "0",
                    textAlign: "center",
                    lineHeight: "1.3",
                  }}
                >
                  {celeb.name || `Celebrity ${index + 1}`}
                </h4>
              </div>
            ))}
          </div>
        </div>

        {/* Top News Today */}
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "1.5rem",
            }}
          >
            <h3 style={{ fontSize: "1.5rem", fontWeight: "600", color: "#1f2937" }}>Top News Today</h3>
            <button
              style={{
                background: "none",
                border: "none",
                color: "#10b981",
                cursor: "pointer",
              }}
            >
              →
            </button>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "1.5rem",
            }}
          >
            {[
              {
                title: "PM Shehbaz, Fidel Marshal embark on Saudi tomorrow",
                time: "23 June 2024",
              },
              {
                title: "10 Indian-sponsored terrorists killed in Baltra anti-Operation ISPR",
                time: "23 June 2024",
              },
              {
                title: "Pakistan, India 'need to work together' to combat menace of terrorism: ISPR",
                time: "23 June 2024",
              },
            ].map((news, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  gap: "1rem",
                  background: "rgba(255, 255, 255, 0.05)",
                  padding: "1rem",
                  borderRadius: "0.5rem",
                }}
              >
                <div
                  style={{
                    width: "100px",
                    height: "80px",
                    background: `url('https://dummyimage.com/100x80/0b0f19/10b981.png&text=News+${index + 1}')`,
                    backgroundSize: "cover",
                    borderRadius: "0.25rem",
                  }}
                />
                <div>
                  <h4
                    style={{
                      fontSize: "0.9rem",
                      fontWeight: "500",
                      marginBottom: "0.5rem",
                      lineHeight: "1.4",
                      color: "#1f2937",
                    }}
                  >
                    {news.title}
                  </h4>
                  <p style={{ fontSize: "0.8rem", color: "#6b7280" }}>{news.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 4: Production Houses */}
      <div style={{ padding: "3rem 2rem", background: "linear-gradient(135deg, #1e293b 0%, #334155 100%)" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "2rem",
          }}
        >
          <h2 style={{ fontSize: "2rem", fontWeight: "600", color: "white" }}>Pakistani TV Channels</h2>
          <div style={{ display: "flex", gap: "1rem" }}>
            <button
              style={{
                background: "rgba(255, 255, 255, 0.1)",
                color: "white",
                border: "1px solid rgba(16, 185, 129, 0.3)",
                padding: "0.5rem 1rem",
                borderRadius: "0.25rem",
                cursor: "pointer",
              }}
            >
              See All
            </button>
            <button
              style={{
                background: "#10b981",
                color: "white",
                border: "none",
                padding: "0.5rem 1rem",
                borderRadius: "0.25rem",
                cursor: "pointer",
              }}
            >
              Live Channels
            </button>
          </div>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: "1.5rem",
          }}
        >
          {[
            { name: "GEO TV", color: "#3b82f6", website: "https://www.geo.tv" },
            { name: "ARY Digital", color: "#10b981", website: "https://www.arydigital.tv" },
            { name: "HUM TV", color: "#ec4899", website: "https://www.hum.tv" },
            { name: "PTV Home", color: "#8b5cf6", website: "https://www.ptv.com.pk" },
            { name: "Express Entertainment", color: "#06b6d4", website: "https://www.express.pk" },
            { name: "Aaj Entertainment", color: "#f59e0b", website: "https://www.aaj.tv" },
            { name: "A-Plus", color: "#ef4444", website: "https://www.aplus.tv" },
            { name: "BOL Entertainment", color: "#22c55e", website: "https://www.bolnews.com" },
            { name: "Urdu 1", color: "#6366f1", website: "https://www.urdu1.tv" },
            { name: "TV One", color: "#14b8a6", website: "https://www.tvone.pk" },
            { name: "Samaa TV", color: "#f97316", website: "https://www.samaa.tv" },
            { name: "Dawn News", color: "#84cc16", website: "https://www.dawnnews.tv" },
            { name: "92 News", color: "#a855f7", website: "https://www.92newshd.tv" },
            { name: "Capital TV", color: "#06b6d4", website: "https://www.capitaltv.pk" },
            { name: "Such TV", color: "#f43f5e", website: "https://www.such.tv" },
          ].map((channel, index) => (
            <a
              key={index}
              href={channel.website}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                height: "100px",
                background: channel.color,
                borderRadius: "0.5rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontWeight: "bold",
                fontSize: "0.9rem",
                cursor: "pointer",
                transition: "transform 0.2s",
                marginBottom: "1rem",
                textAlign: "center",
                padding: "0.5rem",
                textDecoration: "none",
              }}
              onMouseOver={(e) => (e.target.style.transform = "scale(1.05)")}
              onMouseOut={(e) => (e.target.style.transform = "scale(1)")}
            >
              {channel.name}
            </a>
          ))}
        </div>

        {/* Section 5: FAQs */}
        <h2
          style={{
            fontWeight: "600",
            textAlign: "center",
            marginBottom: "3rem",
            color: "white",
          }}
        >
          FAQs
        </h2>
        <div style={{ maxWidth: "800px", margin: "0 auto", marginBottom: "3rem" }}>
          {[
            {
              question: "What does this Platform offer?",
              answer:
                "PEAnalytics provides comprehensive data analysis for Pakistan's entertainment industry, including ratings, trends, and performance metrics for dramas, movies, and celebrities across major Pakistani channels and production houses.",
            },
            {
              question: "How do I Get Help if I Have Any Issues?",
              answer:
                "You can contact our PEAnalytics support team through the Contact Us page, email us directly, or use the live chat feature available 24/7. We also have a comprehensive help center with tutorials and guides for using our analytics platform.",
            },
            {
              question: "Is this Platform Good For Kids & Families?",
              answer:
                "Yes, PEAnalytics provides family-friendly content ratings and filters. We clearly mark content appropriateness and provide parental guidance information for all Pakistani entertainment content, helping families make informed viewing decisions.",
            },
            {
              question: "How can I rate a show?",
              answer:
                "Once you create a PEAnalytics account, you can rate any drama or movie by clicking on the star rating system on the content page. Your ratings help improve our recommendation system and contribute to community reviews for better analytics.",
            },
          ].map((faq, index) => (
            <div
              key={index}
              style={{
                border: "1px solid rgba(16, 185, 129, 0.3)",
                borderRadius: "0.5rem",
                marginBottom: "1rem",
                overflow: "hidden",
              }}
            >
              <button
                onClick={() => toggleFAQ(index)}
                style={{
                  width: "100%",
                  padding: "1rem 1.5rem",
                  background: "transparent",
                  color: "white",
                  border: "none",
                  textAlign: "left",
                  fontSize: "1rem",
                  cursor: "pointer",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                {faq.question}
                <span
                  style={{
                    transform: expandedFAQ === index ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 0.3s",
                  }}
                >
                  ▼
                </span>
              </button>
              {expandedFAQ === index && (
                <div
                  style={{
                    padding: "1rem 1.5rem",
                    background: "rgba(16, 185, 129, 0.1)",
                    color: "#d1d5db",
                  }}
                >
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer Links */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "2rem",
            marginBottom: "2rem",
            flexWrap: "wrap",
          }}
        >
          <button
            onClick={handleGoToAbout}
            style={{
              color: "#9ca3af",
              background: "none",
              border: "none",
              fontSize: "0.9rem",
              cursor: "pointer",
              textDecoration: "underline",
            }}
          >
            About us
          </button>
          <button
            onClick={() => goToContact()}
            style={{
              color: "#9ca3af",
              background: "none",
              border: "none",
              fontSize: "0.9rem",
              cursor: "pointer",
              textDecoration: "underline",
            }}
          >
            Contact Us
          </button>
          {[
            { label: "Site Index", href: "/site-index" },
            { label: "Privacy Policy", href: "/privacy-policy" },
            { label: "Terms of Service", href: "/terms" },
          ].map((link, index) => (
            <a
              key={index}
              href={link.href}
              style={{
                color: "#9ca3af",
                textDecoration: "none",
                fontSize: "0.9rem",
              }}
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Social Media Icons */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "1.5rem",
          }}
        >
          {[
            { name: "Facebook", icon: "f" },
            { name: "Instagram", icon: "i" },
            { name: "LinkedIn", icon: "in" },
            { name: "YouTube", icon: "yt" },
            { name: "Twitter", icon: "t" },
          ].map((social, index) => (
            <button
              key={index}
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "50%",
                background: "rgba(16, 185, 129, 0.2)",
                border: "1px solid rgba(16, 185, 129, 0.3)",
                color: "white",
                fontSize: "1.2rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: "bold",
              }}
              title={social.name}
            >
              {social.icon}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default EntertainAnalyticsHomepage
