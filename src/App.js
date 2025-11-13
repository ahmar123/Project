import React, { useState, useEffect } from "react";
import HomePage from "./Pages/HomePage";
import SignupPage from "./Pages/SignupPage";
import LoginPage from "./Pages/LoginPage";
import EmailVerificationPage from "./Pages/EmailVerificationPage"; // ✅ NEW
import ProfileSelectionPage from "./Pages/ProfileSelectionPage";
import GenreSelection from "./Pages/GenreSelection";
import SuccessPage from "./Pages/SuccessPage";
import AboutUsPage from "./Pages/AboutUsPage";
import ContactUsPage from "./Pages/ContactUsPage";
import DramasPage from "./Pages/DramasPage";
import MoviesPage from "./Pages/MoviesPage";
import CelebsPage from "./Pages/CelebsPage";
import UserProfilePage from "./Pages/UserProfilePage";
import MoviePredictor from "./Pages/MoviePredictor";
import Channels from "./Pages/Channels";
import NewsPage from "./Pages/News";
import userProfileService from "./services/userProfileService";

function App() {
  const [currentStep, setCurrentStep] = useState("home");
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState(""); // ✅ to pass to EmailVerificationPage
  const [signupData, setSignupData] = useState(null); // ✅ to store complete signup data
  const [avatar, setAvatar] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedCelebName, setSelectedCelebName] = useState(null);

  // Check for existing user profile on app load
  useEffect(() => {
    const existingProfile = userProfileService.getCurrentProfile();
    if (existingProfile && existingProfile.isLoggedIn) {
      // Fix username for existing profiles if needed
      const fixedProfile = userProfileService.fixUsernameForExistingProfile();
      const profileToUse = fixedProfile || existingProfile;
      
      setUserProfile(profileToUse);
      setIsLoggedIn(true);
      setUserName(profileToUse.fullname || profileToUse.username || "User");
      setUserEmail(profileToUse.email || "");
      setAvatar(profileToUse.avatar);
      console.log('[App] Existing user profile loaded:', profileToUse);
    }

    // Listen for profile updates (e.g., when ratings are submitted)
    const handleProfileUpdate = (event) => {
      console.log('[App] Profile update event received:', event.detail);
      handleRefreshProfile();
    };

    window.addEventListener('profileUpdated', handleProfileUpdate);

    // Cleanup event listener
    return () => {
      window.removeEventListener('profileUpdated', handleProfileUpdate);
    };
  }, []);

  // Navigation Handlers
  const handleGoToSignup = () => {
    // If user is already logged in, show their profile instead of signup
    if (isLoggedIn && userProfile) {
      setCurrentStep("userProfile");
    } else {
      setCurrentStep("signup");
    }
  };
  const handleGoToLogin = () => setCurrentStep("login");
  const handleGoToAbout = () => setCurrentStep("about");
  const handleGoToContact = () => setCurrentStep("contact");
  const handleGoToDramas = () => setCurrentStep("dramas");
  const handleGoToMovies = () => setCurrentStep("movies");
  const handleGoToChannels = () => setCurrentStep("channels");
  const handleGoToNews = () => setCurrentStep("news");
  const handleGoToCelebs = (celebName) => {
    setSelectedCelebName(celebName || null);
    setCurrentStep("celebs");
  };
  const handleGoToMoviePredictor = () => setCurrentStep("moviePredictor");
  const handleBackToSignup = () => setCurrentStep("signup");
  const handleBackToHome = () => setCurrentStep("home");
  const handleBackToProfile = () => setCurrentStep("profile");
  const handleGoToUserProfile = () => setCurrentStep("userProfile");

  // ⏩ Triggered after signup form is submitted
  const handleSignupComplete = (formData) => {
    setUserName(formData.fullname || "User");
    setUserEmail(formData.email); // ✅ for verification
    setSignupData(formData); // ✅ store complete signup data including username
    setCurrentStep("verify"); // ✅ Go to email verification
  };

  // ✅ After verification, continue to Profile -> Genres -> Success flow
  const handleVerificationSuccess = (userData) => {
    // Persist any backend user data for later profile creation
    if (userData) {
      setSignupData(prevData => ({
        ...prevData,
        ...userData
      }));
    }
    // Do NOT jump to home. Continue onboarding.
    setCurrentStep("profile");
  };

  const handleLoginComplete = (formData) => {
    // If we have user data from backend, use it to create/update profile
    if (formData.user && formData.user.id) {
      const profile = userProfileService.loginUserWithBackendData(formData.user);
      if (profile) {
        setUserProfile(profile);
        setIsLoggedIn(true);
        setUserName(profile.fullname || profile.username || "User");
        setUserEmail(profile.email || "");
        setAvatar(profile.avatar);
        setCurrentStep("home");
        console.log('[App] User logged in with backend data:', profile);
        alert(`Welcome back, ${profile.fullname || profile.username}!`);
        return;
      }
    }
    
    // Fallback to existing login method
    const profile = userProfileService.loginUser(formData);
    if (profile) {
      setUserProfile(profile);
      setIsLoggedIn(true);
      setUserName(profile.fullname || profile.username || "User");
      setUserEmail(profile.email || "");
      setAvatar(profile.avatar);
      setCurrentStep("home");
      console.log('[App] User logged in:', profile);
      alert(`Welcome back, ${profile.fullname || profile.username}!`);
    } else {
      // Handle login failure with proper message
      alert("User not found. Please sign up first or check your email address.");
    }
  };

  const handleConfirmAvatar = (avatarUrl) => {
    setAvatar(avatarUrl);
    setCurrentStep("genres");
  };

  const handleConfirmGenres = (selectedGenres) => {
    console.log("Genres selected:", selectedGenres);
    setCurrentStep("success");
  };

  const handleSuccessComplete = () => {
    // Create user profile when signup is complete
    const profileData = {
      fullname: userName,
      email: userEmail,
      username: signupData?.username || userEmail.split('@')[0], // Use actual username from signup
      avatar: avatar,
      preferences: {
        favoriteGenres: [], // You can pass selectedGenres here if needed
        watchlist: [],
        ratings: {}
      }
    };
    
    // If user already exists (e.g., from a previous attempt), auto-login and go home
    if (userProfileService.userExists(userEmail)) {
      const loggedIn = userProfileService.loginUser({ email: userEmail });
      if (loggedIn) {
        setUserProfile(loggedIn);
        setIsLoggedIn(true);
        setUserName(loggedIn.fullname || loggedIn.username || "User");
        setUserEmail(loggedIn.email || "");
        setAvatar(loggedIn.avatar);
        console.log('[App] Existing user detected at success step. Auto-logged in.');
        setCurrentStep("home");
        return;
      }
      // If auto-login somehow fails, fall through to try creating profile
    }
    
    // Create profile using the userProfileService
    const newProfile = userProfileService.createProfile(profileData);
    if (newProfile) {
      setUserProfile(newProfile);
      setIsLoggedIn(true);
      
      console.log('[App] User profile created:', newProfile);
      alert(`Welcome to EntertainAnalytics, ${userName}! Your profile has been created.`);
      setCurrentStep("home");
    } else {
      // If create failed because user exists or other reason, try final fallback login
      const fallbackLogin = userProfileService.loginUser({ email: userEmail });
      if (fallbackLogin) {
        setUserProfile(fallbackLogin);
        setIsLoggedIn(true);
        setUserName(fallbackLogin.fullname || fallbackLogin.username || "User");
        setUserEmail(fallbackLogin.email || "");
        setAvatar(fallbackLogin.avatar);
        setCurrentStep("home");
      } else {
        alert("Failed to create profile. Please try again.");
      }
    }
  };

  // Logout handler
  const handleLogout = () => {
    userProfileService.logoutUser();
    setUserProfile(null);
    setIsLoggedIn(false);
    setUserName("");
    setUserEmail("");
    setAvatar(null);
    setCurrentStep("home");
    console.log('[App] User logged out');
  };

  // Update user profile handler
  const handleUpdateProfile = (updatedData) => {
    if (userProfile) {
      const updatedProfile = userProfileService.updateProfile(updatedData);
      if (updatedProfile) {
        setUserProfile(updatedProfile);
        setUserName(updatedProfile.fullname || updatedProfile.username || "User");
        setUserEmail(updatedProfile.email || "");
        alert("Profile updated successfully!");
      }
    }
  };

  // Refresh user profile data (for when ratings are updated)
  const handleRefreshProfile = () => {
    const currentProfile = userProfileService.getCurrentProfile();
    if (currentProfile) {
      setUserProfile(currentProfile);
      console.log('[App] Profile refreshed with updated data:', currentProfile);
    }
  };

  return (
    <>
      {currentStep === "home" && (
        <HomePage
          goToSignup={handleGoToSignup}
          goToLogin={handleGoToLogin}
          goToAbout={handleGoToAbout}
          goToContact={handleGoToContact}
          goToDramas={handleGoToDramas}
          goToMovies={handleGoToMovies}
          goToChannels={handleGoToChannels}
          goToNews={handleGoToNews}
          goToCelebs={handleGoToCelebs}
          goToMoviePredictor={handleGoToMoviePredictor}
          userProfile={userProfile}
          isLoggedIn={isLoggedIn}
          onLogout={handleLogout}
          goToUserProfile={handleGoToUserProfile}
        />
      )}

      {currentStep === "signup" && (
        <SignupPage
          onSignupComplete={handleSignupComplete}
          switchToLogin={handleGoToLogin}
          onBack={handleBackToHome}
        />
      )}

      {currentStep === "verify" && (
        <EmailVerificationPage
          email={userEmail}
          onVerifySuccess={handleVerificationSuccess} // ✅ Move to profile
          onBack={handleBackToSignup}
        />
      )}

      {currentStep === "login" && (
        <LoginPage
          onLoginComplete={handleLoginComplete}
          switchToSignup={handleGoToSignup}
          onBack={handleBackToHome}
        />
      )}

      {currentStep === "profile" && (
        <ProfileSelectionPage
          name={userName}
          onBack={handleBackToSignup}
          onConfirm={handleConfirmAvatar}
        />
      )}

      {currentStep === "genres" && (
        <GenreSelection
          name={userName}
          selectedAvatar={avatar}
          onBack={handleBackToProfile}
          onContinue={handleConfirmGenres}
        />
      )}

      {currentStep === "success" && (
        <SuccessPage
          name={userName}
          selectedAvatar={avatar}
          onComplete={handleSuccessComplete}
        />
      )}

      {currentStep === "about" && <AboutUsPage goBack={handleBackToHome} goToHome={handleBackToHome} />}
      {currentStep === "contact" && <ContactUsPage goToHome={handleBackToHome} goToSignup={handleGoToSignup} goToLogin={handleGoToLogin} goToAbout={handleGoToAbout} goToContact={handleGoToContact} goToDramas={handleGoToDramas} goToMovies={handleGoToMovies} />}
      {currentStep === "dramas" && (
        <DramasPage
          goToHome={handleBackToHome}
          goToSignup={handleGoToSignup}
          goToLogin={handleGoToLogin}
          goToAbout={handleGoToAbout}
          goToContact={handleGoToContact}
          goToDramas={handleGoToDramas}
          goToMovies={handleGoToMovies}
          goToCelebs={handleGoToCelebs}
          userProfile={userProfile}
          isLoggedIn={isLoggedIn}
          onLogout={handleLogout}
          goToUserProfile={handleGoToUserProfile}
        />
      )}

      {currentStep === "movies" && (
        <MoviesPage
          goToHome={handleBackToHome}
          goToSignup={handleGoToSignup}
          goToLogin={handleGoToLogin}
          goToAbout={handleGoToAbout}
          goToContact={handleGoToContact}
          goToDramas={handleGoToDramas}
          goToMovies={handleGoToMovies}
          goToCelebs={handleGoToCelebs}
          userProfile={userProfile}
          isLoggedIn={isLoggedIn}
          onLogout={handleLogout}
          goToUserProfile={handleGoToUserProfile}
        />
      )}
      {currentStep === "channels" && (
        <Channels goToHome={handleBackToHome} />
      )}
      {currentStep === "news" && (
        <NewsPage goBack={handleBackToHome} />
      )}
      {currentStep === "celebs" && (
        <CelebsPage
          goToHome={handleBackToHome}
          goToSignup={handleGoToSignup}
          goToLogin={handleGoToLogin}
          goToAbout={handleGoToAbout}
          goToContact={handleGoToContact}
          goToDramas={handleGoToDramas}
          goToMovies={handleGoToMovies}
          goToCelebs={handleGoToCelebs}
          selectedCelebName={selectedCelebName}
          userProfile={userProfile}
          isLoggedIn={isLoggedIn}
          onLogout={handleLogout}
          goToUserProfile={handleGoToUserProfile}
        />
      )}
      {currentStep === "userProfile" && (
        <UserProfilePage
          userProfile={userProfile}
          onBack={handleBackToHome}
          onLogout={handleLogout}
          onUpdateProfile={handleUpdateProfile}
        />
      )}
      {currentStep === "moviePredictor" && (
        <MoviePredictor onBack={handleBackToHome} />
      )}
    </>
  );
}

export default App;
