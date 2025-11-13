"use client"

import { useState, useEffect, useCallback, useRef, useMemo } from "react"
import "./MoviesPage.css"
import MovieDetailPage from "./MovieDetailPage"

const TMDB_API_KEY = "a3f85f25823a998d7304ea8c3acd0a8c";
const TMDB_BASE_URL = "https://api.themoviedb.org/3";

const MoviesPage = ({ goToHome, goToSignup, goToLogin, goToAbout, goToContact, goToDramas, goToMovies, goToCelebs, userProfile, isLoggedIn, onLogout, goToUserProfile }) => {
  // UI State
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showSearchInput, setShowSearchInput] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [isSearchMode, setIsSearchMode] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState(null);
  const [activeGenreFilter, setActiveGenreFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  // Data State
  const [genres, setGenres] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [movies, setMovies] = useState([]);
  const [filteredMovies, setFilteredMovies] = useState([]);
  const [initialMovies, setInitialMovies] = useState([]);
  
  // Filter State
  const [selectedGenre, setSelectedGenre] = useState("All Genres");
  const [selectedYear, setSelectedYear] = useState("All Years");
  const [selectedActor, setSelectedActor] = useState("");
  const [selectedDirector, setSelectedDirector] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  
  // Constants
  const moviesPerPage = 30;
  const transitionDuration = 400; // ms
  const prevFilteredMoviesRef = useRef([]);
  
  // Handle search input changes with debounce
  const handleSearchInputChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    
    // Clear previous timeout
    if (searchTimeout) clearTimeout(searchTimeout);
    
    // Set new timeout
    setSearchTimeout(
      setTimeout(() => {
        if (query.trim()) {
          handleSearch(query);
        } else {
          // If search is cleared, reset to initial state
          setIsSearchMode(false);
          setSearchResults([]);
          setShowSearchResults(false);
          setFilteredMovies(initialMovies);
          setCurrentPage(1);
        }
      }, 500) // 500ms debounce
    );
  };
  
  // Process movie data from TMDB API
  const processMovieData = async (movies, genresList) => {
    const processedMovies = [];
    
    for (const movie of movies) {
      try {
        // Only include Pakistani content
        if (!(movie.origin_country?.includes('PK') || movie.original_language === 'ur')) continue;
        
        const detailsResponse = await fetch(
          `${TMDB_BASE_URL}/movie/${movie.id}?api_key=${TMDB_API_KEY}&append_to_response=credits`
        );
        
        if (!detailsResponse.ok) continue;
        
        const details = await detailsResponse.json();
        
        processedMovies.push({
          id: movie.id,
          title: movie.title,
          year: movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A',
          genre: movie.genre_ids && movie.genre_ids.length > 0 
            ? (genresList.find(g => g.id === movie.genre_ids[0])?.name || 'Movie')
            : 'Movie',
          genres: movie.genre_ids 
            ? movie.genre_ids.map(id => genresList.find(g => g.id === id)?.name).filter(Boolean)
            : ['Movie'],
          actor: details.credits?.cast?.[0]?.name || 'Unknown',
          director: details.credits?.crew?.find(p => p.job === 'Director')?.name || 'Unknown',
          rating: movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A',
          description: movie.overview || 'No description available',
          poster_image: movie.poster_path 
            ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
            : `https://via.placeholder.com/300x450?text=${encodeURIComponent(movie.title || 'No+Image')}`,
          trailerUrl: '',
          imdbID: movie.id.toString(),
          origin_country: movie.origin_country || [],
          poster_path: movie.poster_path,
          overview: movie.overview,
          release_date: movie.release_date,
          vote_average: movie.vote_average
        });
      } catch (err) {
        console.error('Error processing movie:', movie.id, err);
        continue;
      }
    }
    
    return processedMovies;
  };

  // Fetch movies from TMDB API
  const fetchMoreMovies = async (page = 1, isSearch = false, query = '') => {
    setError(null);

    try {
      let url;
      if (isSearch && query) {
        url = `${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}&page=${page}`;
      } else {
        url = `${TMDB_BASE_URL}/discover/movie?api_key=${TMDB_API_KEY}&with_origin_country=PK&sort_by=popularity.desc&page=${page}`;
      }

      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Failed to fetch data');
      }

      const data = await response.json();
      
      if (!data.results || data.results.length === 0) {
        return { newMovies: [], totalPages: page - 1 };
      }

      // Filter for Pakistani content
      const pakistaniResults = data.results.filter(movie => 
        movie.origin_country?.includes('PK') || movie.original_language === 'ur'
      );

      const newMovies = await processMovieData(pakistaniResults, genres);
      
      return { 
        newMovies, 
        totalPages: Math.min(data.total_pages || 1, 10) // Limit to 10 pages max
      };
    } catch (error) {
      console.error('Error fetching more movies:', error);
      throw error;
    }
  };

  // Consolidated search handler with debounce
  const handleSearch = useCallback(async (query, page = 1) => {
    const searchTerm = query.trim();
    setSearchQuery(searchTerm);
    
    if (!searchTerm) {
      setIsSearchMode(false);
      setSearchResults([]);
      setShowSearchResults(false);
      setFilteredMovies(initialMovies);
      setCurrentPage(1);
      return;
    }

    setIsSearchMode(true);
    setLoading(true);

    try {
      const { newMovies, totalPages } = await fetchMoreMovies(1, true, searchTerm);
      
      if (!newMovies || newMovies.length === 0) {
        setSearchResults([]);
        setShowSearchResults(false);
        setFilteredMovies([]);
        return;
      }
      
      // For dropdown (first 5 items)
      const searchResults = newMovies.slice(0, 5).map(movie => ({
        id: movie.id,
        title: movie.title,
        year: movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A',
        type: 'movie',
        poster: movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : '',
        overview: movie.overview || 'No description available',
        rating: movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A',
        director: movie.director || 'Unknown',
        displayTitle: movie.title,
        origin_country: movie.origin_country || []
      }));
      
      setSearchResults(searchResults);
      setShowSearchResults(true);
      setFilteredMovies(newMovies);
      setCurrentPage(1);
      setTotalPages(totalPages || 1);
    } catch (error) {
      console.error('Search error:', error);
      setError('Failed to search. Please try again.');
      setSearchResults([]);
      setShowSearchResults(false);
      setFilteredMovies([]);
    } finally {
      setLoading(false);
    }
  }, [initialMovies, genres]);

  // Handle page change with API fetch
  const handlePageChange = async (page) => {
    if (page === currentPage) return;
    
    setIsTransitioning(true);
    setCurrentPage(page);
    setLoading(true);

    try {
      const { newMovies, totalPages: newTotalPages } = isSearchMode 
        ? await fetchMoreMovies(page, true, searchQuery)
        : await fetchMoreMovies(page);
      
      if (isSearchMode) {
        setFilteredMovies(newMovies);
      } else {
        setMovies(newMovies);
        setFilteredMovies(newMovies);
      }
      
      if (newTotalPages) {
        setTotalPages(newTotalPages);
      }
      
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error('Page change error:', error);
      setError('Failed to load page. Please try again.');
    } finally {
      setLoading(false);
      setTimeout(() => setIsTransitioning(false), transitionDuration / 2);
    }
  };

  // Initial fetch for movies and genres
  const fetchMovies = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch genres first
      const genresResponse = await fetch(`${TMDB_BASE_URL}/genre/movie/list?api_key=${TMDB_API_KEY}`);
      
      if (!genresResponse.ok) throw new Error('Failed to fetch genres');
      
      const genresData = await genresResponse.json();
      setGenres(genresData.genres || []);
      
      // Then fetch movies with genres available
      const { newMovies, totalPages } = await fetchMoreMovies(1);
      
      setMovies(newMovies);
      setFilteredMovies(newMovies);
      setInitialMovies([...newMovies]);
      setTotalPages(totalPages);
      
    } catch (error) {
      console.error('Error fetching movies:', error);
      setError('Failed to load movies. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial data fetch
  useEffect(() => {
    fetchMovies();
  }, [fetchMovies]);

  // Filter movies based on criteria
  useEffect(() => {
    let filtered = [...movies];
    
    // Apply genre filter
    if (selectedGenre !== "All Genres") {
      filtered = filtered.filter(movie => 
        movie.genres?.includes(selectedGenre) || movie.genre === selectedGenre
      );
    }
    
    // Apply year filter
    if (selectedYear !== "All Years") {
      filtered = filtered.filter(movie => movie.year === selectedYear);
    }
    
    // Apply actor filter
    if (selectedActor) {
      filtered = filtered.filter(movie => 
        movie.actor?.toLowerCase().includes(selectedActor.toLowerCase())
      );
    }
    
    // Apply director filter
    if (selectedDirector) {
      filtered = filtered.filter(movie => 
        movie.director?.toLowerCase().includes(selectedDirector.toLowerCase())
      );
    }
    
    // Apply search query filter
    if (searchQuery) {
      filtered = filtered.filter(movie => 
        movie.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        movie.genre?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        movie.actor?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        movie.director?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (JSON.stringify(filtered) !== JSON.stringify(prevFilteredMoviesRef.current)) {
      prevFilteredMoviesRef.current = filtered;
      setFilteredMovies(filtered);
      if (filtered.length > 0 && currentPage > 1) {
        setCurrentPage(1);
      }
    }
  }, [movies, searchQuery, selectedGenre, selectedYear, selectedActor, selectedDirector, currentPage]);

  // Handle movie click
  const handleMovieClick = async (movie) => {
    try {
      const response = await fetch(
        `${TMDB_BASE_URL}/movie/${movie.id}?api_key=${TMDB_API_KEY}&append_to_response=credits,videos`
      );
      
      if (response.ok) {
        const details = await response.json();
        const trailer = details.videos?.results?.find(video => 
          video.type === 'Trailer' && video.site === 'YouTube'
        );
        
        setSelectedMovie({
          ...movie,
          trailerUrl: trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : null,
          actors: details.credits?.cast?.slice(0, 5).map(actor => actor.name) || [],
          director: details.credits?.crew?.find(p => p.job === 'Director')?.name || 'Unknown',
          runtime: details.runtime ? `${Math.floor(details.runtime / 60)}h ${details.runtime % 60}m` : 'N/A',
          release_date: details.release_date,
          vote_average: details.vote_average,
          vote_count: details.vote_count,
          genres: details.genres?.map(g => g.name) || []
        });
      } else {
        setSelectedMovie(movie);
      }
      document.body.style.overflow = 'hidden';
    } catch (error) {
      console.error('Error fetching movie details:', error);
      setSelectedMovie(movie);
      document.body.style.overflow = 'hidden';
    }
  };

  // Handle movie selection
  const handleMovieSelect = async (movie) => {
    try {
      // Fetch movie details including videos
      const response = await fetch(
        `https://api.themoviedb.org/3/movie/${movie.id}?api_key=${TMDB_API_KEY}&append_to_response=videos`
      );
      const movieWithVideos = await response.json();
      setSelectedMovie(movieWithVideos);
      window.scrollTo(0, 0);
    } catch (error) {
      console.error('Error fetching movie details:', error);
      // Fallback to basic movie data if API call fails
      setSelectedMovie(movie);
      window.scrollTo(0, 0);
    }
  };

  // Handle back to movies
  const handleBackToMovies = () => {
    setSelectedMovie(null);
    document.body.style.overflow = 'auto';
  };

  // Handle search result click
  const handleSearchResultClick = (result) => {
    const movie = movies.find(m => m.id === result.id) || result;
    handleMovieSelect(movie);
    handleMovieClick(movie);
    setShowSearchResults(false);
    setShowSearchInput(false);
    setSearchQuery("");
  };

  // Handle logout
  const handleLogout = () => {
    onLogout();
    setShowProfile(false);
  };

  // Navigate to profile
  const navigateToProfile = () => {
    goToUserProfile();
    setShowProfile(false);
  };

  // Calculate pagination values
  const paginatedMovies = filteredMovies.slice(
    (currentPage - 1) * moviesPerPage,
    currentPage * moviesPerPage
  );

  // Get unique values for filters
  const uniqueYears = useMemo(() => 
    [...new Set(movies.map((movie) => String(movie.year || '')))].sort((a, b) => b.localeCompare(a)),
    [movies]
  );
  
  const uniqueActors = useMemo(() => 
    [...new Set(movies.map((movie) => movie.actor).filter(Boolean))].sort(),
    [movies]
  );
  
  const uniqueDirectors = useMemo(() => 
    [...new Set(movies.map((movie) => movie.director).filter(Boolean))].sort(),
    [movies]
  );

  if (loading && movies.length === 0) {
    // Hide navigation when showing movie details
    return (
      <div className="movies-page">
        <div className="loading-spinner">🎬</div>
        <div className="loading-text">Loading Movies from TMDB API...</div>
        {error && <div className="error-text">Error: {error}</div>}
      </div>
    );
  }

  // If we have a selected movie, only render the MovieDetailPage
  if (selectedMovie) {
    return (
      <div className="movies-page" style={{ background: '#0f172a' }}>
        <MovieDetailPage
          movie={selectedMovie}
          onBack={handleBackToMovies}
        />
      </div>
    );
  }

  // Otherwise, render the main movies page with navigation
  return (
    <div className="movies-page">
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
              { label: "Celebrity", onClick: goToCelebs },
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
                  placeholder="Search movies..."
                  value={searchQuery}
                  onChange={handleSearchInputChange}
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
                    setSearchQuery("");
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
                          🎥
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
                      onMouseEnter={(e) => { 
                        e.target.style.background = "#dc2626"; 
                        e.target.style.color = "#ffffff";
                        e.target.style.borderColor = "#dc2626";
                      }}
                      onMouseLeave={(e) => { 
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

      <div className="movies-container">
        {/* Page Title */}
        <h1 className="page-title">Pakistani Movies</h1>

        {/* Advanced Search Section */}
        <div className="advanced-search">
          <div className="search-header">
            <div className="search-badge">Advance Search</div>
          </div>

          <div className="search-content">
            <div className="film-icon">🎬</div>
            <div className="search-filters">
              <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)} className="filter-select">
                <option value="All Years">Year</option>
                {uniqueYears.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>

              <select
                value={selectedGenre}
                onChange={(e) => setSelectedGenre(e.target.value)}
                className="filter-select"
              >
                <option value="All Genres">Genre</option>
                {genres.map((genre) => (
                  <option key={genre.id} value={genre.name}>
                    {genre.name}
                  </option>
                ))}
              </select>

              <select
                value={selectedActor || "All Actors"}
                onChange={(e) => setSelectedActor(e.target.value === "All Actors" ? "" : e.target.value)}
                className="filter-select"
              >
                <option value="All Actors">Actor</option>
                {uniqueActors.map((actor) => (
                  <option key={actor} value={actor}>
                    {actor}
                  </option>
                ))}
              </select>

              <select
                value={selectedDirector || "All Directors"}
                onChange={(e) => setSelectedDirector(e.target.value === "All Directors" ? "" : e.target.value)}
                className="filter-select"
              >
                <option value="All Directors">Director</option>
                {uniqueDirectors.map((director) => (
                  <option key={director} value={director}>
                    {director}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="search-bar-section">
            <div className="search-input-container">
              <input
                type="text"
                placeholder="Search Pakistani movies, actors, directors..."
                value={searchQuery}
                onChange={handleSearchInputChange}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSearch(searchQuery);
                  }
                }}
                className="search-input"
              />
              <span className="search-icon">🔍</span>
            </div>
            {searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery("");
                  handleSearch("");
                  setFilteredMovies(initialMovies);
                  setCurrentPage(1);
                }}
                style={{
                  marginTop: "10px",
                  padding: "8px 16px",
                  background: "rgba(16, 185, 129, 0.1)",
                  border: "1px solid rgba(16, 185, 129, 0.3)",
                  borderRadius: "8px",
                  color: "#10b981",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "500"
                }}
              >
                Reset to Popular Movies
              </button>
            )}
          </div>
        </div>

        {/* Genre Filter Pills */}
        <div className="genre-pills">
          {genres.map((genre) => (
            <button
              key={genre.id}
              onClick={() => setActiveGenreFilter(activeGenreFilter === genre.name ? "" : genre.name)}
              className={`genre-pill ${activeGenreFilter === genre.name ? "active" : ""}`}
            >
              {genre.name}
            </button>
          ))}
        </div>

        {/* Results Count */}
        <div className="results-count">
          <p>
            Showing {filteredMovies.length} Pakistani {filteredMovies.length === 1 ? 'movie' : 'movies'}
            {searchQuery && ` for "${searchQuery}"`}
            {activeGenreFilter && ` in ${activeGenreFilter}`}
          </p>
        </div>

        {/* Movies Grid */}
        <div className="movies-grid">
          {paginatedMovies.map((movie, index) => (
            <div key={`${movie.id}-${index}`} className="movie-card" onClick={() => handleMovieClick(movie)}>
              <div className="movie-poster">
                <img
                  src={movie.poster_image || `https://picsum.photos/300/400?random=${index}&blur=0&grayscale=0`}
                  alt={movie.title}
                  className="poster-image"
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    e.target.src = `https://picsum.photos/300/400?random=${index}&blur=0&grayscale=0`
                  }}
                />
                <div className="poster-overlay">
                  <button className="add-button">See Details</button>
                </div>
                <div className="movie-number">{(currentPage - 1) * moviesPerPage + index + 1}</div>
              </div>
              <div className="movie-info">
                <h3 className="movie-title" title={movie.title}>
                  {movie.title}
                </h3>
                <p className="movie-year">
                  {movie.year?.toString().replace(/-+$/, '') || 'N/A'}
                </p>
                {movie.rating && movie.rating !== "N/A" && (
                  <div className="movie-rating" style={{
                    position: "absolute",
                    top: "10px",
                    right: "10px",
                    background: "rgba(0, 0, 0, 0.7)",
                    color: "white",
                    padding: "4px 8px",
                    borderRadius: "4px",
                    fontSize: "14px",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                    backdropFilter: "blur(4px)"
                  }}>
                    ⭐ {movie.rating}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {filteredMovies.length === 0 && (
          <div className="no-results">
            <div className="no-results-icon">🎭</div>
            <p>No movies found matching your criteria.</p>
            <button
              onClick={() => {
                setSelectedGenre("All Genres")
                setSelectedYear("All Years")
                setSelectedActor("")
                setSelectedDirector("")
                setSearchQuery("")
                setActiveGenreFilter("")
                setFilteredMovies(initialMovies)
              }}
              className="clear-filters-button"
            >
              Clear All Filters
            </button>
          </div>
        )}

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


        {/* Movie Detail Page is now rendered conditionally above */}
      </div>
    </div>
  );
};

export default MoviesPage;
