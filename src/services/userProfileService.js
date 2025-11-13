class UserProfileService {
  constructor() {
    this.storageKey = 'entertainAnalytics_userProfile';
    this.usersDbKey = 'entertainAnalytics_usersDatabase';
    this.currentUserKey = 'entertainAnalytics_currentUser';
  }

  // Get all registered users
  getAllUsers() {
    try {
      const usersData = localStorage.getItem(this.usersDbKey);
      return usersData ? JSON.parse(usersData) : {};
    } catch (error) {
      console.error('[UserProfileService] Error getting users database:', error);
      return {};
    }
  }

  // Save user to database
  saveUserToDatabase(profile) {
    const users = this.getAllUsers();
    users[profile.email] = profile; // Use email as unique key
    localStorage.setItem(this.usersDbKey, JSON.stringify(users));
    console.log('[UserProfileService] User saved to database:', profile.email);
  }

  // Check if user exists in database
  userExists(email) {
    const users = this.getAllUsers();
    return !!users[email];
  }

  // Get user from database
  getUserFromDatabase(email) {
    const users = this.getAllUsers();
    return users[email] || null;
  }

  // Create a new user profile
  createProfile(userData) {
    // Check if user already exists
    if (this.userExists(userData.email)) {
      console.log('[UserProfileService] User already exists:', userData.email);
      return null;
    }

    const profile = {
      id: this.generateUserId(),
      fullname: userData.fullname || '',
      email: userData.email || '',
      username: userData.username || '',
      avatar: userData.avatar || null,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      isLoggedIn: true,
      preferences: {
        favoriteGenres: userData.preferences?.favoriteGenres || [],
        watchlist: [],
        ratings: {}
      }
    };

    // Save to users database
    this.saveUserToDatabase(profile);
    
    // Set as current user
    localStorage.setItem(this.currentUserKey, profile.email);
    localStorage.setItem(this.storageKey, JSON.stringify(profile));
    
    console.log('[UserProfileService] Profile created:', profile);
    return profile;
  }

  // Get current user profile
  getCurrentProfile() {
    try {
      const profileData = localStorage.getItem(this.storageKey);
      if (profileData) {
        const profile = JSON.parse(profileData);
        // Check if user is still logged in
        if (profile.isLoggedIn) {
          return profile;
        }
      }
      return null;
    } catch (error) {
      console.error('[UserProfileService] Error getting profile:', error);
      return null;
    }
  }

  // Update user profile
  updateProfile(updates) {
    const currentProfile = this.getCurrentProfile();
    if (!currentProfile) {
      console.error('[UserProfileService] No profile found to update');
      return null;
    }

    const updatedProfile = {
      ...currentProfile,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    // Also update in users database
    this.saveUserToDatabase(updatedProfile);
    localStorage.setItem(this.storageKey, JSON.stringify(updatedProfile));
    console.log('[UserProfileService] Profile updated:', updatedProfile);
    return updatedProfile;
  }

  // Fix existing profiles with incorrect usernames (migration function)
  fixUsernameForExistingProfile() {
    const currentProfile = this.getCurrentProfile();
    if (!currentProfile) {
      return null;
    }

    // Check if username looks like an email prefix (contains only numbers)
    if (currentProfile.username && /^\d+$/.test(currentProfile.username)) {
      console.log('[UserProfileService] Fixing username for existing profile');
      // For now, we'll use a generic username, but this could be improved
      // to prompt user for their preferred username
      const fixedUsername = currentProfile.fullname ? 
        currentProfile.fullname.toLowerCase().replace(/\s+/g, '') : 
        'user' + Math.random().toString(36).substr(2, 5);
      
      return this.updateProfile({ username: fixedUsername });
    }
    
    return currentProfile;
  }

  // Login existing user
  loginUser(credentials) {
    const email = credentials.email || credentials.username;
    
    // Check if user exists in database
    if (!this.userExists(email)) {
      console.log('[UserProfileService] User not found:', email);
      return null;
    }
    
    // Get user from database
    const userProfile = this.getUserFromDatabase(email);
    if (!userProfile) {
      console.log('[UserProfileService] Failed to retrieve user profile:', email);
      return null;
    }
    
    // In a real app, you would validate password here
    // For now, we'll just log them in if they exist
    
    // Update login status
    const updatedProfile = {
      ...userProfile,
      isLoggedIn: true,
      lastLogin: new Date().toISOString()
    };
    
    // Save updated profile back to database
    this.saveUserToDatabase(updatedProfile);
    
    // Set as current user
    localStorage.setItem(this.currentUserKey, updatedProfile.email);
    localStorage.setItem(this.storageKey, JSON.stringify(updatedProfile));
    
    console.log('[UserProfileService] User logged in successfully:', updatedProfile.email);
    return updatedProfile;
  }

  // Login user with backend data (for new users)
  loginUserWithBackendData(userData) {
    if (!userData || !userData.email) {
      console.log('[UserProfileService] Invalid user data provided');
      return null;
    }

    // Create profile from backend data
    const profileData = {
      id: userData.id,
      fullname: userData.fullname || userData.name,
      username: userData.username,
      email: userData.email,
      avatar: userData.avatar || "",
      isLoggedIn: true,
      lastLogin: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      preferences: {
        favoriteGenres: [],
        watchlist: [],
        ratings: {}
      }
    };

    // Save to database
    this.saveUserToDatabase(profileData);
    
    // Set as current user
    localStorage.setItem(this.currentUserKey, profileData.email);
    localStorage.setItem(this.storageKey, JSON.stringify(profileData));
    
    console.log('[UserProfileService] User logged in with backend data:', profileData.email);
    return profileData;
  }

  // Logout user
  logoutUser() {
    const currentProfile = this.getCurrentProfile();
    if (currentProfile) {
      const updatedProfile = {
        ...currentProfile,
        isLoggedIn: false,
        lastLogout: new Date().toISOString()
      };
      
      // Save updated profile back to database
      this.saveUserToDatabase(updatedProfile);
      
      // Clear current user session
      localStorage.removeItem(this.currentUserKey);
      localStorage.removeItem(this.storageKey);
      
      console.log('[UserProfileService] User logged out:', currentProfile.email);
      return true;
    }
    return false;
  }

  // Check if user is logged in
  isUserLoggedIn() {
    const profile = this.getCurrentProfile();
    return profile && profile.isLoggedIn;
  }

  // Clear profile (complete logout/delete)
  clearProfile() {
    localStorage.removeItem(this.storageKey);
    localStorage.removeItem(this.currentUserKey);
    console.log('[UserProfileService] Profile cleared');
  }

  // Get list of all registered users (for debugging/admin)
  getRegisteredUsersList() {
    const users = this.getAllUsers();
    return Object.keys(users).map(email => ({
      email: email,
      fullname: users[email].fullname,
      username: users[email].username,
      createdAt: users[email].createdAt,
      lastLogin: users[email].lastLogin,
      isLoggedIn: users[email].isLoggedIn
    }));
  }

  // Validate user credentials (can be enhanced for password validation)
  validateCredentials(credentials) {
    const email = credentials.email || credentials.username;
    
    if (!email) {
      return { valid: false, message: 'Email or username is required' };
    }
    
    if (!this.userExists(email)) {
      return { valid: false, message: 'User not found. Please sign up first.' };
    }
    
    // In a real app, you would validate password here
    // For now, we'll just check if user exists
    return { valid: true, message: 'Credentials valid' };
  }

  // Generate unique user ID
  generateUserId() {
    return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // Add to watchlist
  addToWatchlist(item) {
    const profile = this.getCurrentProfile();
    if (profile) {
      const watchlist = profile.preferences.watchlist || [];
      if (!watchlist.find(w => w.id === item.id)) {
        watchlist.push({
          ...item,
          addedAt: new Date().toISOString()
        });
        
        this.updateProfile({
          preferences: {
            ...profile.preferences,
            watchlist
          }
        });
      }
    }
  }

  // Remove from watchlist
  removeFromWatchlist(itemId) {
    const profile = this.getCurrentProfile();
    if (profile) {
      const watchlist = profile.preferences.watchlist.filter(w => w.id !== itemId);
      this.updateProfile({
        preferences: {
          ...profile.preferences,
          watchlist
        }
      });
    }
  }

  // Add rating
  addRating(itemId, rating) {
    const profile = this.getCurrentProfile();
    if (profile) {
      const ratings = { ...profile.preferences.ratings };
      ratings[itemId] = {
        rating,
        ratedAt: new Date().toISOString()
      };
      
      this.updateProfile({
        preferences: {
          ...profile.preferences,
          ratings
        }
      });
    }
  }
}

// Export singleton instance
const userProfileService = new UserProfileService();
export default userProfileService;
