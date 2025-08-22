// Service for fetching opportunities data from backend API

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

export const opportunitiesService = {
  // Fetch all opportunities with optional filters
  async fetchOpportunities(filters = {}) {
    try {
      const queryParams = new URLSearchParams();

      if (filters.category && filters.category !== 'all') {
        queryParams.append('category', filters.category);
      }
      if (filters.search) queryParams.append('search', filters.search);
      if (filters.limit) queryParams.append('limit', filters.limit);
      if (filters.offset) queryParams.append('offset', filters.offset);

      const url = `${API_BASE_URL}/opportunities${queryParams.toString() ? '?' + queryParams.toString() : ''}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          // Add auth headers if needed
          ...(localStorage.getItem('token') && {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          })
        }
      });

      if (!response.ok) {
        return this.getMockOpportunities(filters);
      }

      const data = await response.json();

      // Handle different response formats
      if (Array.isArray(data)) {
        return {
          opportunities: data,
          total: data.length,
          hasMore: false
        };
      } else if (data.opportunities || data.data) {
        return {
          opportunities: data.opportunities || data.data,
          total: data.total || (data.opportunities || data.data).length,
          hasMore: data.hasMore || false
        };
      } else {
        return {
          opportunities: [data],
          total: 1,
          hasMore: false
        };
      }
    } catch (error) {
      // Return mock data for development/fallback
      return this.getMockOpportunities(filters);
    }
  },

  // Mock data for development and fallback
  getMockOpportunities(filters = {}) {
    const mockData = [
      {
        id: 1,
        title: "Google Summer of Code 2024",
        category: "hackathon",
        eligibility: "University students worldwide",
        deadline: "2024-04-02",
        apply_link: "https://summerofcode.withgoogle.com/",
        description: "Work on open source projects with Google mentorship",
        amount: "$6,000",
        isNew: true
      },
      {
        id: 2,
        title: "Merit-Based Academic Scholarship",
        category: "scholarship",
        eligibility: "GPA 3.5+ undergraduate students",
        deadline: "2024-03-15",
        apply_link: "https://example.com/scholarship",
        description: "Full tuition coverage for academic excellence",
        amount: "$25,000",
        isNew: false
      },
      {
        id: 3,
        title: "React Developer - Remote",
        category: "freelance",
        eligibility: "2+ years React experience",
        deadline: "2024-02-28",
        apply_link: "https://example.com/freelance",
        description: "Build modern web applications for startup",
        amount: "$50/hour",
        isNew: true
      },
      {
        id: 4,
        title: "Tech Career Fair 2024",
        category: "event",
        eligibility: "All students and graduates",
        deadline: "2024-03-10",
        apply_link: "https://example.com/career-fair",
        description: "Network with top tech companies",
        amount: "Free",
        isNew: false
      },
      {
        id: 5,
        title: "NASA Space Apps Challenge",
        category: "hackathon",
        eligibility: "Teams of 2-6 members",
        deadline: "2024-04-15",
        apply_link: "https://spaceappschallenge.org/",
        description: "48-hour global hackathon solving space challenges",
        amount: "$10,000 prize",
        isNew: true
      },
      {
        id: 6,
        title: "Women in Tech Scholarship",
        category: "scholarship",
        eligibility: "Female students in STEM",
        deadline: "2024-05-01",
        apply_link: "https://example.com/women-tech",
        description: "Supporting women pursuing technology careers",
        amount: "$15,000",
        isNew: false
      },
      {
        id: 7,
        title: "UI/UX Design Project",
        category: "freelance",
        eligibility: "Portfolio required",
        deadline: "2024-03-20",
        apply_link: "https://example.com/design",
        description: "Design mobile app interface for fintech startup",
        amount: "$2,500",
        isNew: true
      },
      {
        id: 8,
        title: "Startup Pitch Competition",
        category: "event",
        eligibility: "Student entrepreneurs",
        deadline: "2024-04-05",
        apply_link: "https://example.com/pitch",
        description: "Present your startup idea to investors",
        amount: "$50,000 funding",
        isNew: false
      },
      {
        id: 9,
        title: "Microsoft Imagine Cup",
        category: "hackathon",
        eligibility: "Students aged 16+",
        deadline: "2024-03-25",
        apply_link: "https://imaginecup.microsoft.com/",
        description: "Global student technology competition",
        amount: "$100,000 prize",
        isNew: true
      },
      {
        id: 10,
        title: "STEM Excellence Grant",
        category: "scholarship",
        eligibility: "STEM majors with financial need",
        deadline: "2024-06-01",
        apply_link: "https://example.com/stem-grant",
        description: "Need-based support for STEM education",
        amount: "$8,000",
        isNew: false
      }
    ];

    // Apply filters to mock data
    let filteredData = mockData;
    
    if (filters.category && filters.category !== 'all') {
      filteredData = filteredData.filter(item => item.category === filters.category);
    }
    
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filteredData = filteredData.filter(item => 
        item.title.toLowerCase().includes(searchLower) ||
        item.description.toLowerCase().includes(searchLower) ||
        item.eligibility.toLowerCase().includes(searchLower)
      );
    }

    // Simulate pagination
    const limit = filters.limit || 20;
    const offset = filters.offset || 0;
    const paginatedData = filteredData.slice(offset, offset + limit);

    return {
      opportunities: paginatedData,
      total: filteredData.length,
      hasMore: offset + limit < filteredData.length
    };
  },

  // Get opportunities by category
  async getOpportunitiesByCategory(category) {
    return this.fetchOpportunities({ category });
  },

  // Search opportunities
  async searchOpportunities(query) {
    return this.fetchOpportunities({ search: query });
  }
};

export default opportunitiesService;
