// Dashboard Service for comprehensive financial data
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

class DashboardService {
  // Get auth headers
  getAuthHeaders() {
    const sessionToken = localStorage.getItem('session_token');
    return {
      'Content-Type': 'application/json',
      ...(sessionToken && { 'Authorization': `Bearer ${sessionToken}` })
    };
  }

  // Get comprehensive dashboard summary
  async getDashboardSummary() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/dashboard/summary`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.summary;
    } catch (error) {
      console.error('Error fetching dashboard summary:', error);
      throw new Error('Failed to fetch dashboard data');
    }
  }

  // Get user profile
  async getUserProfile() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/profile`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.user;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw new Error('Failed to fetch user profile');
    }
  }

  // Update user profile
  async updateUserProfile(profileData) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/profile`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(profileData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return data.user;
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw new Error('Failed to update user profile');
    }
  }

  // Get notifications
  async getNotifications() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/notifications`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.notifications;
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw new Error('Failed to fetch notifications');
    }
  }

  // Mark notification as read
  async markNotificationAsRead(notificationId) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/notifications/${notificationId}/read`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw new Error('Failed to mark notification as read');
    }
  }

  // Get income statistics
  async getIncomeStats(userId) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/income/stats/${userId}`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching income stats:', error);
      throw new Error('Failed to fetch income statistics');
    }
  }

  // Get expense statistics
  async getExpenseStats(userId, period = 'month') {
    try {
      const response = await fetch(`${API_BASE_URL}/api/expenses/stats/${userId}?period=${period}`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching expense stats:', error);
      throw new Error('Failed to fetch expense statistics');
    }
  }

  // Get goals statistics
  async getGoalsStats(userId) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/goals/stats/${userId}`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching goals stats:', error);
      throw new Error('Failed to fetch goals statistics');
    }
  }

  // Get portfolio statistics
  async getPortfolioStats(userId) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/stocks/portfolio/stats/${userId}`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching portfolio stats:', error);
      throw new Error('Failed to fetch portfolio statistics');
    }
  }

  // Get comprehensive financial overview
  async getFinancialOverview(userId) {
    try {
      const [dashboardSummary, incomeStats, expenseStats, goalsStats, portfolioStats] = await Promise.all([
        this.getDashboardSummary(),
        this.getIncomeStats(userId),
        this.getExpenseStats(userId),
        this.getGoalsStats(userId),
        this.getPortfolioStats(userId)
      ]);

      return {
        dashboard: dashboardSummary,
        income: incomeStats,
        expenses: expenseStats,
        goals: goalsStats,
        portfolio: portfolioStats
      };
    } catch (error) {
      console.error('Error fetching financial overview:', error);
      throw new Error('Failed to fetch financial overview');
    }
  }

  // Calculate financial health score
  calculateFinancialHealthScore(data) {
    let score = 0;
    const maxScore = 100;

    // Income vs Expenses ratio (30 points)
    if (data.dashboard.total_income > 0) {
      const expenseRatio = data.dashboard.total_expenses / data.dashboard.total_income;
      if (expenseRatio <= 0.5) score += 30;
      else if (expenseRatio <= 0.7) score += 20;
      else if (expenseRatio <= 0.9) score += 10;
    }

    // Budget utilization (20 points)
    if (data.dashboard.budget_utilization <= 50) score += 20;
    else if (data.dashboard.budget_utilization <= 80) score += 15;
    else if (data.dashboard.budget_utilization <= 100) score += 10;

    // Goals progress (25 points)
    if (data.goals.totalGoals > 0) {
      const avgProgress = data.goals.averageProgress;
      score += Math.min(25, (avgProgress / 100) * 25);
    }

    // Investment diversification (15 points)
    if (data.portfolio.holdingsCount > 0) {
      if (data.portfolio.holdingsCount >= 5) score += 15;
      else if (data.portfolio.holdingsCount >= 3) score += 10;
      else if (data.portfolio.holdingsCount >= 1) score += 5;
    }

    // Emergency fund (10 points)
    const emergencyFund = data.dashboard.total_income * 3; // 3 months of income
    if (data.dashboard.total_investments >= emergencyFund) score += 10;
    else if (data.dashboard.total_investments >= emergencyFund * 0.5) score += 5;

    return Math.min(score, maxScore);
  }

  // Get financial health level
  getFinancialHealthLevel(score) {
    if (score >= 80) return 'excellent';
    if (score >= 60) return 'good';
    if (score >= 40) return 'fair';
    if (score >= 20) return 'poor';
    return 'critical';
  }
}

// Export singleton instance
const dashboardService = new DashboardService();
export default dashboardService;
