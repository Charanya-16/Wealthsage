// Google OAuth Authentication Service
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

class GoogleAuthService {
  constructor() {
    this.clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    this.redirectUri = `${window.location.origin}/auth/google/callback`;
    this.scope = 'openid email profile';
  }

  // Get Google OAuth authorization URL
  async getAuthUrl() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/google/url`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.auth_url;
    } catch (error) {
      console.error('Error getting Google auth URL:', error);
      throw new Error('Failed to get Google authentication URL');
    }
  }

  // Handle Google OAuth callback
  async handleCallback(code) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/google/callback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Store session data
      if (data.user && data.session_token) {
        localStorage.setItem('session_token', data.session_token);
        localStorage.setItem('user_data', JSON.stringify(data.user));
      }

      return data;
    } catch (error) {
      console.error('Error handling Google OAuth callback:', error);
      throw new Error('Google authentication failed');
    }
  }

  // Initiate Google OAuth flow
  async initiateAuth() {
    try {
      const authUrl = await this.getAuthUrl();
      
      // Redirect to Google OAuth
      window.location.href = authUrl;
    } catch (error) {
      console.error('Error initiating Google auth:', error);
      throw error;
    }
  }

  // Check if user is authenticated via Google
  isGoogleAuthenticated() {
    const userData = localStorage.getItem('user_data');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        return user.provider === 'google';
      } catch (error) {
        return false;
      }
    }
    return false;
  }

  // Get Google user info
  getGoogleUserInfo() {
    const userData = localStorage.getItem('user_data');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        if (user.provider === 'google') {
          return {
            id: user.id,
            email: user.email,
            name: user.display_name,
            picture: user.picture,
            provider: 'google'
          };
        }
      } catch (error) {
        console.error('Error parsing Google user data:', error);
      }
    }
    return null;
  }

  // Sign out from Google
  async signOut() {
    try {
      // Clear local storage
      localStorage.removeItem('session_token');
      localStorage.removeItem('user_data');
      
      // If using Google Sign-In library, you would call:
      // if (window.google) {
      //   window.google.accounts.id.disableAutoSelect();
      // }
      
      return true;
    } catch (error) {
      console.error('Error signing out from Google:', error);
      return false;
    }
  }
}

// Export singleton instance
const googleAuthService = new GoogleAuthService();
export default googleAuthService;
