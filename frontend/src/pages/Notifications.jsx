import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Check, 
  CheckCheck, 
  Trash2, 
  Filter, 
  Search,
  ArrowLeft,
  MoreVertical,
  Eye,
  EyeOff
} from 'lucide-react';
import { ThemedCard, ThemedButton, ThemedText } from '../components/ThemeProvider';
import notificationService from '../services/notificationService';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, unread, read
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedNotifications, setSelectedNotifications] = useState(new Set());
  const [showFilters, setShowFilters] = useState(false);

  // Load notifications
  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const fetchedNotifications = await notificationService.getNotifications();
      setNotifications(fetchedNotifications);
    } catch (error) {
      console.log('Could not load notifications, using mock data');
      // Use mock notifications if backend is not available
      setNotifications([
        {
          id: 1,
          title: 'Goal Achieved!',
          message: 'You\'ve reached your savings goal of ₹5,000',
          type: 'success',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
          read: false,
          priority: 'high'
        },
        {
          id: 2,
          title: 'New Opportunity',
          message: '3 new scholarships available',
          type: 'info',
          timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
          read: false,
          priority: 'medium'
        },
        {
          id: 3,
          title: 'Budget Alert',
          message: 'You\'ve used 80% of your monthly budget',
          type: 'warning',
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
          read: true,
          priority: 'high'
        },
        {
          id: 4,
          title: 'Income Added',
          message: 'Added ₹2,500 from freelance project',
          type: 'success',
          timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          read: true,
          priority: 'low'
        },
        {
          id: 5,
          title: 'Stock Alert',
          message: 'Your stock portfolio gained 5% today',
          type: 'info',
          timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          read: false,
          priority: 'medium'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Mark notification as read
  const markAsRead = async (notificationId) => {
    try {
      await notificationService.markAsRead(notificationId);
      setNotifications(prev => 
        prev.map(notification => 
          notification.id === notificationId 
            ? { ...notification, read: true }
            : notification
        )
      );
    } catch (error) {
      console.log('Could not mark notification as read:', error);
      setNotifications(prev => 
        prev.map(notification => 
          notification.id === notificationId 
            ? { ...notification, read: true }
            : notification
        )
      );
    }
  };

  // Mark notification as unread
  const markAsUnread = async (notificationId) => {
    try {
      await notificationService.markAsUnread(notificationId);
      setNotifications(prev => 
        prev.map(notification => 
          notification.id === notificationId 
            ? { ...notification, read: false }
            : notification
        )
      );
    } catch (error) {
      console.log('Could not mark notification as unread:', error);
      setNotifications(prev => 
        prev.map(notification => 
          notification.id === notificationId 
            ? { ...notification, read: false }
            : notification
        )
      );
    }
  };

  // Delete notification
  const deleteNotification = async (notificationId) => {
    try {
      await notificationService.deleteNotification(notificationId);
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
    } catch (error) {
      console.log('Could not delete notification:', error);
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (error) {
      console.log('Could not mark all as read:', error);
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    }
  };

  // Delete selected notifications
  const deleteSelected = async () => {
    try {
      await notificationService.deleteNotifications(Array.from(selectedNotifications));
      setNotifications(prev => prev.filter(n => !selectedNotifications.has(n.id)));
      setSelectedNotifications(new Set());
    } catch (error) {
      console.log('Could not delete selected notifications:', error);
      setNotifications(prev => prev.filter(n => !selectedNotifications.has(n.id)));
      setSelectedNotifications(new Set());
    }
  };

  // Toggle selection
  const toggleSelection = (notificationId) => {
    const newSelected = new Set(selectedNotifications);
    if (newSelected.has(notificationId)) {
      newSelected.delete(notificationId);
    } else {
      newSelected.add(notificationId);
    }
    setSelectedNotifications(newSelected);
  };

  // Select all
  const selectAll = () => {
    const filteredIds = getFilteredNotifications().map(n => n.id);
    setSelectedNotifications(new Set(filteredIds));
  };

  // Clear selection
  const clearSelection = () => {
    setSelectedNotifications(new Set());
  };

  // Get filtered notifications
  const getFilteredNotifications = () => {
    let filtered = notifications;

    // Apply filter
    if (filter === 'unread') {
      filtered = filtered.filter(n => !n.read);
    } else if (filter === 'read') {
      filtered = filtered.filter(n => n.read);
    }

    // Apply search
    if (searchTerm) {
      filtered = filtered.filter(n => 
        n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        n.message.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return filtered;
  };

  const filteredNotifications = getFilteredNotifications();
  const unreadCount = notifications.filter(n => !n.read).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-background-primary flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600 mx-auto mb-4"></div>
          <ThemedText variant="body" className="text-text-secondary">Loading notifications...</ThemedText>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Header */}
      <div className="bg-background-secondary border-b border-border-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <ThemedButton
                variant="ghost"
                size="sm"
                onClick={() => window.history.back()}
                className="p-2"
              >
                <ArrowLeft className="h-5 w-5" />
              </ThemedButton>
              <div>
                <ThemedText variant="h3" className="font-bold text-text-primary">
                  Notifications
                </ThemedText>
                <ThemedText variant="small" className="text-text-secondary">
                  {unreadCount} unread • {notifications.length} total
                </ThemedText>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <ThemedButton
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center space-x-2"
              >
                <Filter className="h-4 w-4" />
                <span>Filter</span>
              </ThemedButton>
              
              {selectedNotifications.size > 0 && (
                <ThemedButton
                  variant="outline"
                  size="sm"
                  onClick={deleteSelected}
                  className="flex items-center space-x-2 text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Delete ({selectedNotifications.size})</span>
                </ThemedButton>
              )}
              
              <ThemedButton
                variant="outline"
                size="sm"
                onClick={markAllAsRead}
                className="flex items-center space-x-2"
              >
                <CheckCheck className="h-4 w-4" />
                <span>Mark All Read</span>
              </ThemedButton>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="bg-background-secondary border-b border-border-primary">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-text-tertiary" />
                  <input
                    type="text"
                    placeholder="Search notifications..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-border-primary rounded-lg bg-background-primary text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <ThemedButton
                  variant={filter === 'all' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setFilter('all')}
                >
                  All
                </ThemedButton>
                <ThemedButton
                  variant={filter === 'unread' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setFilter('unread')}
                >
                  Unread
                </ThemedButton>
                <ThemedButton
                  variant={filter === 'read' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setFilter('read')}
                >
                  Read
                </ThemedButton>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {filteredNotifications.length === 0 ? (
          <ThemedCard className="p-8 text-center">
            <Bell className="h-12 w-12 text-text-tertiary mx-auto mb-4" />
            <ThemedText variant="h4" className="font-semibold text-text-primary mb-2">
              No notifications found
            </ThemedText>
            <ThemedText variant="body" className="text-text-secondary">
              {searchTerm ? 'Try adjusting your search terms' : 'You\'re all caught up!'}
            </ThemedText>
          </ThemedCard>
        ) : (
          <div className="space-y-4">
            {/* Bulk Actions */}
            {filteredNotifications.length > 0 && (
              <div className="flex items-center justify-between bg-background-secondary rounded-lg p-4">
                <div className="flex items-center space-x-4">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={selectedNotifications.size === filteredNotifications.length}
                      onChange={(e) => e.target.checked ? selectAll() : clearSelection()}
                      className="rounded border-border-primary text-primary-600 focus:ring-primary-500"
                    />
                    <ThemedText variant="small" className="text-text-secondary">
                      Select all ({filteredNotifications.length})
                    </ThemedText>
                  </label>
                </div>
                
                {selectedNotifications.size > 0 && (
                  <div className="flex items-center space-x-2">
                    <ThemedButton
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        selectedNotifications.forEach(id => markAsRead(id));
                        clearSelection();
                      }}
                    >
                      <Check className="h-4 w-4 mr-2" />
                      Mark Selected Read
                    </ThemedButton>
                    <ThemedButton
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        selectedNotifications.forEach(id => markAsUnread(id));
                        clearSelection();
                      }}
                    >
                      <EyeOff className="h-4 w-4 mr-2" />
                      Mark Selected Unread
                    </ThemedButton>
                  </div>
                )}
              </div>
            )}

            {/* Notifications List */}
            {filteredNotifications.map((notification) => (
              <ThemedCard 
                key={notification.id} 
                className={`p-6 transition-all duration-200 ${
                  selectedNotifications.has(notification.id) 
                    ? 'ring-2 ring-primary-500 bg-primary-50' 
                    : 'hover:shadow-md'
                } ${!notification.read ? 'border-l-4 border-l-primary-500' : ''}`}
              >
                <div className="flex items-start space-x-4">
                  <input
                    type="checkbox"
                    checked={selectedNotifications.has(notification.id)}
                    onChange={() => toggleSelection(notification.id)}
                    className="mt-1 rounded border-border-primary text-primary-600 focus:ring-primary-500"
                  />
                  
                  <div className={`w-3 h-3 rounded-full mt-2 flex-shrink-0 ${
                    notification.type === 'success' ? 'bg-green-500' :
                    notification.type === 'warning' ? 'bg-yellow-500' :
                    notification.type === 'error' ? 'bg-red-500' :
                    'bg-blue-500'
                  }`}></div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <ThemedText 
                            variant="h5" 
                            className={`font-semibold ${
                              !notification.read ? 'text-text-primary' : 'text-text-secondary'
                            }`}
                          >
                            {notification.title}
                          </ThemedText>
                          {notification.priority === 'high' && (
                            <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">
                              High Priority
                            </span>
                          )}
                        </div>
                        <ThemedText variant="body" className="text-text-secondary mb-2">
                          {notification.message}
                        </ThemedText>
                        <ThemedText variant="small" className="text-text-tertiary">
                          {new Date(notification.timestamp).toLocaleString()}
                        </ThemedText>
                      </div>
                      
                      <div className="flex items-center space-x-2 ml-4">
                        {!notification.read ? (
                          <ThemedButton
                            variant="ghost"
                            size="sm"
                            onClick={() => markAsRead(notification.id)}
                            className="p-2"
                          >
                            <Eye className="h-4 w-4" />
                          </ThemedButton>
                        ) : (
                          <ThemedButton
                            variant="ghost"
                            size="sm"
                            onClick={() => markAsUnread(notification.id)}
                            className="p-2"
                          >
                            <EyeOff className="h-4 w-4" />
                          </ThemedButton>
                        )}
                        
                        <ThemedButton
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteNotification(notification.id)}
                          className="p-2 text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </ThemedButton>
                      </div>
                    </div>
                  </div>
                </div>
              </ThemedCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;