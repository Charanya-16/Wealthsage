import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for logging
api.interceptors.request.use(
  (config) => {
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
    try {
      if (category) {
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
      } else {
        // For "all" category, return mock data with progressive loading
        const allMockData = getMockOpportunities();
        const startIndex = offset;
        const endIndex = offset + batchSize;
        const batch = allMockData.slice(startIndex, endIndex);

        return {
          opportunities: batch,
          hasMore: endIndex < allMockData.length,
          total: allMockData.length,
          nextOffset: endIndex
        };
      }
    } catch (error) {
      // Return mock data as fallback with progressive loading
      const allMockData = getMockOpportunities(category);
      const startIndex = offset;
      const endIndex = offset + batchSize;
      const batch = allMockData.slice(startIndex, endIndex);

      return {
        opportunities: batch,
        hasMore: endIndex < allMockData.length,
        total: allMockData.length,
        nextOffset: endIndex
      };
    }
  },

  // Search opportunities (if backend supports it)
  searchOpportunities: async (category, query) => {
    try {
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
    } catch (error) {
      // Return filtered mock data as fallback
      const mockData = getMockOpportunities(category);
      if (!query) return { opportunities: mockData };

      const searchLower = query.toLowerCase();
      const filtered = mockData.filter(opp =>
        opp.title?.toLowerCase().includes(searchLower) ||
        opp.description?.toLowerCase().includes(searchLower) ||
        opp.source?.toLowerCase().includes(searchLower)
      );

      return { opportunities: filtered };
    }
  }
};

// Mock data fallback function
function getMockOpportunities(category, searchQuery) {
  const mockData = [
    {
      id: 1,
      title: "Google Summer of Code 2024",
      description: "Work on open source projects with Google mentorship",
      link: "https://summerofcode.withgoogle.com/",
      source: "Google",
      deadline: "2024-04-02",
      type: "hackathon",
      relevance_score: 0.95
    },
    {
      id: 2,
      title: "Merit-Based Academic Scholarship",
      description: "Full tuition coverage for academic excellence",
      link: "https://example.com/scholarship",
      source: "University",
      deadline: "2024-03-15",
      type: "scholarship",
      relevance_score: 0.90
    },
    {
      id: 3,
      title: "React Developer - Remote",
      description: "Build modern web applications for startup",
      link: "https://example.com/freelance",
      source: "Freelance Platform",
      deadline: "2024-02-28",
      type: "freelance",
      relevance_score: 0.85
    },
    {
      id: 4,
      title: "Tech Career Fair 2024",
      description: "Network with top tech companies",
      link: "https://example.com/career-fair",
      source: "Career Center",
      deadline: "2024-03-10",
      type: "event",
      relevance_score: 0.80
    },
    {
      id: 5,
      title: "NASA Space Apps Challenge",
      description: "48-hour global hackathon solving space challenges",
      link: "https://spaceappschallenge.org/",
      source: "NASA",
      deadline: "2024-04-15",
      type: "hackathon",
      relevance_score: 0.92
    },
    {
      id: 6,
      title: "Women in Tech Scholarship",
      description: "Supporting women pursuing technology careers",
      link: "https://example.com/women-tech",
      source: "Tech Foundation",
      deadline: "2024-05-01",
      type: "scholarship",
      relevance_score: 0.88
    }
  ];

  // Filter by category if specified
  let filtered = mockData;
  if (category) {
    filtered = filtered.filter(item => item.type === category);
  }

  // Filter by search query if specified
  if (searchQuery) {
    const query = searchQuery.toLowerCase();
    filtered = filtered.filter(item =>
      item.title.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query)
    );
  }

  return filtered;
}

export default api;
