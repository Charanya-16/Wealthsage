// Notification Service for user notifications
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

class NotificationService {
  constructor() {
    this.notifications = [];
    this.listeners = [];
  }

  // Get auth headers
  getAuthHeaders() {
    const sessionToken = localStorage.getItem('session_token');
    return {
      'Content-Type': 'application/json',
      ...(sessionToken && { 'Authorization': `Bearer ${sessionToken}` })
    };
  }

  // Get all notifications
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
      this.notifications = data.notifications || [];
      this.notifyListeners();
      return this.notifications;
    } catch (error) {
      console.error('Error fetching notifications:', error);
      // Return mock notifications for development
      return this.getMockNotifications();
    }
  }

  // Mark notification as read
  async markAsRead(notificationId) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/notifications/${notificationId}/read`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Update local state
      this.notifications = this.notifications.map(notification =>
        notification.id === notificationId
          ? { ...notification, is_read: true, read_at: new Date().toISOString() }
          : notification
      );

      this.notifyListeners();
      return { success: true };
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw new Error('Failed to mark notification as read');
    }
  }

  // Mark all notifications as read
  async markAllAsRead() {
    try {
      const unreadNotifications = this.notifications.filter(n => !n.is_read);
      
      await Promise.all(
        unreadNotifications.map(notification => this.markAsRead(notification.id))
      );

      return { success: true };
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw new Error('Failed to mark all notifications as read');
    }
  }

  // Delete notification
  async deleteNotification(notificationId) {
    try {
      // Update local state
      this.notifications = this.notifications.filter(n => n.id !== notificationId);
      this.notifyListeners();
      return { success: true };
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw new Error('Failed to delete notification');
    }
  }

  // Get unread count
  getUnreadCount() {
    return this.notifications.filter(n => !n.is_read).length;
  }

  // Get notifications by type
  getNotificationsByType(type) {
    return this.notifications.filter(n => n.type === type);
  }

  // Get recent notifications
  getRecentNotifications(limit = 5) {
    return this.notifications
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, limit);
  }

  // Create local notification
  createLocalNotification(notification) {
    const newNotification = {
      id: Date.now().toString(),
      type: notification.type || 'info',
      title: notification.title,
      message: notification.message,
      is_read: false,
      created_at: new Date().toISOString(),
      read_at: null,
      action_url: notification.action_url,
      priority: notification.priority || 'normal'
    };

    this.notifications.unshift(newNotification);
    this.notifyListeners();
    return newNotification;
  }

  // Create notification types
  createGoalAchievementNotification(goalTitle, goalAmount) {
    return this.createLocalNotification({
      type: 'success',
      title: '🎉 Goal Achieved!',
      message: `Congratulations! You've achieved your goal: ${goalTitle} (₹${goalAmount.toLocaleString()})`,
      priority: 'high',
      action_url: '/savings'
    });
  }

  createBudgetAlertNotification(category, spent, budget) {
    const percentage = (spent / budget) * 100;
    const isExceeded = percentage >= 100;
    
    return this.createLocalNotification({
      type: isExceeded ? 'error' : 'warning',
      title: isExceeded ? '⚠️ Budget Exceeded!' : '⚠️ Budget Alert',
      message: `You've ${isExceeded ? 'exceeded' : 'used'} ${percentage.toFixed(1)}% of your ${category} budget (₹${spent.toLocaleString()} / ₹${budget.toLocaleString()})`,
      priority: isExceeded ? 'high' : 'medium',
      action_url: '/budget'
    });
  }

  createIncomeNotification(amount, source) {
    return this.createLocalNotification({
      type: 'success',
      title: '💰 Income Added',
      message: `Added ₹${amount.toLocaleString()} from ${source}`,
      priority: 'normal',
      action_url: '/income'
    });
  }

  createExpenseNotification(amount, category) {
    return this.createLocalNotification({
      type: 'info',
      title: '💸 Expense Recorded',
      message: `Recorded ₹${amount.toLocaleString()} expense in ${category}`,
      priority: 'normal',
      action_url: '/expenses'
    });
  }

  createInvestmentNotification(symbol, gainLoss, percentage) {
    const isPositive = gainLoss >= 0;
    return this.createLocalNotification({
      type: isPositive ? 'success' : 'warning',
      title: `📈 ${symbol} ${isPositive ? 'Gained' : 'Lost'}`,
      message: `${symbol} ${isPositive ? '+' : ''}${gainLoss.toFixed(2)} (${isPositive ? '+' : ''}${percentage.toFixed(2)}%)`,
      priority: 'normal',
      action_url: '/investments'
    });
  }

  createSystemNotification(title, message, type = 'info') {
    return this.createLocalNotification({
      type,
      title,
      message,
      priority: 'normal',
      action_url: null
    });
  }

  // Get mock notifications for development
  getMockNotifications() {
    return [
      {
        id: '1',
        type: 'success',
        title: '🎉 Goal Achieved!',
        message: 'Congratulations! You\'ve achieved your emergency fund goal of $5,000',
        is_read: false,
        created_at: new Date(Date.now() - 3600000).toISOString(),
        read_at: null,
        action_url: '/savings',
        priority: 'high'
      },
      {
        id: '2',
        type: 'warning',
        title: '⚠️ Budget Alert',
        message: 'You\'ve used 85% of your food budget for this month',
        is_read: false,
        created_at: new Date(Date.now() - 7200000).toISOString(),
        read_at: null,
        action_url: '/budget',
        priority: 'medium'
      },
      {
        id: '3',
        type: 'info',
        title: '💰 Income Added',
        message: 'Added $1,200 from freelance work',
        is_read: true,
        created_at: new Date(Date.now() - 86400000).toISOString(),
        read_at: new Date(Date.now() - 43200000).toISOString(),
        action_url: '/income',
        priority: 'normal'
      },
      {
        id: '4',
        type: 'success',
        title: '📈 Investment Update',
        message: 'AAPL gained $45.20 (+2.3%) today',
        is_read: true,
        created_at: new Date(Date.now() - 172800000).toISOString(),
        read_at: new Date(Date.now() - 86400000).toISOString(),
        action_url: '/investments',
        priority: 'normal'
      },
      {
        id: '5',
        type: 'info',
        title: '📊 Weekly Summary',
        message: 'Your weekly financial summary is ready',
        is_read: false,
        created_at: new Date(Date.now() - 259200000).toISOString(),
        read_at: null,
        action_url: '/dashboard',
        priority: 'normal'
      }
    ];
  }

  // Subscribe to notification updates
  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  // Notify all listeners
  notifyListeners() {
    this.listeners.forEach(listener => {
      try {
        listener(this.notifications);
      } catch (error) {
        console.error('Error in notification listener:', error);
      }
    });
  }

  // Get notification statistics
  getNotificationStats() {
    const total = this.notifications.length;
    const unread = this.notifications.filter(n => !n.is_read).length;
    const read = total - unread;
    
    const byType = this.notifications.reduce((acc, n) => {
      acc[n.type] = (acc[n.type] || 0) + 1;
      return acc;
    }, {});

    const byPriority = this.notifications.reduce((acc, n) => {
      acc[n.priority] = (acc[n.priority] || 0) + 1;
      return acc;
    }, {});

    return {
      total,
      unread,
      read,
      byType,
      byPriority
    };
  }

  // Clear all notifications
  clearAll() {
    this.notifications = [];
    this.notifyListeners();
  }

  // Get notification preferences
  getNotificationPreferences() {
    const preferences = localStorage.getItem('notification_preferences');
    if (preferences) {
      try {
        return JSON.parse(preferences);
      } catch (error) {
        console.error('Error parsing notification preferences:', error);
      }
    }
    
    // Default preferences
    return {
      goal_achievements: true,
      budget_alerts: true,
      income_notifications: true,
      expense_notifications: false,
      investment_updates: true,
      system_notifications: true,
      email_notifications: true,
      push_notifications: false,
      frequency: 'immediate' // immediate, daily, weekly
    };
  }

  // Update notification preferences
  updateNotificationPreferences(preferences) {
    try {
      localStorage.setItem('notification_preferences', JSON.stringify(preferences));
      return true;
    } catch (error) {
      console.error('Error updating notification preferences:', error);
      return false;
    }
  }

  // Mark notification as read
  async markAsRead(notificationId) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/notifications/${notificationId}/read`, {
        method: 'PUT',
        headers: this.getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }

  // Mark notification as unread
  async markAsUnread(notificationId) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/notifications/${notificationId}/unread`, {
        method: 'PUT',
        headers: this.getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error marking notification as unread:', error);
      throw error;
    }
  }

  // Delete notification
  async deleteNotification(notificationId) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/notifications/${notificationId}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return true;
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  }

  // Delete multiple notifications
  async deleteNotifications(notificationIds) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/notifications/bulk-delete`, {
        method: 'DELETE',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ notificationIds })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return true;
    } catch (error) {
      console.error('Error deleting notifications:', error);
      throw error;
    }
  }

  // Mark all notifications as read
  async markAllAsRead() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/notifications/mark-all-read`, {
        method: 'PUT',
        headers: this.getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  }

  // Mark all notifications as unread
  async markAllAsUnread() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/notifications/mark-all-unread`, {
        method: 'PUT',
        headers: this.getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error marking all notifications as unread:', error);
      throw error;
    }
  }

  // Get notification statistics
  async getNotificationStats() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/notifications/stats`, {
        method: 'GET',
        headers: this.getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting notification stats:', error);
      throw error;
    }
  }
}

// Export singleton instance
const notificationService = new NotificationService();
export default notificationService;
