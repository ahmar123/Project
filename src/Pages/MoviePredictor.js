import React, { useState } from "react";

const MoviePredictor = () => {
  const [formData, setFormData] = useState({
    adult: false,
    popularity: "",
    runtime: "",
    vote_average: "",
    vote_count: "",
    release_year: "",
  });

  const [selectedGenres, setSelectedGenres] = useState([]);
  const [prediction, setPrediction] = useState("");
  const [error, setError] = useState("");

  // Available genres — make sure these match your model's genres
  const genresList = [
    "Action", "Adventure", "Animation", "Comedy", "Crime", "Documentary",
    "Drama", "Family", "Fantasy", "History", "Horror", "Music",
    "Mystery", "Romance", "Science Fiction", "Thriller", "War", "Western"
  ];

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Handle genre selection
  const handleGenreChange = (genre) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setPrediction("");

    try {
      const res = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adult: formData.adult,
          popularity: parseFloat(formData.popularity || 0),
          runtime: parseInt(formData.runtime || 0),
          vote_average: parseFloat(formData.vote_average || 0),
          vote_count: parseInt(formData.vote_count || 0),
          release_year: parseInt(formData.release_year || 0),
          genres: selectedGenres,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to get prediction from backend");
      }

      const data = await res.json();
      setPrediction(data.prediction || "No prediction returned");
    } catch (err) {
      console.error(err);
      setError("Prediction request failed. Please check backend connection.");
    }
  };

  // Styles: green and white theme
  const styles = {
    page: {
      minHeight: "100vh",
      background: "#ecfdf5",
      backgroundImage:
        "radial-gradient(circle at 10% 10%, rgba(16,185,129,0.10) 0, rgba(16,185,129,0.0) 55%), radial-gradient(circle at 90% 20%, rgba(5,150,105,0.08) 0, rgba(5,150,105,0.0) 50%)",
      padding: "48px 24px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    },
    card: {
      width: "100%",
      maxWidth: 860,
      background: "#ffffff",
      borderRadius: 16,
      boxShadow: "0 22px 46px rgba(0,0,0,0.08)",
      padding: 24,
      border: "1px solid #eef5f1",
      position: "relative",
      animation: "riseIn 500ms ease-out",
    },
    cardAccent: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: 6,
      borderTopLeftRadius: 16,
      borderTopRightRadius: 16,
      background:
        "linear-gradient(90deg, #10b981 0%, #0ea5a0 50%, #059669 100%)",
      transformOrigin: "left",
      animation: "growBar 900ms ease-out",
    },
    animOverlay: {
      position: "fixed",
      inset: 0,
      background:
        "radial-gradient(1000px 600px at 0% 0%, rgba(16,185,129,0.08), transparent 60%), radial-gradient(1000px 600px at 100% 0%, rgba(5,150,105,0.06), transparent 60%)",
      pointerEvents: "none",
      animation: "pan 20s linear infinite",
      opacity: 0.6,
    },
    header: { marginBottom: 12 },
    title: { margin: 0, color: "#064e3b", fontSize: 30, fontWeight: 800 },
    subtitle: { margin: "6px 0 0", color: "#0f766e", fontSize: 14 },
    form: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
      gap: 16,
      marginTop: 16,
    },
    field: {
      flex: "1 1 260px",
      minWidth: 240,
      display: "flex",
      flexDirection: "column",
    },
    label: { color: "#065f46", fontSize: 13, marginBottom: 6, fontWeight: 600 },
    input: {
      padding: "10px 12px",
      borderRadius: 10,
      border: "1px solid #a7f3d0",
      outline: "none",
      fontSize: 14,
      color: "#064e3b",
      background: "#ffffff",
    },
    checkboxRow: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      padding: "10px 12px",
      borderRadius: 10,
      border: "1px solid #a7f3d0",
      background: "#ffffff",
    },
    genresWrap: {
      display: "flex",
      flexWrap: "wrap",
      gap: 10,
      paddingTop: 6,
    },
    genreChip: {
      padding: "9px 14px",
      borderRadius: 999,
      border: "1px solid #10b981",
      color: "#065f46",
      background: "#ffffff",
      cursor: "pointer",
      userSelect: "none",
      fontSize: 13,
      boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
    },
    genreChipSelected: {
      background: "#10b981",
      color: "#ffffff",
      border: "1px solid #059669",
    },
    helpText: { fontSize: 12, color: "#0f766e", marginTop: 6 },
    actions: { marginTop: 8, display: "flex", gap: 12 },
    button: {
      background: "#10b981",
      color: "#ffffff",
      border: "1px solid #0ea5a0",
      padding: "12px 18px",
      borderRadius: 12,
      fontSize: 15,
      fontWeight: 700,
      cursor: "pointer",
      boxShadow: "0 10px 20px rgba(16,185,129,0.25)",
    },
    backWrap: {
      position: "fixed",
      top: 16,
      left: 16,
      zIndex: 50,
    },
    backBtn: {
      background: "#ffffff",
      color: "#065f46",
      border: "1px solid #a7f3d0",
      padding: "8px 12px",
      borderRadius: 10,
      fontSize: 14,
      fontWeight: 600,
      cursor: "pointer",
      boxShadow: "0 6px 18px rgba(0,0,0,0.08)",
    },
    alertSuccess: {
      marginTop: 16,
      padding: "12px 14px",
      background: "#ecfdf5",
      color: "#065f46",
      border: "1px solid #a7f3d0",
      borderRadius: 12,
    },
    alertError: {
      marginTop: 16,
      padding: "12px 14px",
      background: "#fef2f2",
      color: "#991b1b",
      border: "1px solid #fecaca",
      borderRadius: 12,
    },
  };

  return (
    <div style={styles.page}>
      <style>{`
        @keyframes pan {
          0% { background-position: 0 0, 0 0; }
          50% { background-position: 10% 0, -10% 0; }
          100% { background-position: 0 0, 0 0; }
        }
        @keyframes riseIn {
          from { transform: translateY(16px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes growBar {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
      `}</style>
      <div style={styles.animOverlay} />
      <div style={styles.backWrap}>
        <button
          type="button"
          style={styles.backBtn}
          onClick={() => (window.location.href = "/")}
          aria-label="Back to Home"
        >
          ← Back to Home
        </button>
      </div>
      <div style={styles.card}>
        <div style={styles.cardAccent} />
        <div style={styles.header}>
          <h2 style={styles.title}>Movie Success Predictor</h2>
          <p style={styles.subtitle}>Enter movie details and choose genres to predict success.</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Adult Movie</label>
            <div style={styles.checkboxRow}>
              <input
                type="checkbox"
                name="adult"
                checked={formData.adult}
                onChange={handleChange}
                id="adult"
              />
              <label htmlFor="adult" style={{ color: "#065f46" }}>This movie is for adults</label>
            </div>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Popularity</label>
            <input
              style={styles.input}
              type="number"
              step="0.01"
              name="popularity"
              value={formData.popularity}
              onChange={handleChange}
              placeholder="e.g., 123.45"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Runtime (minutes)</label>
            <input
              style={styles.input}
              type="number"
              name="runtime"
              value={formData.runtime}
              onChange={handleChange}
              placeholder="e.g., 120"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Vote Average</label>
            <input
              style={styles.input}
              type="number"
              step="0.1"
              name="vote_average"
              value={formData.vote_average}
              onChange={handleChange}
              placeholder="e.g., 7.8"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Vote Count</label>
            <input
              style={styles.input}
              type="number"
              name="vote_count"
              value={formData.vote_count}
              onChange={handleChange}
              placeholder="e.g., 3500"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Release Year</label>
            <input
              style={styles.input}
              type="number"
              name="release_year"
              value={formData.release_year}
              onChange={handleChange}
              placeholder="e.g., 2024"
            />
          </div>

          <div style={{ ...styles.field, gridColumn: "1 / -1" }}>
            <label style={styles.label}>Select Genres</label>
            <div style={styles.genresWrap}>
              {genresList.map((genre) => {
                const selected = selectedGenres.includes(genre);
                return (
                  <span
                    key={genre}
                    onClick={() => handleGenreChange(genre)}
                    style={{
                      ...styles.genreChip,
                      ...(selected ? styles.genreChipSelected : {}),
                    }}
                  >
                    {genre}
                  </span>
                );
              })}
            </div>
            <div style={styles.helpText}>Tip: Select multiple genres to better capture your movie’s theme.</div>
          </div>

          <div style={{ ...styles.actions, width: "100%" }}>
            <button type="submit" style={styles.button}>Predict</button>
          </div>
        </form>

        {prediction && (
          <div style={styles.alertSuccess}>
            <strong>Prediction:</strong> {prediction}
          </div>
        )}

        {error && (
          <div style={styles.alertError}>
            <strong>Error:</strong> {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default MoviePredictor;
