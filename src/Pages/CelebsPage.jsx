"use client"
import { useState, useEffect, useRef } from "react"

const CelebsPage = ({ goToHome, goToSignup, goToLogin, goToAbout, goToContact, goToDramas, goToMovies, goToCelebs, userProfile, isLoggedIn, onLogout, goToUserProfile, selectedCelebName }) => {
  const [celebsData, setCelebsData] = useState([])
  const [filteredCelebs, setFilteredCelebs] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [selectedCeleb, setSelectedCeleb] = useState(null)
  // Note: Removed followerCounts state since we're reading from CSV
  const [currentPage, setCurrentPage] = useState(1);
  const celebsPerPage = 50;
  const [isTransitioning, setIsTransitioning] = useState(false);
  const transitionDuration = 400; // ms
  
  // Search and Profile functionality
  const [showProfile, setShowProfile] = useState(false)
  const [showSearchInput, setShowSearchInput] = useState(false)
  const [searchResults, setSearchResults] = useState([])
  const [showSearchResults, setShowSearchResults] = useState(false)

  // Navigate to user profile
  const navigateToProfile = () => {
    if (goToUserProfile) {
      goToUserProfile();
    }
    setShowProfile(false);
  };

  // Handle logout
  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    }
    setShowProfile(false);
  };

  // Search functionality
  const handleSearch = (query) => {
    setSearchTerm(query);
    if (!query.trim()) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }
    const results = [];
    const searchQuery = query.toLowerCase();

    // Search in celebs
    celebsData.forEach(celeb => {
      if (
        celeb.name?.toLowerCase().includes(searchQuery) ||
        celeb.profession?.toLowerCase().includes(searchQuery) ||
        celeb.nationality?.toLowerCase().includes(searchQuery)
      ) {
        results.push({
          ...celeb,
          type: 'celebrity',
          displayTitle: celeb.name
        });
      }
    });

    setSearchResults(results.slice(0, 10)); // Limit to 10 results
    setShowSearchResults(results.length > 0);
  };

  // Handle search result click
  const handleSearchResultClick = (result) => {
    if (result.type === 'celebrity') {
      setSelectedCeleb(result);
      setShowDetailModal(true);
    }
    setShowSearchResults(false);
    setShowSearchInput(false);
    setSearchTerm("");
  };

  // Improved CSV parser that handles quoted fields
  const parseCSV = (csvText) => {
    const lines = csvText.split("\n").filter((line) => line.trim())
    if (lines.length === 0) return []

    // Parse headers
    const headers = parseCSVLine(lines[0])
    console.log("CSV Headers:", headers) // Debug log

    const data = []
    for (let i = 1; i < lines.length; i++) {
      const values = parseCSVLine(lines[i])
      const row = {}
      headers.forEach((header, index) => {
        row[header] = values[index] || ""
      })
      if (row[headers[0]]) {
        // Only add if first column has data
        data.push(row)
      }
    }
    console.log("Parsed CSV Data:", data.slice(0, 3)) // Debug log
    return data
  }

  // Helper function to parse a single CSV line with proper quote handling
  const parseCSVLine = (line) => {
    const result = []
    let current = ""
    let inQuotes = false
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i]
      
      if (char === '"') {
        inQuotes = !inQuotes
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim())
        current = ""
      } else {
        current += char
      }
    }
    
    // Add the last field
    result.push(current.trim())
    
    // Remove quotes from all fields
    return result.map(field => field.replace(/^"|"$/g, ""))
  }

  // Process celebrity data - handle any column structure
  const processCelebData = (celeb) => {
    const keys = Object.keys(celeb)

    // Try to find name column
    const nameKey = keys.find(k => k.toLowerCase().includes("name")) || keys[0]

    // Try to find other relevant columns
    const ageKey = keys.find((k) => k.toLowerCase().includes("age"))
    const birthKey = keys.find((k) => k.toLowerCase().includes("birth") || k.toLowerCase().includes("born"))
    const moviesKey = keys.find((k) => k.toLowerCase().includes("movie") || k.toLowerCase().includes("film"))
    const dramasKey = keys.find((k) => k.toLowerCase().includes("drama") || k.toLowerCase().includes("serial"))
    const bioKey = keys.find((k) => k.toLowerCase().includes("bio") || k.toLowerCase().includes("about"))
    const photoKey = keys.find((k) => k.toLowerCase().includes("photo"))
    const instagramKey = keys.find((k) => k.toLowerCase().includes("instagram"))
    const followersKey = keys.find((k) => k.toLowerCase().includes("followers_count"))

    const name = celeb[nameKey] || "Unknown"
    
    return {
      ...celeb,
      name: name,
      age: celeb[ageKey] || "",
      birth: celeb[birthKey] || "",
      movies: celeb[moviesKey] || "",
      dramas: celeb[dramasKey] || "",
      bio: celeb[bioKey] || "",
      image: celeb[photoKey] || `/placeholder.svg?height=200&width=150&text=${encodeURIComponent(name || "Actor")}`,
      instagramUsername: celeb[instagramKey] || "",
      followersCount: celeb[followersKey] || "N/A" // Use followers count from CSV
    }
  }

  // Note: Removed fetchInstagramFollowers function since we're reading from CSV

  // Load CSV data
  const loadCelebData = async () => {
    setLoading(true)
    try {
      console.log("Fetching CSV data...")
      const response = await fetch("/data/pakistani_celebrities.csv")
      console.log("Response status:", response.status)

      if (response.ok) {
        const csvText = await response.text()
        console.log("CSV Text length:", csvText.length)
        console.log("First 200 chars:", csvText.substring(0, 200))

        const rawData = parseCSV(csvText)
        console.log("Raw data count:", rawData.length)

        const processedData = rawData.map(processCelebData)
        console.log("Processed data:", processedData.slice(0, 2))

        setCelebsData(processedData)
        setFilteredCelebs(processedData)
        
        // Note: Removed Instagram followers fetching since we're reading from CSV
      } else {
        console.error("Failed to fetch CSV:", response.status)
        // Fallback data
        const fallbackData = [
          {
            name: "Fawad Khan",
            age: "42",
            movies: "Khoobsurat, Kapoor & Sons",
            dramas: "Humsafar, Zindagi Gulzar Hai",
          },
          { name: "Mahira Khan", age: "39", movies: "Bol, Raees", dramas: "Humsafar, Shehr-e-Zaat" },
          { name: "Fahad Mustafa", age: "40", movies: "Na Maloom Afraad", dramas: "Main Abdul Qadir Hoon" },
        ].map(processCelebData)
        setCelebsData(fallbackData)
        setFilteredCelebs(fallbackData)
      }
    } catch (error) {
      console.error("Error loading CSV:", error)
      // Fallback data
      const fallbackData = [
        { name: "Fawad Khan", age: "42", movies: "Khoobsurat, Kapoor & Sons", dramas: "Humsafar, Zindagi Gulzar Hai" },
        { name: "Mahira Khan", age: "39", movies: "Bol, Raees", dramas: "Humsafar, Shehr-e-Zaat" },
        { name: "Fahad Mustafa", age: "40", movies: "Na Maloom Afraad", dramas: "Main Abdul Qadir Hoon" },
      ].map(processCelebData)
      setCelebsData(fallbackData)
      setFilteredCelebs(fallbackData)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCelebData()
  }, [])

  // Auto-open modal if selectedCelebName is provided
  useEffect(() => {
    if (selectedCelebName && typeof selectedCelebName === 'string' && celebsData.length > 0) {
      const celeb = celebsData.find(c => c.name && c.name.toLowerCase() === selectedCelebName.toLowerCase());
      if (celeb) {
        setSelectedCeleb(celeb);
        setShowDetailModal(true);
      }
    }
  }, [selectedCelebName, celebsData]);

  // Note: Removed API call since we're reading from CSV file directly

  // Remove followers fetching from useEffect and grid
  // Add state for modal follower count
  // Note: Removed unused state variables

  // Note: Removed modal follower fetching since we're reading from CSV

  // Search functionality
  useEffect(() => {
    if (searchTerm) {
      const filtered = celebsData.filter(
        (celeb) =>
          (celeb.name && celeb.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (celeb.movies && celeb.movies.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (celeb.dramas && celeb.dramas.toLowerCase().includes(searchTerm.toLowerCase())),
      )
      setFilteredCelebs(filtered)
    } else {
      setFilteredCelebs(celebsData)
    }
  }, [searchTerm, celebsData])

  // Calculate paginated celebrities
  const totalPages = Math.ceil(filteredCelebs.length / celebsPerPage);
  const paginatedCelebs = filteredCelebs.slice(
    (currentPage - 1) * celebsPerPage,
    currentPage * celebsPerPage
  );

  // Reset to first page when search/filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, celebsData]);

  // Custom page change handler for transition
  const handlePageChange = (page) => {
    if (page === currentPage) return;
    window.scrollTo({ top: 0, behavior: 'auto' }); // Instantly scroll to top before transition
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentPage(page);
      setIsTransitioning(false);
    }, transitionDuration);
  };

  // Update CelebDetailModal to show followers
  const CelebDetailModal = () => {
    if (!showDetailModal || !selectedCeleb) return null

    return (
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(0, 0, 0, 0.8)",
          zIndex: 1000,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem",
          overflowY: "auto",
        }}
        onClick={() => setShowDetailModal(false)}
      >
        {/* Hide scrollbar for modal content */}
        <style>{`
          .celeb-modal-content::-webkit-scrollbar { display: none; }
          .celeb-modal-content { scrollbar-width: none; -ms-overflow-style: none; }
        `}</style>
        <div
          className="celeb-modal-content"
          style={{
            background: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(20px)",
            borderRadius: "1rem",
            padding: "2rem",
            maxWidth: "500px",
            width: "100%",
            color: "#1f2937",
            margin: "40px 0",
            maxHeight: "80vh",
            overflowY: "auto",
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            boxShadow: "0 20px 40px rgba(0, 0, 0, 0.15)",
            border: "1px solid rgba(16, 185, 129, 0.2)",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div
            style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}
          >
            <h2 style={{ fontSize: "1.8rem", fontWeight: "700", color: "#10b981", textShadow: "0 2px 4px rgba(16, 185, 129, 0.1)" }}>{selectedCeleb.name}</h2>
            <button
              onClick={() => setShowDetailModal(false)}
              style={{
                background: "#10b981",
                color: "white",
                border: "none",
                padding: "0.5rem 0.75rem",
                borderRadius: "0.5rem",
                cursor: "pointer",
                fontSize: "1rem",
                fontWeight: "600",
                boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.target.style.background = "#059669"
                e.target.style.transform = "translateY(-2px)"
                e.target.style.boxShadow = "0 6px 16px rgba(16, 185, 129, 0.4)"
              }}
              onMouseLeave={(e) => {
                e.target.style.background = "#10b981"
                e.target.style.transform = "translateY(0)"
                e.target.style.boxShadow = "0 4px 12px rgba(16, 185, 129, 0.3)"
              }}
            >
              ✕
            </button>
          </div>

          <div
            style={{
              width: "150px",
              height: "200px",
              background: `url('${selectedCeleb.image}')`,
              backgroundSize: "cover",
              borderRadius: "0.75rem",
              margin: "0 auto 1.5rem",
              border: "3px solid #10b981",
              boxShadow: "0 8px 20px rgba(16, 185, 129, 0.2)",
            }}
          />

          {/* Followers in modal */}
          <div style={{
            fontSize: "1rem",
            marginBottom: "1rem",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            backgroundColor: "rgba(16, 185, 129, 0.1)",
            padding: "8px 12px",
            borderRadius: "8px",
            color: "#10b981",
            border: "1px solid rgba(16, 185, 129, 0.2)",
            fontWeight: "500"
          }}>
            <span role="img" aria-label="instagram">📸</span>
            <span>Instagram Followers: {selectedCeleb.followersCount || 'N/A'}</span>
          </div>

          {selectedCeleb.age && (
            <p style={{ marginBottom: "1rem", fontSize: "1rem", color: "#374151" }}>
              <strong style={{ color: "#10b981", fontWeight: "600" }}>Age:</strong> {selectedCeleb.age}
            </p>
          )}

          {selectedCeleb.birth && (
            <p style={{ marginBottom: "1rem", fontSize: "1rem", color: "#374151" }}>
              <strong style={{ color: "#10b981", fontWeight: "600" }}>Birth:</strong> {selectedCeleb.birth}
            </p>
          )}

          {selectedCeleb.movies && (
            <p style={{ marginBottom: "1rem", fontSize: "1rem", color: "#374151" }}>
              <strong style={{ color: "#10b981", fontWeight: "600" }}>Movies:</strong> {selectedCeleb.movies}
            </p>
          )}

          {selectedCeleb.dramas && (
            <p style={{ marginBottom: "1rem", fontSize: "1rem", color: "#374151" }}>
              <strong style={{ color: "#10b981", fontWeight: "600" }}>Dramas:</strong> {selectedCeleb.dramas}
            </p>
          )}

          {selectedCeleb.bio && (
            <div style={{ 
              marginBottom: "1.5rem", 
              padding: "1rem", 
              backgroundColor: "rgba(16, 185, 129, 0.05)", 
              borderRadius: "8px",
              border: "1px solid rgba(16, 185, 129, 0.1)"
            }}>
              <strong style={{ color: "#10b981", fontWeight: "600", fontSize: "1.1rem" }}>Bio:</strong>
              <p style={{ marginTop: "0.5rem", color: "#374151", lineHeight: "1.6" }}>{selectedCeleb.bio}</p>
            </div>
          )}

          {/* Show all other data */}
          {Object.entries(selectedCeleb).map(([key, value]) => {
            // Skip these fields: name, age, birth, movies, dramas, bio, image, photo, followers_count, followersCount
            if (["name", "age", "birth", "movies", "dramas", "bio", "image", "photo", "followers_count", "followersCount"].includes(key) || !value) return null
            
            // Special handling for Wikipedia URL to make it clickable
            if (key.toLowerCase().includes("wikipedia")) {
              return (
                <p key={key} style={{ marginBottom: "0.5rem", fontSize: "0.9rem", color: "#374151" }}>
                  <strong style={{ color: "#10b981", fontWeight: "500" }}>{key}:</strong>{" "}
                  <a 
                    href={value} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    style={{ 
                      color: "#3b82f6", 
                      textDecoration: "underline",
                      cursor: "pointer"
                    }}
                    onMouseEnter={(e) => e.target.style.color = "#1d4ed8"}
                    onMouseLeave={(e) => e.target.style.color = "#3b82f6"}
                  >
                    {value}
                  </a>
                </p>
              )
            }
            
            return (
              <p key={key} style={{ marginBottom: "0.5rem", fontSize: "0.9rem", color: "#374151" }}>
                <strong style={{ color: "#10b981", fontWeight: "500" }}>{key}:</strong> {value}
              </p>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div style={{
      background: "#ffffff",
      minHeight: "100vh",
      color: "#1f2937",
    }}>
      <CelebDetailModal />

      {/* Loading */}
      {loading && (
        <div style={{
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
        }}>
          <div style={{ color: "white", fontSize: "1.2rem" }}>Loading Celebrities...</div>
        </div>
      )}

      {/* Navigation */}
<nav
  style={{
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "20px 48px",
    background: "rgba(15, 23, 42, 0.95)",
    backdropFilter: "blur(20px)",
    borderBottom: "1px solid rgba(16, 185, 129, 0.2)",
    boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
    position: "sticky",
    top: 0,
    zIndex: 4000,
  }}
>
  <div style={{ display: "flex", alignItems: "center", gap: "48px" }}>
    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
      <div
        style={{
          width: "42px",
          height: "42px",
          borderRadius: "12px",
          background: "linear-gradient(135deg, #10b981, #059669)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          fontWeight: "bold",
          fontSize: "20px",
          boxShadow: "0 4px 15px rgba(16, 185, 129, 0.4)",
        }}
      >
        PE
      </div>
      <span style={{ fontSize: "26px", fontWeight: "700", color: "#10b981", textShadow: "0 2px 4px rgba(16, 185, 129, 0.2)" }}>PEAnalytics</span>
    </div>
    <div style={{ display: "flex", gap: "8px" }}>
      {[
        { label: "Home", onClick: goToHome },
        { label: "Dramas", onClick: goToDramas },
        { label: "Movies", onClick: goToMovies },
        { label: "Celebrity", onClick: () => {} },
        { label: "Channels", onClick: () => alert('Channels coming soon') },
        { label: "News", onClick: () => alert('News coming soon') },
      ].map((item) => (
        <button
          key={item.label}
          onClick={item.onClick}
          style={{
            background: "rgba(16, 185, 129, 0.1)",
            border: "1px solid rgba(16, 185, 129, 0.2)",
            color: "#e2e8f0",
            fontSize: "16px",
            fontWeight: "500",
            cursor: "pointer",
            padding: "12px 20px",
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
            placeholder="Search celebrities..."
            value={searchTerm}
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
              backdropFilter: "blur(10px)"
            }}
            onBlur={() => {
              setTimeout(() => {
                setShowSearchResults(false);
                setShowSearchInput(false);
              }, 200);
            }}
          />
          <button
            onClick={() => {
              setShowSearchInput(false);
              setSearchTerm("");
              setShowSearchResults(false);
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
              justifyContent: "center"
            }}
          >
            ✕
          </button>
                           
          {/* Search Results Dropdown */}
          {showSearchResults && searchResults.length > 0 && (
            <div style={{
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
              zIndex: 1000,
              marginTop: "8px"
            }}>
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
                    color: "#e2e8f0"
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = "rgba(16, 185, 129, 0.1)"}
                  onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                >
                  <div style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    background: "#10b981",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    fontSize: "12px",
                    fontWeight: "bold"
                  }}>
                    ⭐
                  </div>
                  <div>
                    <div style={{ fontWeight: "600", color: "#ffffff" }}>
                      {result.displayTitle}
                    </div>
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
            backdropFilter: "blur(10px)"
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
                 
    {/* Auth Buttons / User Logo */}
    {isLoggedIn ? (
      // User Profile with Dropdown
      <div style={{ position: "relative" }}>
        <div
          onClick={() => setShowProfile(!showProfile)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            cursor: "pointer",
            padding: "8px 12px",
            borderRadius: "25px",
            transition: "all 0.3s ease",
            border: "2px solid rgba(16, 185, 129, 0.2)",
            background: "rgba(16, 185, 129, 0.1)",
            backdropFilter: "blur(10px)"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = "#10b981"
            e.currentTarget.style.background = "rgba(16, 185, 129, 0.2)"
            e.currentTarget.style.transform = "translateY(-2px)"
            e.currentTarget.style.boxShadow = "0 4px 15px rgba(16, 185, 129, 0.3)"
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "rgba(16, 185, 129, 0.2)"
            e.currentTarget.style.background = "rgba(16, 185, 129, 0.1)"
            e.currentTarget.style.transform = "translateY(0)"
            e.currentTarget.style.boxShadow = "none"
          }}
        >
          <div style={{
            width: "36px",
            height: "36px",
            borderRadius: "50%",
            background: (userProfile?.avatar || userProfile?.photoURL || userProfile?.profilePic || userProfile?.image || userProfile?.picture) ? `url('${userProfile?.avatar || userProfile?.photoURL || userProfile?.profilePic || userProfile?.image || userProfile?.picture}')` : "linear-gradient(135deg, #10b981, #059669)",
            backgroundSize: "cover",
            backgroundPosition: "center",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontWeight: "bold",
            fontSize: "16px",
            border: "2px solid #10b981",
            boxShadow: "0 2px 8px rgba(16, 185, 129, 0.3)"
          }}>
            {!(userProfile?.avatar || userProfile?.photoURL || userProfile?.profilePic || userProfile?.image || userProfile?.picture) && (userProfile?.fullname ? userProfile.fullname.charAt(0).toUpperCase() : 'U')}
          </div>
        </div>
                         
        {/* Profile Dropdown */}
        {showProfile && (
          <div style={{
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
            zIndex: 5000,
            overflow: "hidden",
            padding: "0 0 18px 0",
            display: "flex",
            flexDirection: "column",
            alignItems: "center"
          }}>
            <div style={{
              padding: "32px 0 18px 0",
              borderBottom: "1px solid rgba(16, 185, 129, 0.2)",
              width: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "10px",
              background: "linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(16, 185, 129, 0.05) 100%)"
            }}>
              <div style={{
                width: "90px",
                height: "90px",
                borderRadius: "50%",
                background: (userProfile?.avatar || userProfile?.photoURL || userProfile?.profilePic || userProfile?.image || userProfile?.picture) ? `url('${userProfile?.avatar || userProfile?.photoURL || userProfile?.profilePic || userProfile?.image || userProfile?.picture}')` : "linear-gradient(135deg, #10b981, #059669)",
                backgroundSize: "cover",
                backgroundPosition: "center",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontWeight: "bold",
                fontSize: "2.5rem",
                border: "4px solid #10b981",
                boxShadow: "0 4px 20px rgba(16,185,129,0.3)"
              }}>
                {!(userProfile?.avatar || userProfile?.photoURL || userProfile?.profilePic || userProfile?.image || userProfile?.picture) && (userProfile?.fullname?.charAt(0).toUpperCase() || userProfile?.username?.charAt(0).toUpperCase() || "U")}
              </div>
              <div style={{ fontWeight: 700, color: "#ffffff", fontSize: "1.25rem" }}>
                {userProfile?.fullname || 'User'}
              </div>
              <div style={{ color: "#9ca3af", fontSize: "1rem" }}>
                {userProfile?.email || ''}
              </div>
            </div>
            <div style={{ width: "100%", padding: "18px 0 0 0", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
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
                  backdropFilter: "blur(10px)"
                }}
                onMouseEnter={e => { 
                  e.target.style.background = "linear-gradient(135deg, #10b981, #059669)"; 
                  e.target.style.color = "#ffffff"; 
                  e.target.style.borderColor = "#10b981";
                }}
                onMouseLeave={e => { 
                  e.target.style.background = "rgba(16, 185, 129, 0.1)"; 
                  e.target.style.color = "#10b981"; 
                  e.target.style.borderColor = "rgba(16, 185, 129, 0.2)";
                }}
              >
                <span style={{ fontSize: "1.2em", display: "flex", alignItems: "center", marginLeft: "10px" }}>
                  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 11a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round"/>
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
                  backdropFilter: "blur(10px)"
                }}
                onMouseEnter={e => { 
                  e.target.style.background = "#dc2626"; 
                  e.target.style.color = "#ffffff";
                  e.target.style.borderColor = "#dc2626";
                }}
                onMouseLeave={e => { 
                  e.target.style.background = "rgba(220, 38, 38, 0.1)"; 
                  e.target.style.color = "#dc2626";
                  e.target.style.borderColor = "rgba(220, 38, 38, 0.2)";
                }}
              >
                <span style={{ fontSize: "1.2em", display: "flex", alignItems: "center", marginLeft: "10px" }}>
                  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H7a2 2 0 01-2-2V7a2 2 0 012-2h4a2 2 0 012 2v1" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </span>
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    ) : (
      // Login / Signup Buttons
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
            boxShadow: "0 4px 15px rgba(16, 185, 129, 0.3)"
          }}
          onMouseEnter={e => {
            e.target.style.transform = "translateY(-2px)"
            e.target.style.boxShadow = "0 8px 25px rgba(16, 185, 129, 0.4)"
          }}
          onMouseLeave={e => {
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
            backdropFilter: "blur(10px)"
          }}
          onMouseEnter={e => {
            e.target.style.background = "#10b981"
            e.target.style.color = "white"
            e.target.style.transform = "translateY(-2px)"
            e.target.style.boxShadow = "0 8px 25px rgba(16, 185, 129, 0.3)"
          }}
          onMouseLeave={e => {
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

      {/* Header */}
      <div style={{ padding: "2rem", textAlign: "center" }}>
        <h1 style={{ fontSize: "2.5rem", fontWeight: "bold", marginBottom: "1rem", color: "#1f2937" }}>Pakistani Celebrities</h1>
        <p style={{ fontSize: "1rem", color: "#6b7280", marginBottom: "2rem" }}>
          Discover talented actors and actresses from Pakistan
        </p>

        {/* Simple Search */}
        <div style={{ maxWidth: "400px", margin: "0 auto", position: "relative" }}>
          <input
            type="text"
            placeholder="Search celebrities..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: "100%",
              padding: "1rem",
              background: "white",
              border: "1px solid #d1d5db",
              borderRadius: "0.5rem",
              color: "#1f2937",
              fontSize: "1rem",
            }}
          />
        </div>

        {/* Results count */}
        <p style={{ marginTop: "1rem", color: "#6b7280" }}>{filteredCelebs.length} celebrities found</p>
      </div>

      {/* Celebrities Grid */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "2rem",
          justifyContent: "center",
          marginBottom: "2rem",
          paddingBottom: "1rem",
          opacity: isTransitioning ? 0 : 1,
          transition: `opacity ${transitionDuration}ms ease`,
        }}
      >
        {paginatedCelebs.map((celeb, index) => (
          <div
            key={index + (currentPage - 1) * celebsPerPage}
            style={{
              minWidth: "200px",
              textAlign: "center",
              cursor: "pointer",
              background: "white",
              borderRadius: 12,
              padding: 16,
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
              border: "1px solid #e5e7eb",
            }}
            onClick={() => {
              setSelectedCeleb(celeb)
              setShowDetailModal(true)
            }}
          >
            <img
              src={celeb.image || `https://picsum.photos/100/130?random=${index + (currentPage - 1) * celebsPerPage}&blur=0&grayscale=0`}
              alt={celeb.name}
              style={{ 
                width: 120, 
                height: 150, 
                objectFit: "cover", 
                objectPosition: "center",
                borderRadius: 8, 
                marginBottom: 8,
                imageRendering: "-webkit-optimize-contrast",
                imageRendering: "crisp-edges",
                imageRendering: "pixelated",
                backfaceVisibility: "hidden",
                transform: "translateZ(0)",
                willChange: "transform",
                transition: "transform 0.2s ease",
                filter: "none",
                WebkitFilter: "none",
                imageOrientation: "from-image",
                WebkitImageSmoothing: "none",
                MozImageSmoothing: "none",
                imageSmoothing: "none"
              }}
              loading="lazy"
              decoding="async"
              onError={(e) => {
                e.target.src = `https://picsum.photos/100/130?random=${index + (currentPage - 1) * celebsPerPage}&blur=0&grayscale=0`
              }}
            />
            <h3 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: 4, color: "#1f2937" }}>{celeb.name}</h3>
            <button
              style={{
                background: "#10b981",
                color: "white",
                border: "none",
                padding: "0.5rem 1rem",
                borderRadius: "0.25rem",
                fontSize: "0.8rem",
                cursor: "pointer",
                transition: "background-color 0.2s",
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = "#059669"}
              onMouseLeave={(e) => e.target.style.backgroundColor = "#10b981"}
            >
              See Details
            </button>
          </div>
        ))}
      </div>
      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "2rem", gap: 8, alignItems: "center" }}>
          {/* Previous Button */}
          {currentPage > 1 && (
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              style={{
                padding: "0.5rem 1rem",
                margin: 2,
                borderRadius: 4,
                border: "1px solid #d1d5db",
                background: "white",
                color: "#6b7280",
                fontWeight: 500,
                cursor: "pointer"
              }}
            >
              ← Previous
            </button>
          )}

          {/* Page Numbers */}
          {(() => {
            const pages = [];
            const maxVisible = 5; // Show max 5 page numbers
            let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
            let endPage = Math.min(totalPages, startPage + maxVisible - 1);
            
            // Adjust start if we're near the end
            if (endPage - startPage + 1 < maxVisible) {
              startPage = Math.max(1, endPage - maxVisible + 1);
            }

            // Add first page and ellipsis if needed
            if (startPage > 1) {
              pages.push(
                <button
                  key={1}
                  onClick={() => handlePageChange(1)}
                  style={{
                    padding: "0.5rem 1rem",
                    margin: 2,
                    borderRadius: 4,
                    border: "1px solid #d1d5db",
                    background: "white",
                    color: "#6b7280",
                    fontWeight: 500,
                    cursor: "pointer"
                  }}
                >
                  1
                </button>
              );
              if (startPage > 2) {
                pages.push(
                  <span key="ellipsis1" style={{ padding: "0.5rem", color: "#6b7280" }}>
                    ...
                  </span>
                );
              }
            }

            // Add visible page numbers
            for (let i = startPage; i <= endPage; i++) {
              pages.push(
                <button
                  key={i}
                  onClick={() => handlePageChange(i)}
                  style={{
                    padding: "0.5rem 1rem",
                    margin: 2,
                    borderRadius: 4,
                    border: i === currentPage ? "2px solid #10b981" : "1px solid #d1d5db",
                    background: i === currentPage ? "#10b981" : "white",
                    color: i === currentPage ? "white" : "#6b7280",
                    fontWeight: i === currentPage ? 700 : 500,
                    cursor: "pointer"
                  }}
                  disabled={i === currentPage}
                >
                  {i}
                </button>
              );
            }

            // Add last page and ellipsis if needed
            if (endPage < totalPages) {
              if (endPage < totalPages - 1) {
                pages.push(
                  <span key="ellipsis2" style={{ padding: "0.5rem", color: "#6b7280" }}>
                    ...
                  </span>
                );
              }
              pages.push(
                <button
                  key={totalPages}
                  onClick={() => handlePageChange(totalPages)}
                  style={{
                    padding: "0.5rem 1rem",
                    margin: 2,
                    borderRadius: 4,
                    border: "1px solid #d1d5db",
                    background: "white",
                    color: "#6b7280",
                    fontWeight: 500,
                    cursor: "pointer"
                  }}
                >
                  {totalPages}
                </button>
              );
            }

            return pages;
          })()}

          {/* Next Button */}
          {currentPage < totalPages && (
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              style={{
                padding: "0.5rem 1rem",
                margin: 2,
                borderRadius: 4,
                border: "1px solid #d1d5db",
                background: "white",
                color: "#6b7280",
                fontWeight: 500,
                cursor: "pointer"
              }}
            >
              Next →
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default CelebsPage
