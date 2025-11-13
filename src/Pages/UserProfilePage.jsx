"use client"

import { useState } from "react"

const UserProfilePage = ({ userProfile, onBack, onLogout, onUpdateProfile }) => {
  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState({
    fullname: userProfile?.fullname || '',
    username: userProfile?.username || '',
    email: userProfile?.email || ''
  })
  const [showFavoritesPopup, setShowFavoritesPopup] = useState(false)
  const [showRatingsPopup, setShowRatingsPopup] = useState(false)
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [pwLoading, setPwLoading] = useState(false)
  const [pwMessage, setPwMessage] = useState(null)

  const handleEditToggle = () => {
    setIsEditing(!isEditing)
    if (!isEditing) {
      setEditData({
        fullname: userProfile?.fullname || '',
        username: userProfile?.username || '',
        email: userProfile?.email || ''
      })
    }
  }

  const handleSaveChanges = () => {
    if (onUpdateProfile) {
      onUpdateProfile(editData)
    }
    setIsEditing(false)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setEditData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handlePwInputChange = (e) => {
    const { name, value } = e.target
    setPwForm(prev => ({ ...prev, [name]: value }))
  }

  const handleChangePassword = async () => {
    setPwMessage(null)
    const { currentPassword, newPassword, confirmPassword } = pwForm
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPwMessage({ type: 'error', text: 'Please fill all password fields.' })
      return
    }
    if (newPassword.length < 6) {
      setPwMessage({ type: 'error', text: 'New password must be at least 6 characters.' })
      return
    }
    if (newPassword !== confirmPassword) {
      setPwMessage({ type: 'error', text: 'New password and confirm password do not match.' })
      return
    }
    try {
      setPwLoading(true)
      const res = await fetch("http://localhost:5000/api/change-password", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userProfile.email, currentPassword, newPassword })
      })

      const contentType = res.headers.get('content-type') || ''
      let data
      if (contentType.includes('application/json')) {
        data = await res.json()
      } else {
        const text = await res.text()
        data = { success: false, message: text }
      }

      if (!res.ok || data.success === false) {
        const msg = data?.message || data?.error || `HTTP ${res.status}`
        throw new Error(msg)
      }
      setPwMessage({ type: 'success', text: data.message || 'Password changed successfully.' })
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (e) {
      setPwMessage({ type: 'error', text: e.message })
    } finally {
      setPwLoading(false)
    }
  }

  if (!userProfile) {
    return (
      <div style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #1e293b 100%)",
        color: "white",
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      }}>
        <div style={{ textAlign: "center" }}>
          <h2>No Profile Found</h2>
          <p>Please login or signup first.</p>
          <button
            onClick={onBack}
            style={{
              background: "#10b981",
              color: "white",
              border: "none",
              padding: "0.75rem 1.5rem",
              borderRadius: "0.5rem",
              cursor: "pointer",
              fontSize: "1rem",
              fontWeight: "600",
              marginTop: "1rem"
            }}
          >
            Go Back
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #1e293b 100%)",
      color: "white",
      padding: "2rem"
    }}>
      {/* Header */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "2rem",
        maxWidth: "800px",
        margin: "0 auto 2rem"
      }}>
        <button
          onClick={onBack}
          style={{
            background: "rgba(255, 255, 255, 0.1)",
            color: "white",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            padding: "0.75rem 1rem",
            borderRadius: "0.5rem",
            cursor: "pointer",
            fontSize: "1rem",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem"
          }}
        >
          ← Back to Home
        </button>

        <div style={{ display: "flex", gap: "1rem" }}>
          <button
            onClick={handleEditToggle}
            style={{
              background: isEditing ? "#ef4444" : "#10b981",
              color: "white",
              border: "none",
              padding: "0.75rem 1rem",
              borderRadius: "0.5rem",
              cursor: "pointer",
              fontSize: "1rem",
              fontWeight: "600"
            }}
          >
            {isEditing ? "Cancel" : "Edit Profile"}
          </button>

          <button
            onClick={onLogout}
            style={{
              background: "#dc2626",
              color: "white",
              border: "none",
              padding: "0.75rem 1rem",
              borderRadius: "0.5rem",
              cursor: "pointer",
              fontSize: "1rem",
              fontWeight: "600"
            }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Profile Content */}
      <div style={{
        maxWidth: "800px",
        margin: "0 auto",
        background: "rgba(255, 255, 255, 0.1)",
        backdropFilter: "blur(20px)",
        borderRadius: "1rem",
        padding: "2rem",
        border: "1px solid rgba(255, 255, 255, 0.2)"
      }}>
        {/* Profile Header */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "2rem",
          marginBottom: "2rem",
          paddingBottom: "2rem",
          borderBottom: "1px solid rgba(255, 255, 255, 0.2)"
        }}>
          {/* Avatar */}
          <div style={{
            width: "120px",
            height: "120px",
            borderRadius: "50%",
            background: userProfile.avatar ? `url('${userProfile.avatar}')` : "linear-gradient(135deg, #10b981, #059669)",
            backgroundSize: "cover",
            backgroundPosition: "center",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "2rem",
            fontWeight: "bold",
            color: "white",
            border: "4px solid rgba(255, 255, 255, 0.2)"
          }}>
            {!userProfile.avatar && (userProfile.fullname?.charAt(0) || userProfile.username?.charAt(0) || "U")}
          </div>

          {/* User Info */}
          <div style={{ flex: 1 }}>
            {isEditing ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <input
                  type="text"
                  name="fullname"
                  value={editData.fullname}
                  onChange={handleInputChange}
                  placeholder="Full Name"
                  style={{
                    background: "rgba(255, 255, 255, 0.1)",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    borderRadius: "0.5rem",
                    padding: "0.75rem",
                    color: "white",
                    fontSize: "1rem"
                  }}
                />
                <input
                  type="text"
                  name="username"
                  value={editData.username}
                  onChange={handleInputChange}
                  placeholder="Username"
                  style={{
                    background: "rgba(255, 255, 255, 0.1)",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    borderRadius: "0.5rem",
                    padding: "0.75rem",
                    color: "white",
                    fontSize: "1rem"
                  }}
                />
                <input
                  type="email"
                  name="email"
                  value={editData.email}
                  onChange={handleInputChange}
                  placeholder="Email"
                  style={{
                    background: "rgba(255, 255, 255, 0.1)",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    borderRadius: "0.5rem",
                    padding: "0.75rem",
                    color: "white",
                    fontSize: "1rem"
                  }}
                />
                <button
                  onClick={handleSaveChanges}
                  style={{
                    background: "#10b981",
                    color: "white",
                    border: "none",
                    padding: "0.75rem 1rem",
                    borderRadius: "0.5rem",
                    cursor: "pointer",
                    fontSize: "1rem",
                    fontWeight: "600",
                    alignSelf: "flex-start"
                  }}
                >
                  Save Changes
                </button>
              </div>
            ) : (
              <>
                <h1 style={{ margin: "0 0 0.5rem 0", fontSize: "2rem", fontWeight: "700" }}>
                  {userProfile.fullname || userProfile.username || "User"}
                </h1>
                <p style={{ margin: "0 0 0.5rem 0", fontSize: "1.1rem", opacity: 0.8 }}>
                  @{userProfile.username || "user"}
                </p>
                <p style={{ margin: "0", fontSize: "1rem", opacity: 0.7 }}>
                  {userProfile.email}
                </p>
              </>
            )}
          </div>
        </div>

        {/* Profile Stats */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1rem",
          marginBottom: "2rem"
        }}>
          <div 
            style={{
              background: "rgba(16, 185, 129, 0.1)",
              border: "1px solid rgba(16, 185, 129, 0.3)",
              borderRadius: "0.75rem",
              padding: "1.5rem",
              textAlign: "center",
              cursor: "pointer",
              transition: "all 0.3s ease"
            }}
            onClick={() => setShowFavoritesPopup(true)}
            onMouseEnter={(e) => {
              e.target.style.background = "rgba(16, 185, 129, 0.15)";
              e.target.style.transform = "translateY(-2px)";
            }}
            onMouseLeave={(e) => {
              e.target.style.background = "rgba(16, 185, 129, 0.1)";
              e.target.style.transform = "translateY(0)";
            }}
          >
            <h3 style={{ margin: "0 0 0.5rem 0", color: "#10b981" }}>Favourites</h3>
            <p style={{ margin: "0", fontSize: "1.5rem", fontWeight: "bold" }}>
              {userProfile.preferences?.totalFavorites || 0}
            </p>
            <p style={{ margin: "0.5rem 0 0 0", fontSize: "0.8rem", opacity: 0.7 }}>Click to view</p>
          </div>

          <div 
            style={{
              background: "rgba(59, 130, 246, 0.1)",
              border: "1px solid rgba(59, 130, 246, 0.3)",
              borderRadius: "0.75rem",
              padding: "1.5rem",
              textAlign: "center",
              cursor: "pointer",
              transition: "all 0.3s ease"
            }}
            onClick={() => setShowRatingsPopup(true)}
            onMouseEnter={(e) => {
              e.target.style.background = "rgba(59, 130, 246, 0.15)";
              e.target.style.transform = "translateY(-2px)";
            }}
            onMouseLeave={(e) => {
              e.target.style.background = "rgba(59, 130, 246, 0.1)";
              e.target.style.transform = "translateY(0)";
            }}
          >
            <h3 style={{ margin: "0 0 0.5rem 0", color: "#3b82f6" }}>Ratings Given</h3>
            <p style={{ margin: "0", fontSize: "1.5rem", fontWeight: "bold" }}>
              {Object.keys(userProfile.preferences?.ratings || {}).length}
            </p>
            <p style={{ margin: "0.5rem 0 0 0", fontSize: "0.8rem", opacity: 0.7 }}>Click to view</p>
          </div>

          <div style={{
            background: "rgba(168, 85, 247, 0.1)",
            border: "1px solid rgba(168, 85, 247, 0.3)",
            borderRadius: "0.75rem",
            padding: "1.5rem",
            textAlign: "center"
          }}>
            <h3 style={{ margin: "0 0 0.5rem 0", color: "#a855f7" }}>Member Since</h3>
            <p style={{ margin: "0", fontSize: "1rem", fontWeight: "bold" }}>
              {new Date(userProfile.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Account Information */}
        <div style={{
          background: "rgba(255, 255, 255, 0.05)",
          borderRadius: "0.75rem",
          padding: "1.5rem",
          marginBottom: "2rem"
        }}>
          <h3 style={{ margin: "0 0 1rem 0", color: "#10b981" }}>Account Information</h3>
          <div style={{ display: "grid", gap: "0.75rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ opacity: 0.8 }}>User ID:</span>
              <span style={{ fontFamily: "monospace", fontSize: "0.9rem" }}>{userProfile.id}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ opacity: 0.8 }}>Last Login:</span>
              <span>{new Date(userProfile.lastLogin).toLocaleString()}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ opacity: 0.8 }}>Account Status:</span>
              <span style={{ color: "#10b981", fontWeight: "600" }}>Active</span>
            </div>
          </div>
        </div>

        {/* Change Password */}
        <div style={{
          background: "rgba(255, 255, 255, 0.05)",
          borderRadius: "0.75rem",
          padding: "1.5rem",
          marginBottom: "2rem",
          border: "1px solid rgba(255, 255, 255, 0.1)"
        }}>
          <h3 style={{ margin: "0 0 1rem 0", color: "#3b82f6" }}>Change Password</h3>
          <div style={{ display: "grid", gap: "0.75rem", maxWidth: "480px" }}>
            <input
              type="password"
              name="currentPassword"
              value={pwForm.currentPassword}
              onChange={handlePwInputChange}
              placeholder="Current Password"
              style={{
                background: "rgba(255, 255, 255, 0.1)",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                borderRadius: "0.5rem",
                padding: "0.75rem",
                color: "white",
                fontSize: "1rem"
              }}
            />
            <input
              type="password"
              name="newPassword"
              value={pwForm.newPassword}
              onChange={handlePwInputChange}
              placeholder="New Password"
              style={{
                background: "rgba(255, 255, 255, 0.1)",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                borderRadius: "0.5rem",
                padding: "0.75rem",
                color: "white",
                fontSize: "1rem"
              }}
            />
            <input
              type="password"
              name="confirmPassword"
              value={pwForm.confirmPassword}
              onChange={handlePwInputChange}
              placeholder="Confirm New Password"
              style={{
                background: "rgba(255, 255, 255, 0.1)",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                borderRadius: "0.5rem",
                padding: "0.75rem",
                color: "white",
                fontSize: "1rem"
              }}
            />

            {pwMessage && (
              <div style={{
                background: pwMessage.type === 'success' ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                border: `1px solid ${pwMessage.type === 'success' ? 'rgba(16,185,129,0.4)' : 'rgba(239,68,68,0.4)'}`,
                color: pwMessage.type === 'success' ? '#10b981' : '#f87171',
                padding: '0.75rem',
                borderRadius: '0.5rem'
              }}>
                {pwMessage.text}
              </div>
            )}

            <button
              onClick={handleChangePassword}
              disabled={pwLoading}
              style={{
                background: pwLoading ? 'rgba(16,185,129,0.6)' : '#10b981',
                color: 'white',
                border: 'none',
                padding: '0.75rem 1rem',
                borderRadius: '0.5rem',
                cursor: pwLoading ? 'not-allowed' : 'pointer',
                fontSize: '1rem',
                fontWeight: '600',
                width: 'fit-content'
              }}
            >
              {pwLoading ? 'Saving...' : 'Update Password'}
            </button>
          </div>
        </div>

        {/* Favorite Genres */}
        {userProfile.preferences?.favoriteGenres?.length > 0 && (
          <div style={{
            background: "rgba(255, 255, 255, 0.05)",
            borderRadius: "0.75rem",
            padding: "1.5rem"
          }}>
            <h3 style={{ margin: "0 0 1rem 0", color: "#10b981" }}>Favorite Genres</h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              {userProfile.preferences.favoriteGenres.map((genre, index) => (
                <span
                  key={index}
                  style={{
                    background: "rgba(16, 185, 129, 0.2)",
                    color: "#10b981",
                    padding: "0.5rem 1rem",
                    borderRadius: "1rem",
                    fontSize: "0.9rem",
                    border: "1px solid rgba(16, 185, 129, 0.3)"
                  }}
                >
                  {genre}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Favourites Popup */}
        {showFavoritesPopup && (
          <div style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000
          }}>
            <div style={{
              background: "linear-gradient(135deg, #1e293b, #334155)",
              borderRadius: "1rem",
              padding: "2rem",
              maxWidth: "500px",
              width: "90%",
              maxHeight: "70vh",
              overflow: "auto",
              border: "1px solid rgba(16, 185, 129, 0.3)"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                <h2 style={{ margin: 0, color: "#10b981" }}>My Favourites</h2>
                <button 
                  onClick={() => setShowFavoritesPopup(false)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#ef4444",
                    fontSize: "1.5rem",
                    cursor: "pointer",
                    padding: "0.5rem"
                  }}
                >
                  ✕
                </button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {userProfile.preferences?.favorites?.length > 0 ? (
                  userProfile.preferences.favorites.map((title, index) => (
                    <div key={index} style={{
                      background: "rgba(16, 185, 129, 0.1)",
                      border: "1px solid rgba(16, 185, 129, 0.3)",
                      borderRadius: "0.5rem",
                      padding: "1rem",
                      color: "white"
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <span style={{ color: "#10b981" }}>❤️</span>
                        <span style={{ fontWeight: "600" }}>{title}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p style={{ color: "#9ca3af", textAlign: "center", margin: "2rem 0" }}>
                    No favourites added yet. Start adding dramas and movies to your favourites!
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Ratings Popup */}
        {showRatingsPopup && (
          <div style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000
          }}>
            <div style={{
              background: "linear-gradient(135deg, #1e293b, #334155)",
              borderRadius: "1rem",
              padding: "2rem",
              maxWidth: "500px",
              width: "90%",
              maxHeight: "70vh",
              overflow: "auto",
              border: "1px solid rgba(59, 130, 246, 0.3)"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                <h2 style={{ margin: 0, color: "#3b82f6" }}>My Ratings</h2>
                <button 
                  onClick={() => setShowRatingsPopup(false)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#ef4444",
                    fontSize: "1.5rem",
                    cursor: "pointer",
                    padding: "0.5rem"
                  }}
                >
                  ✕
                </button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {userProfile.preferences?.ratings && Object.keys(userProfile.preferences.ratings).length > 0 ? (
                  Object.entries(userProfile.preferences.ratings).map(([title, rating], index) => (
                    <div key={index} style={{
                      background: "rgba(59, 130, 246, 0.1)",
                      border: "1px solid rgba(59, 130, 246, 0.3)",
                      borderRadius: "0.5rem",
                      padding: "1rem",
                      color: "white"
                    }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontWeight: "600" }}>{title}</span>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                          <span style={{ color: "#fbbf24" }}>{'⭐'.repeat(rating)}</span>
                          <span style={{ color: "#3b82f6", fontWeight: "bold" }}>{rating}/5</span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p style={{ color: "#9ca3af", textAlign: "center", margin: "2rem 0" }}>
                    No ratings given yet. Start rating dramas and movies!
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default UserProfilePage
