// Email Service for notifications and communications
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

class EmailService {
  // Get auth headers
  getAuthHeaders() {
    const sessionToken = localStorage.getItem('session_token');
    return {
      'Content-Type': 'application/json',
      ...(sessionToken && { 'Authorization': `Bearer ${sessionToken}` })
    };
  }

  // Get current user data
  getCurrentUser() {
    const userData = localStorage.getItem('user_data');
    if (userData) {
      try {
        return JSON.parse(userData);
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
    return null;
  }

  // Send welcome email
  async sendWelcomeEmail(userEmail, userName) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/email/send-welcome`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({
          user_email: userEmail,
          user_name: userName
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error sending welcome email:', error);
      throw new Error('Failed to send welcome email');
    }
  }

  // Send password reset email
  async sendPasswordResetEmail(userEmail, resetToken, userName) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/email/send-password-reset`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({
          user_email: userEmail,
          reset_token: resetToken,
          user_name: userName
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error sending password reset email:', error);
      throw new Error('Failed to send password reset email');
    }
  }

  // Send goal achievement email
  async sendGoalAchievementEmail(userEmail, userName, goalTitle, goalAmount) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/email/send-goal-achievement`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({
          user_email: userEmail,
          user_name: userName,
          goal_title: goalTitle,
          goal_amount: goalAmount
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error sending goal achievement email:', error);
      throw new Error('Failed to send goal achievement email');
    }
  }

  // Send budget alert email
  async sendBudgetAlertEmail(userEmail, userName, category, spent, budget) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/email/send-budget-alert`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({
          user_email: userEmail,
          user_name: userName,
          category: category,
          spent: spent,
          budget: budget
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error sending budget alert email:', error);
      throw new Error('Failed to send budget alert email');
    }
  }

  // Send weekly summary email
  async sendWeeklySummaryEmail(userEmail, userName, summaryData) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/email/send-weekly-summary`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({
          user_email: userEmail,
          user_name: userName,
          summary_data: summaryData
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error sending weekly summary email:', error);
      throw new Error('Failed to send weekly summary email');
    }
  }

  // Check if user should receive budget alerts
  shouldSendBudgetAlert(spent, budget, threshold = 0.8) {
    const percentage = spent / budget;
    return percentage >= threshold;
  }

  // Get budget alert level
  getBudgetAlertLevel(spent, budget) {
    const percentage = (spent / budget) * 100;
    
    if (percentage >= 100) return 'exceeded';
    if (percentage >= 90) return 'critical';
    if (percentage >= 80) return 'warning';
    if (percentage >= 70) return 'caution';
    return 'normal';
  }

  // Format email data for display
  formatEmailData(type, data) {
    const user = this.getCurrentUser();
    const baseData = {
      user_email: user?.email || '',
      user_name: user?.display_name || user?.first_name || 'User'
    };

    switch (type) {
      case 'welcome':
        return { ...baseData };
      
      case 'password_reset':
        return {
          ...baseData,
          reset_token: data.resetToken
        };
      
      case 'goal_achievement':
        return {
          ...baseData,
          goal_title: data.goalTitle,
          goal_amount: data.goalAmount
        };
      
      case 'budget_alert':
        return {
          ...baseData,
          category: data.category,
          spent: data.spent,
          budget: data.budget
        };
      
      case 'weekly_summary':
        return {
          ...baseData,
          summary_data: data
        };
      
      default:
        return baseData;
    }
  }

  // Get email preferences (placeholder - would be implemented with user settings)
  getEmailPreferences() {
    const preferences = localStorage.getItem('email_preferences');
    if (preferences) {
      try {
        return JSON.parse(preferences);
      } catch (error) {
        console.error('Error parsing email preferences:', error);
      }
    }
    
    // Default preferences
    return {
      welcome_emails: true,
      goal_achievements: true,
      budget_alerts: true,
      weekly_summaries: true,
      marketing_emails: false,
      frequency: 'weekly' // daily, weekly, monthly
    };
  }

  // Update email preferences
  updateEmailPreferences(preferences) {
    try {
      localStorage.setItem('email_preferences', JSON.stringify(preferences));
      return true;
    } catch (error) {
      console.error('Error updating email preferences:', error);
      return false;
    }
  }

  // Check if email type is enabled
  isEmailTypeEnabled(type) {
    const preferences = this.getEmailPreferences();
    return preferences[type] !== false;
  }

  // Send email with preferences check
  async sendEmailWithPreferences(type, data) {
    if (!this.isEmailTypeEnabled(type)) {
      console.log(`Email type ${type} is disabled by user preferences`);
      return { success: false, message: 'Email type disabled' };
    }

    try {
      const formattedData = this.formatEmailData(type, data);
      
      switch (type) {
        case 'welcome':
          return await this.sendWelcomeEmail(formattedData.user_email, formattedData.user_name);
        
        case 'password_reset':
          return await this.sendPasswordResetEmail(
            formattedData.user_email, 
            formattedData.reset_token, 
            formattedData.user_name
          );
        
        case 'goal_achievement':
          return await this.sendGoalAchievementEmail(
            formattedData.user_email,
            formattedData.user_name,
            formattedData.goal_title,
            formattedData.goal_amount
          );
        
        case 'budget_alert':
          return await this.sendBudgetAlertEmail(
            formattedData.user_email,
            formattedData.user_name,
            formattedData.category,
            formattedData.spent,
            formattedData.budget
          );
        
        case 'weekly_summary':
          return await this.sendWeeklySummaryEmail(
            formattedData.user_email,
            formattedData.user_name,
            formattedData.summary_data
          );
        
        default:
          throw new Error(`Unknown email type: ${type}`);
      }
    } catch (error) {
      console.error(`Error sending ${type} email:`, error);
      throw error;
    }
  }

  // Get email templates (for preview)
  getEmailTemplates() {
    return {
      welcome: {
        subject: "Welcome to WealthSage! 🎉",
        preview: "Welcome to WealthSage, your comprehensive personal finance management platform..."
      },
      password_reset: {
        subject: "Reset Your WealthSage Password",
        preview: "We received a request to reset your WealthSage account password..."
      },
      goal_achievement: {
        subject: "🎉 Goal Achieved! Congratulations!",
        preview: "You've successfully achieved one of your financial goals!"
      },
      budget_alert: {
        subject: "⚠️ Budget Alert",
        preview: "You've reached 80% of your budget for a category..."
      },
      weekly_summary: {
        subject: "📊 Your Weekly Financial Summary",
        preview: "Here's your financial summary for the week..."
      }
    };
  }
}

// Export singleton instance
const emailService = new EmailService();
export default emailService;
