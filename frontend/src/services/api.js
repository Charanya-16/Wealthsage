import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for authentication and logging
api.interceptors.request.use(
  (config) => {
    // Add authentication headers if session token exists
    const sessionToken = localStorage.getItem('session_token');
    if (sessionToken) {
      config.headers['Authorization'] = `Bearer ${sessionToken}`;
      config.headers['X-Session-Token'] = sessionToken;
    }
    console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('Response error:', error);
    
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      console.error(`HTTP ${status}:`, data);
    } else if (error.request) {
      // Request was made but no response received
      console.error('No response received:', error.request);
    } else {
      // Something else happened
      console.error('Error:', error.message);
    }
    
    return Promise.reject(error);
  }
);

// Helper function to convert frontend categories to backend format
function mapCategoryToBackend(category) {
  const categoryMap = {
    'scholarship': 'Scholarships',
    'hackathon': 'Hackathons',
    'freelance': 'Freelancing',
    'event': 'Events'
  };
  return categoryMap[category] || category;
}

// API endpoints
export const opportunitiesAPI = {
  // Fetch opportunities by category with progressive loading
  getOpportunities: async (category, batchSize = 5, offset = 0) => {
    // Handle "all" category by using 'auto' to get role-based opportunities
    // Backend will automatically determine the appropriate category based on user role
    if (!category || category === 'all') {
      try {
        // Use 'auto' to get role-appropriate opportunities
        const response = await api.get('/opportunities/auto');
        let allOpportunities = [];
        
        if (response.data && response.data.opportunities) {
          allOpportunities = response.data.opportunities;
        } else if (Array.isArray(response.data)) {
          allOpportunities = response.data;
        }

        // Implement progressive loading - return batch
        const startIndex = offset;
        const endIndex = offset + batchSize;
        const batch = allOpportunities.slice(startIndex, endIndex);

        return {
          opportunities: batch,
          hasMore: endIndex < allOpportunities.length,
          total: allOpportunities.length,
          nextOffset: endIndex
        };
      } catch (error) {
        throw new Error('Failed to fetch all opportunities');
      }
    }

    // Convert frontend category format to backend format
    const backendCategory = mapCategoryToBackend(category);
    const response = await api.get(`/opportunities/${backendCategory}`);

    // Handle the backend response format: {category: "...", opportunities: [...]}
    let allOpportunities = [];
    if (response.data && response.data.opportunities) {
      allOpportunities = response.data.opportunities;
    } else if (Array.isArray(response.data)) {
      allOpportunities = response.data;
    }

    // Implement progressive loading - return batch
    const startIndex = offset;
    const endIndex = offset + batchSize;
    const batch = allOpportunities.slice(startIndex, endIndex);

    return {
      opportunities: batch,
      hasMore: endIndex < allOpportunities.length,
      total: allOpportunities.length,
      nextOffset: endIndex
    };
  },

  // Search opportunities (if backend supports it)
  searchOpportunities: async (category, query) => {
    // For search, get all opportunities first (without batching)
    const response = await api.get(`/opportunities/${mapCategoryToBackend(category)}`);

    let allOpportunities = [];
    if (response.data && response.data.opportunities) {
      allOpportunities = response.data.opportunities;
    } else if (Array.isArray(response.data)) {
      allOpportunities = response.data;
    }

    if (!query) return { opportunities: allOpportunities };

    // Filter opportunities by search query
    const searchLower = query.toLowerCase();
    const filtered = allOpportunities.filter(opp =>
      opp.title?.toLowerCase().includes(searchLower) ||
      opp.description?.toLowerCase().includes(searchLower) ||
      opp.source?.toLowerCase().includes(searchLower)
    );

    return { opportunities: filtered };
  }
};

export default api;
