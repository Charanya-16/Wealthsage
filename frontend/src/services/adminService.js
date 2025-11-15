// Admin Service for administrative functions
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

class AdminService {
  // Get auth headers
  getAuthHeaders() {
    const sessionToken = localStorage.getItem('session_token');
    return {
      'Content-Type': 'application/json',
      ...(sessionToken && { 'Authorization': `Bearer ${sessionToken}` })
    };
  }

  // Check if user is admin
  isAdmin() {
    const userData = localStorage.getItem('user_data');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        return user.role === 'admin' || user.role === 'Admin';
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
    return false;
  }

  // Export all users to Excel
  async exportUsers() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/export-users`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error exporting users:', error);
      throw new Error('Failed to export users');
    }
  }

  // Download exported file
  async downloadFile(filename) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/download/${filename}`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Create blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      return { success: true };
    } catch (error) {
      console.error('Error downloading file:', error);
      throw new Error('Failed to download file');
    }
  }

  // Get system statistics
  async getSystemStats() {
    try {
      // This would typically come from a dedicated admin endpoint
      // For now, we'll aggregate data from existing endpoints
      const [healthResponse, dashboardResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/health`, {
          method: 'GET',
          headers: this.getAuthHeaders(),
        }),
        fetch(`${API_BASE_URL}/api/dashboard/summary`, {
          method: 'GET',
          headers: this.getAuthHeaders(),
        })
      ]);

      const healthData = await healthResponse.json();
      const dashboardData = await dashboardResponse.json();

      return {
        system_health: healthData,
        total_users: 0, // Would need dedicated endpoint
        active_users: 0, // Would need dedicated endpoint
        total_income: dashboardData.summary?.total_income || 0,
        total_expenses: dashboardData.summary?.total_expenses || 0,
        system_uptime: '99.9%', // Would need dedicated endpoint
        last_backup: new Date().toISOString(), // Would need dedicated endpoint
        database_size: '2.5 MB', // Would need dedicated endpoint
        api_version: '1.0.0'
      };
    } catch (error) {
      console.error('Error fetching system stats:', error);
      throw new Error('Failed to fetch system statistics');
    }
  }

  // Get user management data
  async getUserManagementData() {
    try {
      // This would typically come from a dedicated admin endpoint
      // For now, return mock data structure
      return {
        users: [],
        total_users: 0,
        active_users: 0,
        new_users_today: 0,
        new_users_this_week: 0,
        new_users_this_month: 0,
        user_roles: {
          student: 0,
          professional: 0,
          homemaker: 0,
          elderly: 0,
          other: 0
        },
        user_activity: {
          daily_logins: 0,
          weekly_logins: 0,
          monthly_logins: 0
        }
      };
    } catch (error) {
      console.error('Error fetching user management data:', error);
      throw new Error('Failed to fetch user management data');
    }
  }

  // Get financial overview
  async getFinancialOverview() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/dashboard/summary`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return {
        total_income: data.summary?.total_income || 0,
        total_expenses: data.summary?.total_expenses || 0,
        net_worth: data.summary?.net_worth || 0,
        total_investments: data.summary?.total_investments || 0,
        active_goals: data.summary?.active_goals || 0,
        completed_goals: data.summary?.completed_goals || 0,
        budget_utilization: data.summary?.budget_utilization || 0
      };
    } catch (error) {
      console.error('Error fetching financial overview:', error);
      throw new Error('Failed to fetch financial overview');
    }
  }

  // Get system logs
  async getSystemLogs() {
    try {
      // This would typically come from a dedicated admin endpoint
      return {
        logs: [
          {
            id: 1,
            timestamp: new Date().toISOString(),
            level: 'INFO',
            message: 'User login successful',
            user_id: '1',
            ip_address: '192.168.1.1'
          },
          {
            id: 2,
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            level: 'WARNING',
            message: 'High memory usage detected',
            user_id: null,
            ip_address: null
          },
          {
            id: 3,
            timestamp: new Date(Date.now() - 7200000).toISOString(),
            level: 'ERROR',
            message: 'Database connection timeout',
            user_id: null,
            ip_address: null
          }
        ],
        total_logs: 3,
        error_count: 1,
        warning_count: 1,
        info_count: 1
      };
    } catch (error) {
      console.error('Error fetching system logs:', error);
      throw new Error('Failed to fetch system logs');
    }
  }

  // Get API usage statistics
  async getAPIUsageStats() {
    try {
      // This would typically come from a dedicated admin endpoint
      return {
        total_requests: 1250,
        requests_today: 45,
        requests_this_week: 320,
        requests_this_month: 1250,
        average_response_time: '150ms',
        error_rate: '2.5%',
        most_used_endpoints: [
          { endpoint: '/api/dashboard/summary', count: 150 },
          { endpoint: '/api/income', count: 120 },
          { endpoint: '/api/expenses', count: 110 },
          { endpoint: '/api/goals', count: 95 },
          { endpoint: '/api/stocks', count: 80 }
        ],
        hourly_usage: Array.from({ length: 24 }, (_, i) => ({
          hour: i,
          requests: Math.floor(Math.random() * 50) + 10
        }))
      };
    } catch (error) {
      console.error('Error fetching API usage stats:', error);
      throw new Error('Failed to fetch API usage statistics');
    }
  }

  // Get database statistics
  async getDatabaseStats() {
    try {
      // This would typically come from a dedicated admin endpoint
      return {
        total_records: 15420,
        users: 1250,
        income_entries: 5420,
        expense_entries: 6800,
        goals: 1200,
        stock_holdings: 800,
        database_size: '2.5 MB',
        last_backup: new Date().toISOString(),
        backup_frequency: 'Daily',
        tables: [
          { name: 'users', records: 1250, size: '0.8 MB' },
          { name: 'income_sources', records: 5420, size: '1.2 MB' },
          { name: 'expenses', records: 6800, size: '0.3 MB' },
          { name: 'financial_goals', records: 1200, size: '0.1 MB' },
          { name: 'stock_holdings', records: 800, size: '0.1 MB' }
        ]
      };
    } catch (error) {
      console.error('Error fetching database stats:', error);
      throw new Error('Failed to fetch database statistics');
    }
  }

  // Get security statistics
  async getSecurityStats() {
    try {
      // This would typically come from a dedicated admin endpoint
      return {
        failed_logins: 15,
        blocked_ips: 3,
        suspicious_activities: 2,
        password_resets: 8,
        two_factor_enabled: 45,
        last_security_scan: new Date().toISOString(),
        security_score: 85,
        vulnerabilities: [
          {
            id: 1,
            severity: 'Medium',
            description: 'Weak password policy',
            status: 'Open',
            created_at: new Date().toISOString()
          }
        ]
      };
    } catch (error) {
      console.error('Error fetching security stats:', error);
      throw new Error('Failed to fetch security statistics');
    }
  }

  // Get comprehensive admin dashboard data
  async getAdminDashboard() {
    try {
      const [
        systemStats,
        userData,
        financialOverview,
        systemLogs,
        apiUsage,
        databaseStats,
        securityStats
      ] = await Promise.all([
        this.getSystemStats(),
        this.getUserManagementData(),
        this.getFinancialOverview(),
        this.getSystemLogs(),
        this.getAPIUsageStats(),
        this.getDatabaseStats(),
        this.getSecurityStats()
      ]);

      return {
        system: systemStats,
        users: userData,
        financial: financialOverview,
        logs: systemLogs,
        api: apiUsage,
        database: databaseStats,
        security: securityStats
      };
    } catch (error) {
      console.error('Error fetching admin dashboard:', error);
      throw new Error('Failed to fetch admin dashboard data');
    }
  }
}

// Export singleton instance
const adminService = new AdminService();
export default adminService;
