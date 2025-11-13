import axios from 'axios';

class InstagramService {
  constructor() {
    // Check if API key is available
    this.apiKey = process.env.REACT_APP_RAPIDAPI_KEY;
    this.isConfigured = !!this.apiKey;
    
    if (this.isConfigured) {
      this.apiClient = axios.create({
        baseURL: 'https://instagram120.p.rapidapi.com',
        headers: {
          'X-RapidAPI-Key': this.apiKey,
          'X-RapidAPI-Host': 'instagram120.p.rapidapi.com',
          'Content-Type': 'application/json'
        }
      });
    } else {
      console.warn('[InstagramService] RapidAPI key not found. Instagram followers will show as N/A');
    }
  }

  async getFollowerCount(username) {
    if (!username) return 'N/A';
    
    // If API is not configured, return N/A
    if (!this.isConfigured) {
      console.log('[InstagramService] API not configured, returning N/A for:', username);
      return 'N/A';
    }
    
    try {
      console.log('[InstagramService] Fetching followers for:', username);
      
      // Try different endpoints for Instagram120 API
      const endpoints = [
        '/userinfo',
        '/user',
        '/profile'
      ];
      
      for (const endpoint of endpoints) {
        try {
          const response = await this.apiClient.get(`${endpoint}/${username}`);
          
          console.log('[InstagramService] API response for', username, 'from', endpoint, ':', response.data);
          
          // Try different response formats
          const count = response.data.followers_count || 
                       response.data.edge_followed_by?.count ||
                       response.data.user?.edge_followed_by?.count ||
                       response.data.followers;
          
          if (count) {
            return count;
          }
        } catch (endpointError) {
          console.log(`[InstagramService] Endpoint ${endpoint} failed for ${username}:`, endpointError.message);
          continue;
        }
      }
      
      // If all endpoints fail, return N/A
      console.log('[InstagramService] All endpoints failed for:', username);
      return 'N/A';
      
    } catch (error) {
      console.error(`[InstagramService] Error fetching Instagram followers for ${username}:`, error);
      if (error.response) {
        console.error('[InstagramService] Error response data:', error.response.data);
      }
      return 'N/A';
    }
  }

  formatFollowerCount(count) {
    if (typeof count !== 'number') return count;
    
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    } else if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  }
}

// Create an instance and export it
const instagramService = new InstagramService();
export default instagramService; 