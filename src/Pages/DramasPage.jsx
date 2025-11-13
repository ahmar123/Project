"use client"

import { useState, useEffect } from "react"
import "./DramasPage.css"
import DramaDetailPage from "./DramaDetailPage"

const DramasPage = ({
  goToHome,
  goToSignup,
  goToLogin,
  goToAbout,
  goToContact,
  goToDramas,
  goToMovies,
  goToCelebs,
  userProfile,
  isLoggedIn,
  onLogout,
  goToUserProfile,
}) => {
  const [selectedDrama, setSelectedDrama] = useState(null)
  const [dramas, setDramas] = useState([])
  const [filteredDramas, setFilteredDramas] = useState([])
  const [genres, setGenres] = useState([])
  const [selectedGenre, setSelectedGenre] = useState("All Genres")
  const [selectedYear, setSelectedYear] = useState("All Years")
  const [selectedDirector, setSelectedDirector] = useState("")
  const [selectedWriter, setSelectedWriter] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const dramasPerPage = 30
  const [totalPages, setTotalPages] = useState(1)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const transitionDuration = 400 // ms
  const [showProfile, setShowProfile] = useState(false)
  const [showSearchInput, setShowSearchInput] = useState(false)
  const [searchResults, setSearchResults] = useState([])
  const [showSearchResults, setShowSearchResults] = useState(false)
  const [initialDramas, setInitialDramas] = useState([])
  const [selectedActor, setSelectedActor] = useState("")
  const [activeGenreFilter, setActiveGenreFilter] = useState("")
  const [isSearchMode, setIsSearchMode] = useState(false)

  // TMDb API Configuration
  const TMDB_API_KEY = 'a3f85f25823a998d7304ea8c3acd0a8c'
  const TMDB_BASE_URL = 'https://api.themoviedb.org/3'

  // Process show data from API response
  const processShowData = async (shows) => {
    const processedShows = [];
    
    for (const show of shows) {
      try {
        // Only include Pakistani content
        if (!(show.origin_country?.includes('PK') || show.original_language === 'ur')) continue;
        
        const detailsResponse = await fetch(
          `${TMDB_BASE_URL}/tv/${show.id}?api_key=${TMDB_API_KEY}&append_to_response=credits`
        );
        
        if (!detailsResponse.ok) continue;
        
        const details = await detailsResponse.json();
        
        processedShows.push({
          id: show.id,
          title: show.name,
          year: show.first_air_date ? new Date(show.first_air_date).getFullYear() : 'N/A',
          genre: show.genre_ids && show.genre_ids.length > 0 
            ? (genres.find(g => g.id === show.genre_ids[0])?.name || 'Drama')
            : 'Drama',
          genres: show.genre_ids 
            ? show.genre_ids.map(id => genres.find(g => g.id === id)?.name).filter(Boolean)
            : ['Drama'],
          actor: details.credits?.cast?.[0]?.name || 'Unknown',
          director: details.credits?.crew?.find(p => p.job === 'Director')?.name || 'Unknown',
          rating: show.vote_average ? show.vote_average.toFixed(1) : 'N/A',
          description: show.overview || 'No description available',
          poster_image: show.poster_path 
            ? `https://image.tmdb.org/t/p/w500${show.poster_path}`
            : `https://via.placeholder.com/300x450?text=${encodeURIComponent(show.name || 'No+Image')}`,
          trailerUrl: '',
          imdbID: show.id.toString(),
          origin_country: show.origin_country || []
        });
      } catch (err) {
        console.error('Error processing show:', show.id, err);
        continue;
      }
    }
    
    return processedShows;
  };

  // Fetch more dramas from TMDb with pagination and search support
  const fetchMoreDramas = async (page = 1, isSearch = false, query = '') => {
    setIsLoadingMore(true);
    setError(null);

    try {
      let url;
      if (isSearch && query) {
        // If in search mode, use search endpoint
        url = `${TMDB_BASE_URL}/search/tv?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}&page=${page}`;
      } else {
        // Regular discover endpoint
        url = `${TMDB_BASE_URL}/discover/tv?api_key=${TMDB_API_KEY}&with_origin_country=PK&sort_by=popularity.desc&page=${page}`;
      }

      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Failed to fetch data');
      }

      const data = await response.json();
      
      if (!data.results || data.results.length === 0) {
        return { newDramas: [], totalPages: page - 1 };
      }

      // Filter for Pakistani content
      const pakistaniResults = data.results.filter(show => 
        show.origin_country?.includes('PK') || show.original_language === 'ur'
      );

      const newDramas = await processShowData(pakistaniResults);
      
      return { 
        newDramas, 
        totalPages: Math.min(data.total_pages || 1, 10) // Limit to 10 pages max
      };
    } catch (error) {
      console.error('Error fetching more dramas:', error);
      throw error;
    } finally {
      setIsLoadingMore(false);
    }
  };

  // Search functionality - search TMDb for Pakistani TV shows
  const [searchTimeout, setSearchTimeout] = useState(null);

  const handleSearch = async (query, page = 1) => {
    const searchTerm = query.trim();
    setSearchQuery(searchTerm);
    
    if (!searchTerm) {
      // If search is cleared, reset to initial state
      setIsSearchMode(false);
      setSearchResults([]);
      setShowSearchResults(false);
      // Reload initial data
      await fetchDramas();
      return;
    }

    setIsSearchMode(true);
    setLoading(true);

    try {
      const { newDramas, totalPages } = await fetchMoreDramas(1, true, searchTerm);
      
      // For dropdown (first 5 items)
      const searchResults = newDramas.slice(0, 5).map(drama => ({
        id: drama.id,
        title: drama.title,
        year: drama.year,
        type: 'drama',
        poster: drama.poster_image,
        overview: drama.description,
        rating: drama.rating,
        director: drama.director,
        displayTitle: drama.title,
        origin_country: drama.origin_country
      }));
      
      setSearchResults(searchResults);
      setShowSearchResults(searchResults.length > 0);
      
      // Update main view with all search results
      setFilteredDramas(newDramas);
      setCurrentPage(1);
      setTotalPages(totalPages);
    } catch (error) {
      console.error('Search error:', error);
      setError('Failed to search. Please try again.');
      setSearchResults([]);
      setShowSearchResults(false);
      setFilteredDramas([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle search input with debounce
  const handleSearchInputChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    
    // Clear previous timeout
    if (searchTimeout) clearTimeout(searchTimeout);
    
    // Set new timeout
    setSearchTimeout(
      setTimeout(() => {
        handleSearch(query);
      }, 500) // 500ms debounce
    );
  };

  // Fetch genres from TMDb
  const fetchTmdbGenres = async () => {
    try {
      const response = await fetch(
        `${TMDB_BASE_URL}/genre/tv/list?api_key=${TMDB_API_KEY}`
      )
      if (!response.ok) throw new Error('Failed to fetch genres')
      
      const data = await response.json()
      if (data.genres) {
        setGenres([{ id: 0, name: 'All Genres' }, ...data.genres])
      }
    } catch (error) {
      console.error('Error fetching genres:', error)
      setGenres([{ id: 0, name: 'All Genres' }])
    }
  }

  // Initial fetch dramas from TMDb
  const fetchDramas = async () => {
    setLoading(true)
    setError(null)
    
    try {
      // First fetch genres if not already loaded
      if (genres.length <= 1) {
        await fetchTmdbGenres()
      }

      const { newDramas, totalPages } = await fetchMoreDramas(1)
      
      setDramas(newDramas)
      setFilteredDramas(newDramas)
      setInitialDramas(newDramas)
      setTotalPages(totalPages)
      setCurrentPage(1)
    } catch (error) {
      console.error("Error fetching data:", error)
      setError("Failed to load dramas. Please check your connection and try again.")
    } finally {
      setLoading(false)
    }
  }

  // Filter dramas based on selected filters
  useEffect(() => {
    if (!dramas || dramas.length === 0) return
    
    let filtered = [...dramas]
    
    // Filter by selected genre
    if (selectedGenre && selectedGenre !== "All Genres") {
      filtered = filtered.filter(drama => 
        drama.genres && Array.isArray(drama.genres) && 
        drama.genres.some(genre => 
          genre.toLowerCase() === selectedGenre.toLowerCase()
        )
      )
    }
    
    // Filter by selected year
    if (selectedYear !== "All Years") {
      filtered = filtered.filter(drama => 
        drama.year && drama.year.toString() === selectedYear
      )
    }
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(drama => 
        (drama.title && drama.title.toLowerCase().includes(query)) ||
        (drama.director && drama.director.toLowerCase().includes(query)) ||
        (drama.genres && Array.isArray(drama.genres) && 
          drama.genres.some(genre => 
            genre && genre.toLowerCase().includes(query)
          )
        )
      )
    }
    
    // Filter by active genre filter (from pills)
    if (activeGenreFilter && activeGenreFilter !== "All Genres") {
      filtered = filtered.filter(drama => 
        drama.genres && Array.isArray(drama.genres) && 
        drama.genres.some(genre => 
          genre.toLowerCase() === activeGenreFilter.toLowerCase()
        )
      )
    }
    
    setFilteredDramas(filtered)
    setCurrentPage(1) // Reset to first page when filters change
  }, [dramas, selectedGenre, selectedYear, searchQuery, activeGenreFilter])

  // Fetch data on component mount
  useEffect(() => {
    fetchDramas()
  }, [])

  // Handle search result click
  const handleSearchResultClick = (result) => {
    if (result.type === "drama") {
      setSelectedDrama(result)
    }
    setShowSearchResults(false)
    setShowSearchInput(false)
    setSearchQuery("")
  }

  // Handle back to dramas list
  const handleBackToDramas = () => {
    setSelectedDrama(null)
  }

  // Handle drama click
  const handleDramaClick = (drama) => {
    setIsTransitioning(true)
    setSelectedDrama(drama)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setTimeout(() => {
      setIsTransitioning(false)
    }, transitionDuration)
  }

  // Calculate pagination - now handled by API
  const currentDramas = filteredDramas; // Show all items from current page

  // Handle page change with API fetch
  const handlePageChange = async (page) => {
    if (page === currentPage) return;
    
    setIsTransitioning(true);
    setCurrentPage(page);
    setLoading(true);

    try {
      const { newDramas } = isSearchMode 
        ? await fetchMoreDramas(page, true, searchQuery)
        : await fetchMoreDramas(page);
      
      setFilteredDramas(newDramas);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error('Page change error:', error);
      setError('Failed to load page. Please try again.');
    } finally {
      setLoading(false);
      setTimeout(() => setIsTransitioning(false), transitionDuration / 2);
    }
  };

  // Handle load more dramas
  const handleLoadMore = async () => {
    if (isLoadingMore || currentPage >= totalPages) return;
    
    try {
      const nextPage = currentPage + 1;
      const { newDramas, totalPages: newTotalPages } = isSearchMode
        ? await fetchMoreDramas(nextPage, true, searchQuery)
        : await fetchMoreDramas(nextPage);
      
      if (newDramas && newDramas.length > 0) {
        // Always append new results, whether in search or normal mode
        setFilteredDramas(prev => [...prev, ...newDramas]);
        
        // Only update main dramas array in normal mode
        if (!isSearchMode) {
          setDramas(prev => [...prev, ...newDramas]);
        }
        
        setCurrentPage(nextPage);
        setTotalPages(newTotalPages);
      }
    } catch (error) {
      console.error('Error loading more dramas:', error);
      setError('Failed to load more content. Please try again.');
    }
  };

  // Get unique years for filter
  const availableYears = Array.from(new Set(
    dramas
      .map(d => d.year)
      .filter(y => y && y !== 'N/A')
      .sort((a, b) => b - a)
  ))

  // Get unique actors for filter
  const uniqueActors = Array.from(new Set(
    dramas.flatMap(d => d.actor?.split(',').map(a => a.trim())).filter(Boolean)
  )).sort()

  // Get unique directors for filter
  const uniqueDirectors = Array.from(new Set(
    dramas.map(d => d.director).filter(Boolean)
  )).sort()

  // Get unique writers for filter
  const uniqueWriters = Array.from(new Set(
    dramas.flatMap(d => d.writers || []).filter(Boolean)
  )).sort()

  // Get unique genres for filter pills
  const allGenres = ["All Genres", ...new Set(
    dramas.flatMap(d => d.genres || []).filter(Boolean)
  )].sort()

  if (selectedDrama) {
    return <DramaDetailPage drama={selectedDrama} onBack={handleBackToDramas} />
  }

  return (
    <div className="dramas-page">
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
          position: "static",
          zIndex: 100,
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
            <span
              style={{
                fontSize: "26px",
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
              { label: "Home", onClick: goToHome },
              { label: "Dramas", onClick: goToDramas, active: true },
              { label: "Movies", onClick: goToMovies },
              { label: "Celebrity", onClick: goToCelebs },
              { label: "Channels", onClick: () => alert("Channels coming soon") },
              { label: "News", onClick: () => alert("News coming soon") },
            ].map((item) => (
              <button
                key={item.label}
                onClick={item.onClick}
                style={{
                  background: item.active 
                    ? "linear-gradient(135deg, #10b981, #059669)" 
                    : "rgba(16, 185, 129, 0.1)",
                  border: item.active 
                    ? "1px solid #10b981" 
                    : "1px solid rgba(16, 185, 129, 0.2)",
                  color: item.active ? "white" : "#e2e8f0",
                  fontSize: "16px",
                  fontWeight: "500",
                  cursor: "pointer",
                  padding: "12px 20px",
                  borderRadius: "25px",
                  transition: "all 0.3s ease",
                  backdropFilter: "blur(10px)",
                }}
                onMouseEnter={(e) => {
                  if (!item.active) {
                    e.target.style.background = "rgba(16, 185, 129, 0.2)";
                    e.target.style.borderColor = "#10b981";
                    e.target.style.transform = "translateY(-2px)";
                    e.target.style.boxShadow = "0 8px 25px rgba(16, 185, 129, 0.3)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!item.active) {
                    e.target.background = "rgba(16, 185, 129, 0.1)";
                    e.target.borderColor = "rgba(16, 185, 129, 0.2)";
                    e.target.transform = "translateY(0)";
                    e.target.boxShadow = "none";
                  }
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        
        {/* Search and User Profile Section */}
        <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
          {/* Search Input */}
          <div style={{ position: "relative" }}>
            {showSearchInput ? (
              <div style={{ position: "relative" }}>
                <input
                  type="text"
                  placeholder="Search TV shows..."
                  value={searchQuery}
                  onChange={(e) => {
                    const query = e.target.value;
                    setSearchQuery(query);
                    // Debounce search
                    const timeoutId = setTimeout(() => {
                      handleSearch(query);
                    }, 500);
                    return () => clearTimeout(timeoutId);
                  }}
                  onFocus={() => setShowSearchResults(true)}
                  style={{
                    width: "300px",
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
                />
                <button
                  onClick={() => {
                    setShowSearchInput(false);
                    setSearchQuery("");
                    setShowSearchResults(false);
                    setFilteredDramas(initialDramas);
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
                      zIndex: 1000,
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
                            width: "40px",
                            height: "60px",
                            borderRadius: "4px",
                            background: result.poster
                              ? `url(${result.poster}) center/cover no-repeat`
                              : "rgba(16, 185, 129, 0.1)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "rgba(255, 255, 255, 0.5)",
                            fontSize: "12px",
                            flexShrink: 0,
                          }}
                        >
                          {!result.poster && "No Image"}
                        </div>
                        <div style={{ overflow: "hidden" }}>
                          <div style={{ fontWeight: "600", color: "#ffffff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {result.title}
                          </div>
                          <div style={{ fontSize: "12px", color: "#9ca3af" }}>
                            {result.year} • {result.type}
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

          {/* User Profile */}
          {isLoggedIn ? (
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
                  backdropFilter: "blur(10px)",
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
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    background: userProfile?.avatar
                      ? `url(${userProfile.avatar}) center/cover no-repeat`
                      : "linear-gradient(135deg, #10b981, #059669)",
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
                  {!userProfile?.avatar && (userProfile?.name?.[0] || "U")}
                </div>
              </div>

              {/* Profile Dropdown */}
              {showProfile && (
                <div
                  style={{
                    position: "absolute",
                    right: 0,
                    top: "calc(100% + 10px)",
                    background: "rgba(15, 23, 42, 0.95)",
                    backdropFilter: "blur(20px)",
                    border: "1px solid rgba(16, 185, 129, 0.2)",
                    borderRadius: "12px",
                    boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
                    minWidth: "200px",
                    zIndex: 1000,
                    overflow: "hidden",
                  }}
                  onMouseLeave={() => setShowProfile(false)}
                >
                  <div
                    style={{
                      padding: "16px",
                      borderBottom: "1px solid rgba(16, 185, 129, 0.1)",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <div
                      style={{
                        width: "60px",
                        height: "60px",
                        borderRadius: "50%",
                        background: userProfile?.avatar
                          ? `url(${userProfile.avatar}) center/cover no-repeat`
                          : "linear-gradient(135deg, #10b981, #059669)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "white",
                        fontWeight: "bold",
                        fontSize: "24px",
                        border: "2px solid #10b981",
                        boxShadow: "0 4px 15px rgba(16, 185, 129, 0.3)",
                        marginBottom: "8px",
                      }}
                    >
                      {!userProfile?.avatar && (userProfile?.name?.[0] || "U")}
                    </div>
                    <div style={{ fontWeight: "600", color: "#ffffff", textAlign: "center" }}>
                      {userProfile?.name || "User"}
                    </div>
                    <div style={{ fontSize: "12px", color: "#9ca3af", textAlign: "center" }}>
                      {userProfile?.email || ""}
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      padding: "8px",
                    }}
                  >
                    <button
                      onClick={() => {
                        goToUserProfile?.();
                        setShowProfile(false);
                      }}
                      style={{
                        padding: "10px 16px",
                        background: "transparent",
                        border: "none",
                        color: "#e2e8f0",
                        textAlign: "left",
                        cursor: "pointer",
                        borderRadius: "6px",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        transition: "all 0.2s",
                      }}
                      onMouseEnter={(e) => {
                        e.target.background = "rgba(16, 185, 129, 0.1)";
                      }}
                      onMouseLeave={(e) => {
                        e.target.background = "transparent";
                      }}
                    >
                      <span>👤</span> Profile
                    </button>
                    <button
                      onClick={() => {
                        onLogout?.();
                        setShowProfile(false);
                      }}
                      style={{
                        padding: "10px 16px",
                        background: "transparent",
                        border: "none",
                        color: "#ef4444",
                        textAlign: "left",
                        cursor: "pointer",
                        borderRadius: "6px",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        transition: "all 0.2s",
                      }}
                      onMouseEnter={(e) => {
                        e.target.background = "rgba(239, 68, 68, 0.1)";
                      }}
                      onMouseLeave={(e) => {
                        e.target.background = "transparent";
                      }}
                    >
                      <span>🚪</span> Logout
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
                  background: "transparent",
                  border: "1px solid #10b981",
                  color: "#10b981",
                  padding: "8px 16px",
                  borderRadius: "20px",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.target.background = "rgba(16, 185, 129, 0.1)";
                }}
                onMouseLeave={(e) => {
                  e.target.background = "transparent";
                }}
              >
                Login
              </button>
              <button
                onClick={goToSignup}
                style={{
                  background: "linear-gradient(135deg, #10b981, #059669)",
                  border: "none",
                  color: "white",
                  padding: "8px 16px",
                  borderRadius: "20px",
                  cursor: "pointer",
                  boxShadow: "0 4px 15px rgba(16, 185, 129, 0.3)",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.target.transform = "translateY(-2px)";
                  e.target.boxShadow = "0 6px 20px rgba(16, 185, 129, 0.4)";
                }}
                onMouseLeave={(e) => {
                  e.target.transform = "translateY(0)";
                  e.target.boxShadow = "0 4px 15px rgba(16, 185, 129, 0.3)";
                }}
              >
                Sign Up
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <div className="dramas-container">
        {/* Page Title and Filters */}
        <div style={{ marginBottom: "32px" }}>
          <h1
            style={{
              fontSize: "2.5rem",
              fontWeight: "700",
              color: "#ffffff",
              marginBottom: "24px",
              textAlign: "center",
              background: "linear-gradient(90deg, #10b981, #3b82f6)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              textShadow: "0 2px 10px rgba(16, 185, 129, 0.2)",
            }}
          >
            Popular TV Shows
          </h1>

          {/* Filters */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "12px",
              justifyContent: "center",
              marginBottom: "24px",
            }}
          >
            {/* Genre Filter */}
            <select
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              style={{
                padding: "10px 16px",
                borderRadius: "20px",
                border: "1px solid rgba(16, 185, 129, 0.3)",
                background: "rgba(16, 185, 129, 0.1)",
                color: "#e2e8f0",
                cursor: "pointer",
                outline: "none",
                minWidth: "180px",
                backdropFilter: "blur(10px)",
              }}
            >
              <option value="All Genres">All Genres</option>
              {genres
                .filter((g) => g.name && g.name !== "All Genres")
                .map((genre) => (
                  <option key={genre.id} value={genre.name}>
                    {genre.name}
                  </option>
                ))}
            </select>

            {/* Year Filter */}
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              style={{
                padding: "10px 16px",
                borderRadius: "20px",
                border: "1px solid rgba(16, 185, 129, 0.3)",
                background: "rgba(16, 185, 129, 0.1)",
                color: "#e2e8f0",
                cursor: "pointer",
                outline: "none",
                minWidth: "120px",
                backdropFilter: "blur(10px)",
              }}
            >
              <option value="All Years">All Years</option>
              {Array.from(new Set(dramas.map((d) => d.year)))
                .sort((a, b) => b - a)
                .map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
            </select>

            {/* Clear Filters Button */}
            {(selectedGenre !== "All Genres" ||
              selectedYear !== "All Years" ||
              searchQuery) && (
              <button
                onClick={() => {
                  setSelectedGenre("All Genres");
                  setSelectedYear("All Years");
                  setSearchQuery("");
                  setActiveGenreFilter("");
                  setFilteredDramas(initialDramas);
                }}
                style={{
                  padding: "10px 16px",
                  borderRadius: "20px",
                  border: "1px solid rgba(239, 68, 68, 0.3)",
                  background: "rgba(239, 68, 68, 0.1)",
                  color: "#ef4444",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.target.background = "rgba(239, 68, 68, 0.2)";
                  e.target.borderColor = "rgba(239, 68, 68, 0.5)";
                }}
                onMouseLeave={(e) => {
                  e.target.background = "rgba(239, 68, 68, 0.1)";
                  e.target.borderColor = "rgba(239, 68, 68, 0.3)";
                }}
              >
                <span>✕</span> Clear Filters
              </button>
            )}
          </div>

          {/* Genre Pills */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "8px",
              justifyContent: "center",
              marginTop: "16px",
            }}
          >
            {allGenres.slice(0, 10).map((genre) => (
              <button
                key={genre}
                onClick={() => {
                  setActiveGenreFilter(
                    activeGenreFilter === genre ? "" : genre
                  );
                  setSelectedGenre(genre);
                }}
                style={{
                  padding: "6px 14px",
                  borderRadius: "20px",
                  border:
                    activeGenreFilter === genre
                      ? "1px solid #10b981"
                      : "1px solid rgba(16, 185, 129, 0.3)",
                  background:
                    activeGenreFilter === genre
                      ? "rgba(16, 185, 129, 0.2)"
                      : "rgba(16, 185, 129, 0.1)",
                  color:
                    activeGenreFilter === genre ? "#10b981" : "#e2e8f0",
                  cursor: "pointer",
                  fontSize: "14px",
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  if (activeGenreFilter !== genre) {
                    e.target.background = "rgba(16, 185, 129, 0.15)";
                    e.target.borderColor = "rgba(16, 185, 129, 0.5)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeGenreFilter !== genre) {
                    e.target.background = "rgba(16, 185, 129, 0.1)";
                    e.target.borderColor = "rgba(16, 185, 129, 0.3)";
                  }
                }}
              >
                {genre}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              minHeight: "300px",
              color: "#9ca3af",
            }}
          >
            <div
              style={{
                width: "50px",
                height: "50px",
                border: "4px solid rgba(16, 185, 129, 0.2)",
                borderTopColor: "#10b981",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
                marginBottom: "16px",
              }}
            ></div>
            <p>Loading TV shows...</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div
            style={{
              textAlign: "center",
              padding: "40px 20px",
              background: "rgba(239, 68, 68, 0.1)",
              borderRadius: "12px",
              border: "1px solid rgba(239, 68, 68, 0.2)",
              color: "#ef4444",
              margin: "20px 0",
            }}
          >
            <p style={{ marginBottom: "16px" }}>{error}</p>
            <button
              onClick={fetchDramas}
              style={{
                padding: "8px 16px",
                background: "rgba(239, 68, 68, 0.1)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                color: "#ef4444",
                borderRadius: "20px",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                e.target.background = "rgba(239, 68, 68, 0.2)";
              }}
              onMouseLeave={(e) => {
                e.target.background = "rgba(239, 68, 68, 0.1)";
              }}
            >
              Retry
            </button>
          </div>
        )}

        {/* No Results */}
        {!loading && !error && filteredDramas.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "60px 20px",
              background: "rgba(16, 185, 129, 0.05)",
              borderRadius: "12px",
              border: "1px dashed rgba(16, 185, 129, 0.3)",
              color: "#9ca3af",
              margin: "20px 0",
            }}
          >
            <div
              style={{
                fontSize: "48px",
                marginBottom: "16px",
                opacity: 0.7,
              }}
            >
              🎬
            </div>
            <h3 style={{ color: "#e2e8f0", marginBottom: "8px" }}>
              No TV shows found
            </h3>
            <p style={{ marginBottom: "20px", maxWidth: "500px", margin: "0 auto 20px" }}>
              {searchQuery
                ? `No results found for "${searchQuery}". Try a different search term.`
                : "No TV shows match the selected filters."}
            </p>
            <button
              onClick={() => {
                setSelectedGenre("All Genres");
                setSelectedYear("All Years");
                setSearchQuery("");
                setActiveGenreFilter("");
                setFilteredDramas(dramas);
              }}
              style={{
                padding: "10px 20px",
                background: "rgba(16, 185, 129, 0.1)",
                border: "1px solid rgba(16, 185, 129, 0.3)",
                color: "#10b981",
                borderRadius: "20px",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                e.target.background = "rgba(16, 185, 129, 0.2)";
                e.target.borderColor = "rgba(16, 185, 129, 0.5)";
              }}
              onMouseLeave={(e) => {
                e.target.background = "rgba(16, 185, 129, 0.1)";
                e.target.borderColor = "rgba(16, 185, 129, 0.3)";
              }}
            >
              <span>↻</span> Reset Filters
            </button>
          </div>
        )}

        {/* Drama Grid */}
        {!loading && !error && filteredDramas.length > 0 && (
          <>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                gap: "24px",
                marginBottom: "40px",
                opacity: isTransitioning ? 0.7 : 1,
                transition: `opacity ${transitionDuration}ms ease`,
              }}
            >
              {currentDramas.map((drama) => (
                <div
                  key={drama.id}
                  className="drama-card"
                  onClick={() => handleDramaClick(drama)}
                  style={{
                    background: "rgba(30, 41, 59, 0.5)",
                    borderRadius: "12px",
                    overflow: "hidden",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    position: "relative",
                    border: "1px solid rgba(16, 185, 129, 0.1)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.transform = "translateY(-5px)";
                    e.currentTarget.boxShadow = "0 10px 25px rgba(16, 185, 129, 0.2)";
                    e.currentTarget.borderColor = "rgba(16, 185, 129, 0.3)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.transform = "translateY(0)";
                    e.currentTarget.boxShadow = "none";
                    e.currentTarget.borderColor = "rgba(16, 185, 129, 0.1)";
                  }}
                >
                  {/* Poster Image */}
                  <div
                    style={{
                      position: "relative",
                      paddingTop: "150%",
                      background: "#0f172a",
                      overflow: "hidden",
                    }}
                  >
                    <img
                      src={drama.poster_image}
                      alt={drama.title}
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        transition: "transform 0.3s ease",
                      }}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `https://via.placeholder.com/300x450/1a365d/ffffff?text=${encodeURIComponent(
                          drama.title || "No+Image"
                        )}`;
                      }}
                    />
                    {/* Rating Badge */}
                    {drama.rating && drama.rating !== "N/A" && (
                      <div
                        style={{
                          position: "absolute",
                          top: "12px",
                          right: "12px",
                          background: "rgba(0, 0, 0, 0.7)",
                          color: "#ffffff",
                          borderRadius: "20px",
                          padding: "4px 10px",
                          fontSize: "14px",
                          fontWeight: "600",
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                          backdropFilter: "blur(4px)",
                        }}
                      >
                        ⭐ {drama.rating}
                      </div>
                    )}
                    {/* Play Button Overlay */}
                    <div
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: "rgba(0, 0, 0, 0.5)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        opacity: 0,
                        transition: "opacity 0.3s ease",
                      }}
                      className="play-overlay"
                    >
                      <div
                        style={{
                          width: "50px",
                          height: "50px",
                          background: "rgba(16, 185, 129, 0.9)",
                          borderRadius: "50%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          transform: "scale(0.8)",
                          transition: "all 0.3s ease",
                        }}
                      >
                        <svg
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M8 5V19L19 12L8 5Z"
                            fill="white"
                          />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Drama Info */}
                  <div
                    style={{
                      padding: "16px",
                    }}
                  >
                    <h3
                      style={{
                        fontSize: "16px",
                        fontWeight: "600",
                        color: "#ffffff",
                        margin: "0 0 6px 0",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                      title={drama.title}
                    >
                      {drama.title}
                    </h3>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        fontSize: "14px",
                        color: "#9ca3af",
                      }}
                    >
                      <span>{drama.year}</span>
                      <span>{drama.genre}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: "8px",
                  marginTop: "40px",
                  marginBottom: "60px",
                }}
              >
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "20px",
                    border: "1px solid rgba(16, 185, 129, 0.3)",
                    background:
                      currentPage === 1
                        ? "rgba(16, 185, 129, 0.1)"
                        : "rgba(16, 185, 129, 0.2)",
                    color: currentPage === 1 ? "#6b7280" : "#10b981",
                    cursor: currentPage === 1 ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    transition: "all 0.2s",
                  }}
                >
                  <span>←</span> Previous
                </button>

                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  // Show pages around current page
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }

                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "50%",
                        border:
                          currentPage === pageNum
                            ? "1px solid #10b981"
                            : "1px solid rgba(16, 185, 129, 0.3)",
                        background:
                          currentPage === pageNum
                            ? "rgba(16, 185, 129, 0.2)"
                            : "transparent",
                        color:
                          currentPage === pageNum ? "#10b981" : "#e2e8f0",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        transition: "all 0.2s",
                      }}
                      onMouseEnter={(e) => {
                        if (currentPage !== pageNum) {
                          e.target.background = "rgba(16, 185, 129, 0.1)";
                          e.target.borderColor = "rgba(16, 185, 129, 0.5)";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (currentPage !== pageNum) {
                          e.target.background = "transparent";
                          e.target.borderColor = "rgba(16, 185, 129, 0.3)";
                        }
                      }}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                {totalPages > 5 && currentPage < totalPages - 2 && (
                  <span style={{ color: "#9ca3af" }}>...</span>
                )}

                {totalPages > 5 && currentPage < totalPages - 2 && (
                  <button
                    onClick={() => handlePageChange(totalPages)}
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "50%",
                      border: "1px solid rgba(16, 185, 129, 0.3)",
                      background: "transparent",
                      color: "#e2e8f0",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.2s",
                    }}
                    onMouseEnter={(e) => {
                      e.target.background = "rgba(16, 185, 129, 0.1)";
                      e.target.borderColor = "rgba(16, 185, 129, 0.5)";
                    }}
                    onMouseLeave={(e) => {
                      e.target.background = "transparent";
                      e.target.borderColor = "rgba(16, 185, 129, 0.3)";
                    }}
                  >
                    {totalPages}
                  </button>
                )}

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "20px",
                    border: "1px solid rgba(16, 185, 129, 0.3)",
                    background:
                      currentPage === totalPages
                        ? "rgba(16, 185, 129, 0.1)"
                        : "rgba(16, 185, 129, 0.2)",
                    color:
                      currentPage === totalPages ? "#6b7280" : "#10b981",
                    cursor:
                      currentPage === totalPages ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    transition: "all 0.2s",
                  }}
                >
                  Next <span>→</span>
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Global Styles */}
      <style jsx global>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        .drama-card:hover .play-overlay {
          opacity: 1;
        }
        
        .drama-card:hover .play-overlay div {
          transform: scale(1);
        }
      `}</style>
    </div>
  )
}

export default DramasPage