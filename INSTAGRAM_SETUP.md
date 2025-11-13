# Instagram API Setup Guide

## Problem
Instagram followers are showing as "N/A" because the RapidAPI key is not configured.

## Solution

### Step 1: Get RapidAPI Key
1. Go to https://rapidapi.com/maatootz/api/instagram-scraper-stable-api/
2. Sign up for a free account
3. Subscribe to the Instagram Scraper API (free tier available)
4. Copy your API key

### Step 2: Create Environment File
1. Create a file named `.env` in the `client` folder
2. Add this line to the file:
```
REACT_APP_RAPIDAPI_KEY=your_actual_api_key_here
```
3. Replace `your_actual_api_key_here` with your real RapidAPI key

### Step 3: Restart Development Server
1. Stop your current development server (Ctrl+C)
2. Run `npm start` again

### Alternative: Use Mock Data
If you don't want to set up the API, the service will automatically show "N/A" for all Instagram followers.

## Testing
After setup, check the browser console for:
- `[InstagramService] API not configured` - means API key is missing
- `[InstagramService] Fetching followers for: username` - means API is working
- `[InstagramService] All endpoints failed` - means API calls are failing

## Troubleshooting
1. Make sure the `.env` file is in the `client` folder
2. Make sure the variable name starts with `REACT_APP_`
3. Restart the development server after adding the `.env` file
4. Check browser console for error messages 