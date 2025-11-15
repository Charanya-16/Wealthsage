import React from 'react';
import { useNavigate } from 'react-router-dom';
import notificationService from '../services/notificationService';

const NotificationItem = ({ notification, onMarkAsRead, onDelete }) => {
  const navigate = useNavigate();

  const handleMarkAsRead = async () => {
    if (!notification.is_read) {
      try {
        await notificationService.markAsRead(notification.id);
        onMarkAsRead(notification.id);
      } catch (error) {
        console.error('Error marking notification as read:', error);
      }
    }
  };

  const handleDelete = async () => {
    try {
      await notificationService.deleteNotification(notification.id);
      onDelete(notification.id);
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  const handleClick = () => {
    if (!notification.is_read) {
      handleMarkAsRead();
    }
    if (notification.action_url) {
      navigate(notification.action_url);
    }
  };

  const getNotificationIcon = (type) => {
    const icons = {
      success: '✅',
      error: '❌',
      warning: '⚠️',
      info: 'ℹ️',
      goal: '🎯',
      budget: '💰',
      income: '📈',
      expense: '📉',
      investment: '📊',
      system: '⚙️'
    };
    return icons[type] || '📢';
  };

  const getNotificationColor = (type, priority) => {
    if (priority === 'high') {
      return 'border-l-red-500 bg-red-50';
    }
    
    const colors = {
      success: 'border-l-green-500 bg-green-50',
      error: 'border-l-red-500 bg-red-50',
      warning: 'border-l-yellow-500 bg-yellow-50',
      info: 'border-l-blue-500 bg-blue-50',
      goal: 'border-l-purple-500 bg-purple-50',
      budget: 'border-l-orange-500 bg-orange-50',
      income: 'border-l-green-500 bg-green-50',
      expense: 'border-l-red-500 bg-red-50',
      investment: 'border-l-indigo-500 bg-indigo-50',
      system: 'border-l-gray-500 bg-gray-50'
    };
    return colors[type] || 'border-l-gray-500 bg-gray-50';
  };

  const formatTime = (timestamp) => {
    const now = new Date();
    const notificationTime = new Date(timestamp);
    const diffInMinutes = Math.floor((now - notificationTime) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    return notificationTime.toLocaleDateString();
  };

  return (
    <div
      className={`border-l-4 rounded-r-lg p-4 cursor-pointer transition-colors duration-200 ${
        notification.is_read 
          ? 'bg-white border-gray-200 hover:bg-gray-50' 
          : getNotificationColor(notification.type, notification.priority)
      }`}
      onClick={handleClick}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <span className="text-2xl">
              {getNotificationIcon(notification.type)}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2">
              <h3 className={`text-sm font-medium ${
                notification.is_read ? 'text-gray-900' : 'text-gray-900'
              }`}>
                {notification.title}
              </h3>
              {!notification.is_read && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                  New
                </span>
              )}
              {notification.priority === 'high' && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                  High Priority
                </span>
              )}
            </div>
            <p className={`text-sm ${
              notification.is_read ? 'text-gray-600' : 'text-gray-700'
            }`}>
              {notification.message}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {formatTime(notification.created_at)}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {!notification.is_read && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleMarkAsRead();
              }}
              className="text-indigo-600 hover:text-indigo-500 text-sm font-medium"
            >
              Mark as read
            </button>
          )}
          {notification.action_url && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                navigate(notification.action_url);
              }}
              className="text-blue-600 hover:text-blue-500 text-sm font-medium"
            >
              View
            </button>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDelete();
            }}
            className="text-red-600 hover:text-red-500 text-sm font-medium"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationItem;
