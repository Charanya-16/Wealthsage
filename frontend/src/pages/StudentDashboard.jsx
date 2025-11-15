import React, { useState, useEffect, useRef } from 'react';
// import { motion, useInView } from 'framer-motion';
import {
  DollarSign,
  Target,
  TrendingUp,
  Award,
  Bell,
  Settings,
  BookOpen,
  Zap,
  Star,
  ArrowUpRight,
  Plus,
  ChevronRight,
  Sparkles,
  GraduationCap,
  Users,
  Calendar,
  PieChart,
  User,
  ChevronDown,
  CreditCard
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { ThemedCard, ThemedButton, ThemedText } from '../components/ThemeProvider';
import { getFullGreetingMessage, getUserDisplayName } from '../utils/greetings';
import LanguageToggle from '../components/LanguageToggle';
import { themeColors } from '../utils/themeUtils';
import OpportunitiesSection from '../components/OpportunitiesSection';
import '../styles/greeting.css';
import ErrorBoundary from '../components/ErrorBoundary';
import IncomeManagement from '../components/IncomeManagement';
import GoalsManagement from '../components/GoalsManagement';
import ExpensesManagement from '../components/ExpensesManagement';
import StockTracking from '../components/StockTracking';
import SummaryDashboard from '../components/SummaryDashboard';
import CompactSummary from '../components/CompactSummary';
import Footer from '../components/Footer';
import Chatbot from '../components/Chatbot';
import ExpenseForecast from '../components/MLInsights/ExpenseForecast';
import AnomalyAlerts from '../components/MLInsights/AnomalyAlerts';
import BudgetRecommendations from '../components/MLInsights/BudgetRecommendations';
import incomeAPI from '../services/incomeAPI';
import goalsAPI from '../services/goalsAPI';
import expensesAPI from '../services/expensesAPI';
import stocksAPI from '../services/stocksAPI';
import notificationService from '../services/notificationService';

const StudentDashboard = () => {
  const { currentUser, userProfile, logout } = useAuth();
  const { currentLanguage, t } = useLanguage();
  const [incomeData, setIncomeData] = useState({
    totalIncome: 0,
    monthlyIncome: 0,
    incomeTypes: []
  });
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isNotificationDropdownOpen, setIsNotificationDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const heroRef = useRef(null);
  const opportunitiesRef = useRef(null);
  const notificationRef = useRef(null);
  const incomeManagementRef = useRef(null);
  const dropdownRef = useRef(null);

  // New state for extended features
  const [savedOpportunities, setSavedOpportunities] = useState(new Set());
  const [incomeEntries, setIncomeEntries] = useState([]);
  const [goals, setGoals] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [stockHoldings, setStockHoldings] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [totalOpportunities, setTotalOpportunities] = useState(0);
  const [activeSection, setActiveSection] = useState('overview');
  // const isHeroInView = useInView(heroRef, { once: true });

  // Update time every minute
  useEffect(() => {
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(timeInterval);
  }, []);

  // Fetch income data
  useEffect(() => {
    const fetchIncomeData = async () => {
      try {
        // Check cache first
        const cachedData = sessionStorage.getItem('studentIncomeData');
        if (cachedData) {
          const parsed = JSON.parse(cachedData);
          if (Date.now() - parsed.timestamp < 300000) { // 5 minutes
            setIncomeData(parsed.data);
            setLoading(false);
            return;
          }
        }

        // Fetch from API - use 'auto' to get role-based opportunities
        const sessionToken = localStorage.getItem('session_token');
        const headers = {
          'Content-Type': 'application/json',
          ...(sessionToken && { 'Authorization': `Bearer ${sessionToken}`, 'X-Session-Token': sessionToken })
        };
        const response = await fetch('/api/opportunities/auto', {
          headers: headers
        });
        if (response.ok) {
          const data = await response.json();

          // Ensure data is an array
          let incomeArray = [];
          if (Array.isArray(data)) {
            incomeArray = data;
          } else if (data && Array.isArray(data.opportunities)) {
            incomeArray = data.opportunities;
          } else if (data && Array.isArray(data.data)) {
            incomeArray = data.data;
          } else {
            // If no valid array found, create mock data
            incomeArray = [
              { title: 'Merit Scholarship', amount: '$2,500', type: 'scholarship' },
              { title: 'Coding Bootcamp', amount: '$1,800', type: 'education' },
              { title: 'Freelance Project', amount: '$950', type: 'freelance' }
            ];
          }

          const processedData = {
            totalIncome: incomeArray.length * 1500, // Mock calculation
            monthlyIncome: incomeArray.length * 300,
            incomeTypes: incomeArray.slice(0, 5) // Show first 5
          };

          setIncomeData(processedData);

          // Cache the data
          sessionStorage.setItem('studentIncomeData', JSON.stringify({
            data: processedData,
            timestamp: Date.now()
          }));
        } else {
          // Fallback data
          setIncomeData({
            totalIncome: 7500,
            monthlyIncome: 1200,
            incomeTypes: [
              { title: 'Merit Scholarship', amount: '$2,500', type: 'scholarship' },
              { title: 'Coding Bootcamp', amount: '$1,800', type: 'education' },
              { title: 'Freelance Project', amount: '$950', type: 'freelance' }
            ]
          });
        }
      } catch (error) {
        console.error('Error fetching income data:', error);
        // Fallback data
        setIncomeData({
          totalIncome: 7500,
          monthlyIncome: 1200,
          incomeTypes: [
            { title: 'Merit Scholarship', amount: '$2,500', type: 'scholarship' },
            { title: 'Coding Bootcamp', amount: '$1,800', type: 'education' },
            { title: 'Freelance Project', amount: '$950', type: 'freelance' }
          ]
        });
      } finally {
        setLoading(false);
      }
    };

    fetchIncomeData();
  }, []);

  // Get greeting and user info using utility functions
  const greetingInfo = getFullGreetingMessage(userProfile, currentUser, currentLanguage);
  const userInfo = getUserDisplayName(userProfile, currentUser);

  // Fallback for when user data is not loaded yet
  if (!userInfo || !userInfo.firstName) {
    console.log('⚠️ User data not loaded, using fallback');
  }

  // Handler for adding income entries
  const handleAddIncome = async (incomeEntry) => {
    try {
      const savedEntry = await incomeAPI.createIncome(incomeEntry);
      setIncomeEntries(prev => [...prev, savedEntry]);
    } catch (error) {
      console.error('Error adding income entry:', error);
      // Fallback to local state update
      setIncomeEntries(prev => [...prev, incomeEntry]);
    }
  };

  // Handler for editing income entries
  const handleEditIncome = async (incomeId, updatedEntry) => {
    try {
      const savedEntry = await incomeAPI.updateIncome(incomeId, updatedEntry);
      setIncomeEntries(prev =>
        prev.map(entry =>
          entry.id === incomeId ? savedEntry : entry
        )
      );
    } catch (error) {
      console.error('Error updating income entry:', error);
      // Fallback to local state update
      setIncomeEntries(prev =>
        prev.map(entry =>
          entry.id === incomeId ? { ...updatedEntry, id: incomeId } : entry
        )
      );
    }
  };

  // Handler for deleting income entries
  const handleDeleteIncome = async (incomeId) => {
    try {
      await incomeAPI.deleteIncome(incomeId);
      setIncomeEntries(prev => prev.filter(entry => entry.id !== incomeId));
    } catch (error) {
      console.error('Error deleting income entry:', error);
      // Fallback to local state update
      setIncomeEntries(prev => prev.filter(entry => entry.id !== incomeId));
    }
  };

  // Handler for saved opportunities changes
  const handleSavedOpportunitiesChange = (newSavedSet) => {
    setSavedOpportunities(newSavedSet);
  };

  // Handler for total opportunities count
  const handleTotalOpportunitiesChange = (count) => {
    setTotalOpportunities(count);
  };

  // Goals handlers
  const handleAddGoal = async (goal) => {
    try {
      const savedGoal = await goalsAPI.createGoal(goal);
      setGoals(prev => [...prev, savedGoal]);
    } catch (error) {
      console.error('Error adding goal:', error);
      // Fallback to local state update
      setGoals(prev => [...prev, goal]);
    }
  };

  const handleEditGoal = async (goalId, updatedGoal) => {
    try {
      const savedGoal = await goalsAPI.updateGoal(goalId, updatedGoal);
      setGoals(prev =>
        prev.map(goal =>
          goal.id === goalId ? savedGoal : goal
        )
      );
    } catch (error) {
      console.error('Error updating goal:', error);
      // Fallback to local state update
      setGoals(prev =>
        prev.map(goal =>
          goal.id === goalId ? { ...updatedGoal, id: goalId } : goal
        )
      );
    }
  };

  const handleDeleteGoal = async (goalId) => {
    try {
      await goalsAPI.deleteGoal(goalId);
      setGoals(prev => prev.filter(goal => goal.id !== goalId));
    } catch (error) {
      console.error('Error deleting goal:', error);
      // Fallback to local state update
      setGoals(prev => prev.filter(goal => goal.id !== goalId));
    }
  };

  // Expenses handlers
  const handleAddExpense = async (expense) => {
    try {
      const savedExpense = await expensesAPI.createExpense(expense);
      setExpenses(prev => [...prev, savedExpense]);
    } catch (error) {
      console.error('Error adding expense:', error);
      // Fallback to local state update
      setExpenses(prev => [...prev, expense]);
    }
  };

  const handleEditExpense = async (expenseId, updatedExpense) => {
    try {
      const savedExpense = await expensesAPI.updateExpense(expenseId, updatedExpense);
      setExpenses(prev =>
        prev.map(expense =>
          expense.id === expenseId ? savedExpense : expense
        )
      );
    } catch (error) {
      console.error('Error updating expense:', error);
      // Fallback to local state update
      setExpenses(prev =>
        prev.map(expense =>
          expense.id === expenseId ? { ...updatedExpense, id: expenseId } : expense
        )
      );
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    try {
      await expensesAPI.deleteExpense(expenseId);
      setExpenses(prev => prev.filter(expense => expense.id !== expenseId));
    } catch (error) {
      console.error('Error deleting expense:', error);
      // Fallback to local state update
      setExpenses(prev => prev.filter(expense => expense.id !== expenseId));
    }
  };

  // Stock handlers
  const handleAddHolding = async (holding) => {
    try {
      const savedHolding = await stocksAPI.addHolding(holding);
      setStockHoldings(prev => [...prev, savedHolding]);
    } catch (error) {
      console.error('Error adding holding:', error);
      // Fallback to local state update
      setStockHoldings(prev => [...prev, holding]);
    }
  };

  const handleEditHolding = async (holdingId, updatedHolding) => {
    try {
      const savedHolding = await stocksAPI.updateHolding(holdingId, updatedHolding);
      setStockHoldings(prev =>
        prev.map(holding =>
          holding.id === holdingId ? savedHolding : holding
        )
      );
    } catch (error) {
      console.error('Error updating holding:', error);
      // Fallback to local state update
      setStockHoldings(prev =>
        prev.map(holding =>
          holding.id === holdingId ? { ...updatedHolding, id: holdingId } : holding
        )
      );
    }
  };

  const handleDeleteHolding = async (holdingId) => {
    try {
      await stocksAPI.deleteHolding(holdingId);
      setStockHoldings(prev => prev.filter(holding => holding.id !== holdingId));
    } catch (error) {
      console.error('Error deleting holding:', error);
      // Fallback to local state update
      setStockHoldings(prev => prev.filter(holding => holding.id !== holdingId));
    }
  };

  const handleAddToWatchlist = async (watchlistItem) => {
    try {
      const savedItem = await stocksAPI.addToWatchlist(watchlistItem);
      setWatchlist(prev => [...prev, savedItem]);
    } catch (error) {
      console.error('Error adding to watchlist:', error);
      // Fallback to local state update
      setWatchlist(prev => [...prev, watchlistItem]);
    }
  };

  const handleRemoveFromWatchlist = async (itemId) => {
    try {
      await stocksAPI.removeFromWatchlist(itemId);
      setWatchlist(prev => prev.filter(item => item.id !== itemId));
    } catch (error) {
      console.error('Error removing from watchlist:', error);
      // Fallback to local state update
      setWatchlist(prev => prev.filter(item => item.id !== itemId));
    }
  };

  // Calculate total income
  const totalIncome = incomeEntries.reduce((sum, entry) => sum + entry.amount, 0);

  // Update income data based on actual entries
  useEffect(() => {
    if (incomeEntries.length > 0) {
      // Calculate monthly income (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const monthlyEntries = incomeEntries.filter(entry =>
        new Date(entry.date) >= thirtyDaysAgo
      );
      const monthlyIncome = monthlyEntries.reduce((sum, entry) => sum + entry.amount, 0);

      // Get recent income types for display
      const recentEntries = incomeEntries
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5)
        .map(entry => ({
          title: entry.source,
          amount: `₹${entry.amount.toLocaleString()}`,
          type: entry.type,
          date: entry.date
        }));

      setIncomeData({
        totalIncome: totalIncome,
        monthlyIncome: monthlyIncome,
        incomeTypes: recentEntries
      });
    } else {
      // Default empty state
      setIncomeData({
        totalIncome: 0,
        monthlyIncome: 0,
        incomeTypes: []
      });
    }
  }, [incomeEntries, totalIncome]);

  // Scroll to opportunities section
  const scrollToOpportunities = () => {
    // First, set the active section to opportunities
    setActiveSection('opportunities');
    
    // Then scroll to the section after a brief delay to ensure it's rendered
    setTimeout(() => {
      opportunitiesRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 100);
  };

  // Scroll to income management section
  const scrollToIncomeManagement = () => {
    // First set the active section to income
    setActiveSection('income');
    
    // Then scroll to the income management section
    setTimeout(() => {
      incomeManagementRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 100);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileDropdownOpen(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setIsNotificationDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Load notifications
  const loadNotifications = async () => {
    try {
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
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
          read: false
        },
        {
          id: 2,
          title: 'New Opportunity',
          message: '3 new scholarships available',
          type: 'info',
          timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
          read: false
        },
        {
          id: 3,
          title: 'Budget Alert',
          message: 'You\'ve used 80% of your monthly budget',
          type: 'warning',
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
          read: false
        }
      ]);
    }
  };

  // Mark notification as read
  const markNotificationAsRead = async (notificationId) => {
    try {
      await notificationService.markAsRead(notificationId);
      // Update local state
      setNotifications(prev => 
        prev.map(notification => 
          notification.id === notificationId 
            ? { ...notification, read: true }
            : notification
        )
      );
    } catch (error) {
      console.log('Could not mark notification as read:', error);
      // Update local state anyway
      setNotifications(prev => 
        prev.map(notification => 
          notification.id === notificationId 
            ? { ...notification, read: true }
            : notification
        )
      );
    }
  };

  // Load saved data from database and localStorage on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        // Load all data in parallel
        const [incomeEntries, goalsData, expensesData, holdingsData, watchlistData] = await Promise.allSettled([
          incomeAPI.getIncomeEntries(),
          goalsAPI.getGoals(),
          expensesAPI.getExpenses(),
          stocksAPI.getHoldings(),
          stocksAPI.getWatchlist()
        ]);

        // Set data with fallback to empty arrays
        setIncomeEntries(incomeEntries.status === 'fulfilled' ? incomeEntries.value : []);
        setGoals(goalsData.status === 'fulfilled' ? goalsData.value : []);
        setExpenses(expensesData.status === 'fulfilled' ? expensesData.value : []);
        setStockHoldings(holdingsData.status === 'fulfilled' ? holdingsData.value : []);
        setWatchlist(watchlistData.status === 'fulfilled' ? watchlistData.value : []);

        // Load saved opportunities from localStorage (until we have opportunities API)
        const savedData = localStorage.getItem('studentDashboardData');
        if (savedData) {
          const { savedOpportunities: saved } = JSON.parse(savedData);
          if (saved) setSavedOpportunities(new Set(saved));
        }

        // Load notifications
        await loadNotifications();
      } catch (error) {
        console.error('Error loading saved data:', error);
      }
    };

    loadData();
  }, [currentUser]);

  // Save opportunities to localStorage (income is saved via API)
  useEffect(() => {
    const dataToSave = {
      savedOpportunities: Array.from(savedOpportunities)
    };
    localStorage.setItem('studentDashboardData', JSON.stringify(dataToSave));
  }, [savedOpportunities]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background-primary flex items-center justify-center">
        <div className="text-center wealth-animate-fade-in">
          <div className="w-20 h-20 wealth-gradient-primary rounded-3xl flex items-center justify-center mb-6 mx-auto shadow-xl animate-pulse">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-200 border-t-primary-600 mx-auto mb-6"></div>
          <ThemedText variant="body" className="text-text-secondary font-medium">Loading your dashboard...</ThemedText>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Navigation */}
      <nav className="bg-background-secondary/90 backdrop-blur-md border-b border-primary-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-18">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 wealth-gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
                <Sparkles className="w-7 h-7 text-white" />
              </div>
              <ThemedText variant="h4" className="font-secondary font-bold text-primary-600">
                WealthSage
              </ThemedText>
            </div>

            <div className="flex items-center space-x-4">
              <LanguageToggle />
              
              {/* Notification Bell */}
              <div className="relative" ref={notificationRef}>
                <button 
                  onClick={() => setIsNotificationDropdownOpen(!isNotificationDropdownOpen)}
                  className="relative p-2 text-text-tertiary hover:text-primary-600 transition-colors duration-200 rounded-xl hover:bg-primary-50"
                >
                  <Bell className="h-5 w-5" />
                  <span className="absolute -top-1 -right-1 block h-4 w-4 rounded-full bg-secondary-500 text-white text-xs font-bold flex items-center justify-center">
                    {notifications.length}
                  </span>
                </button>

                {/* Notification Dropdown */}
                {isNotificationDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-border-primary py-2 z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <ThemedText variant="small" className="font-semibold text-gray-900">Notifications</ThemedText>
                    </div>
                    
                    <div className="max-h-64 overflow-y-auto">
                      {notifications.length > 0 ? (
                        notifications.map((notification) => (
                          <div 
                            key={notification.id} 
                            onClick={() => {
                              console.log('Notification clicked:', notification);
                              markNotificationAsRead(notification.id);
                              // You can add navigation logic here based on notification type
                              if (notification.type === 'success') {
                                // Navigate to goals or savings page
                                console.log('Navigate to goals page');
                              } else if (notification.type === 'info') {
                                // Navigate to opportunities page
                                scrollToOpportunities();
                              } else if (notification.type === 'warning') {
                                // Navigate to budget or expenses page
                                setActiveSection('expenses');
                              }
                            }}
                            className="px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors duration-200"
                          >
                            <div className="flex items-start space-x-3">
                              <div className={`w-2 h-2 rounded-full mt-2 ${
                                notification.type === 'success' ? 'bg-green-500' :
                                notification.type === 'warning' ? 'bg-yellow-500' :
                                notification.type === 'error' ? 'bg-red-500' :
                                'bg-blue-500'
                              }`}></div>
                              <div className="flex-1">
                                <ThemedText variant="small" className="font-medium text-gray-900">{notification.title}</ThemedText>
                                <ThemedText variant="small" className="text-gray-600">{notification.message}</ThemedText>
                                <ThemedText variant="small" className="text-gray-400">
                                  {new Date(notification.timestamp).toLocaleString()}
                                </ThemedText>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="px-4 py-3 text-center">
                          <ThemedText variant="small" className="text-gray-500">No notifications</ThemedText>
                        </div>
                      )}
                    </div>
                    
                    <div className="px-4 py-2 border-t border-gray-100">
                      <button 
                        onClick={() => {
                          setIsNotificationDropdownOpen(false);
                          // Navigate to notifications page
                          window.location.href = '/notifications';
                        }}
                        className="w-full text-center text-sm text-primary-600 hover:text-primary-700 font-medium"
                      >
                        View All Notifications
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                  className="flex items-center space-x-3 p-2 rounded-xl hover:bg-primary-50 transition-colors duration-200"
                >
                  <div className="w-10 h-10 wealth-gradient-primary rounded-full flex items-center justify-center shadow-lg">
                    <span className="text-white text-sm font-bold">
                      {userInfo.firstName.charAt(0)}
                    </span>
                  </div>
                  <div className="hidden sm:block">
                    <ThemedText variant="small" className="font-medium text-text-primary">{userInfo.displayName}</ThemedText>
                  </div>
                  <ChevronDown className={`h-4 w-4 text-text-tertiary transition-transform duration-200 ${isProfileDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Menu */}
                {isProfileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-border-primary py-2 z-50">
                    <button
                      onClick={() => {
                        setIsProfileDropdownOpen(false);
                        window.location.href = '/profile';
                      }}
                      className="w-full flex items-center space-x-3 px-4 py-2 text-left hover:bg-primary-50 transition-colors duration-200"
                    >
                      <User className="h-4 w-4 text-primary-600" />
                      <span className="text-sm font-medium text-text-primary">My Profile</span>
                    </button>

                    <button
                      onClick={() => {
                        setIsProfileDropdownOpen(false);
                        scrollToOpportunities();
                      }}
                      className="w-full flex items-center space-x-3 px-4 py-2 text-left hover:bg-primary-50 transition-colors duration-200"
                    >
                      <Sparkles className="h-4 w-4 text-secondary-600" />
                      <span className="text-sm font-medium text-text-primary">Opportunities</span>
                    </button>
                  </div>
                )}
              </div>

              <ThemedButton
                onClick={() => logout ? logout() : window.location.href = '/'}
                variant="ghost"
                size="sm"
                className="text-red-600 hover:text-red-700 font-medium"
              >
                {logout ? 'Logout' : 'Back to Home'}
              </ThemedButton>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="relative overflow-hidden">
        {/* Professional Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-200/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary-200/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>

        {/* Hero Section */}
        <section ref={heroRef} className="relative px-4 sm:px-6 lg:px-8 pt-8 pb-12">
          <div className="max-w-7xl mx-auto">
            {/* Hero Content - Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
              {/* Left Column - Greeting */}
              <div className="lg:col-span-2">
                <div className="text-center lg:text-left">
                  <div className="inline-flex items-center justify-center w-24 h-24 wealth-gradient-primary rounded-3xl mb-8 shadow-2xl">
                    <GraduationCap className="w-12 h-12 text-white" />
                  </div>
                  <div className="mb-6">
                    <h1 
                      className="greeting-text text-4xl md:text-5xl font-bold mb-2"
                      style={{
                        color: '#000000',
                        textShadow: '2px 2px 4px rgba(0, 0, 0, 0.8)',
                        fontWeight: '900',
                        opacity: '1',
                        visibility: 'visible',
                        display: 'block'
                      }}
                    >
                      {greetingInfo.greeting} {greetingInfo.emoji}
                    </h1>
                  </div>
                  <p 
                    className="greeting-text text-xl max-w-3xl leading-relaxed mb-4"
                    style={{
                      color: '#000000',
                      textShadow: '1px 1px 2px rgba(0, 0, 0, 0.8)',
                      fontWeight: '600',
                      opacity: '1',
                      visibility: 'visible',
                      display: 'block'
                    }}
                  >
                    {greetingInfo.gesture} Your financial journey as a student continues to grow.
                  </p>
                  <p 
                    className="welcome-text mb-2"
                    style={{
                      color: '#000000',
                      textShadow: '1px 1px 2px rgba(0, 0, 0, 0.6)',
                      fontWeight: '500',
                      opacity: '1',
                      visibility: 'visible',
                      display: 'block'
                    }}
                  >
                    {currentTime.toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>

              {/* Right Column - Compact Summary */}
              <div className="lg:col-span-1 flex justify-center lg:justify-start">
                <CompactSummary
                  totalOpportunities={totalOpportunities}
                  savedOpportunities={savedOpportunities}
                  totalIncome={totalIncome}
                  incomeEntries={incomeEntries}
                  totalExpenses={expenses.reduce((sum, expense) => sum + expense.amount, 0)}
                  stockHoldingsCount={stockHoldings.length}
                  onAddIncomeClick={scrollToIncomeManagement}
                />
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-16">
              {/* Primary Stat - Income */}
              <div className="lg:col-span-2">
                <ThemedCard className="wealth-gradient-primary rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-12 -mb-12"></div>
                  <div className="relative">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <p className="text-white/80 text-sm font-medium mb-2">Total Income This Month</p>
                        <p className="text-4xl font-bold">₹{incomeData.monthlyIncome.toLocaleString()}</p>
                        <p className="text-white/70 text-sm mt-2">
                          {incomeData.incomeTypes.length > 0 ? `${incomeData.incomeTypes.length} sources` : 'No income yet'}
                        </p>
                      </div>
                      <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm">
                        <DollarSign className="h-8 w-8 text-white" />
                      </div>
                    </div>
                    <div className="text-xs text-white/70">
                      {incomeData.incomeTypes.length} active sources
                    </div>
                  </div>
                </ThemedCard>
              </div>

              {/* Secondary Stats */}
              <div className="space-y-6">
                <ThemedCard variant="elevated" className="p-6 hover:shadow-xl transition-all duration-300">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-primary-100 rounded-xl">
                      <Target className="h-6 w-6 text-primary-600" />
                    </div>
                    <div className="text-right">
                      <ThemedText variant="h3" className="text-2xl font-bold">
                        {goals.length > 0 ? `${Math.round(goals.reduce((sum, goal) => sum + (goal.currentAmount / goal.targetAmount) * 100, 0) / goals.length)}%` : '0%'}
                      </ThemedText>
                      <ThemedText variant="small" className="text-text-tertiary">Savings Goal</ThemedText>
                    </div>
                  </div>
                  <div className="w-full bg-primary-100 rounded-full h-2">
                    <div 
                      className="bg-primary-600 h-2 rounded-full transition-all duration-500" 
                      style={{ 
                        width: `${goals.length > 0 ? Math.round(goals.reduce((sum, goal) => sum + (goal.currentAmount / goal.targetAmount) * 100, 0) / goals.length) : 0}%` 
                      }}
                    ></div>
                  </div>
                </ThemedCard>

                <ThemedCard variant="elevated" className="p-6 hover:shadow-xl transition-all duration-300">
                  <div className="flex items-center justify-between">
                    <div>
                      <ThemedText variant="small" className="font-medium text-text-secondary mb-1">Total Expenses</ThemedText>
                      <ThemedText variant="h3" className="text-2xl font-bold text-red-600">
                        ₹{expenses.reduce((sum, expense) => sum + expense.amount, 0).toLocaleString()}
                      </ThemedText>
                    </div>
                    <div className="p-3 bg-red-100 rounded-xl">
                      <CreditCard className="h-6 w-6 text-red-600" />
                    </div>
                  </div>
                </ThemedCard>
              </div>
            </div>
          </div>
        </section>

        {/* Navigation Tabs */}
        <section className="px-4 sm:px-6 lg:px-8 py-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-wrap gap-2 bg-gray-100 p-1 rounded-lg mb-8">
              <button
                onClick={() => setActiveSection('overview')}
                className={`flex-1 min-w-0 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeSection === 'overview'
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <PieChart className="h-4 w-4 inline mr-2" />
                <span className="hidden sm:inline">{t('overview')}</span>
                <span className="sm:hidden">Overview</span>
              </button>
              <button
                onClick={() => setActiveSection('income')}
                className={`flex-1 min-w-0 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeSection === 'income'
                    ? 'bg-white text-green-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <DollarSign className="h-4 w-4 inline mr-2" />
                <span className="hidden sm:inline">{t('income')}</span>
                <span className="sm:hidden">Income</span>
              </button>
              <button
                onClick={() => setActiveSection('goals')}
                className={`flex-1 min-w-0 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeSection === 'goals'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Target className="h-4 w-4 inline mr-2" />
                <span className="hidden sm:inline">{t('goals')}</span>
                <span className="sm:hidden">Goals</span>
              </button>
              <button
                onClick={() => setActiveSection('expenses')}
                className={`flex-1 min-w-0 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeSection === 'expenses'
                    ? 'bg-white text-red-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <CreditCard className="h-4 w-4 inline mr-2" />
                <span className="hidden sm:inline">{t('expenses')}</span>
                <span className="sm:hidden">Expenses</span>
              </button>
              <button
                onClick={() => setActiveSection('stocks')}
                className={`flex-1 min-w-0 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeSection === 'stocks'
                    ? 'bg-white text-green-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <TrendingUp className="h-4 w-4 inline mr-2" />
                <span className="hidden sm:inline">{t('stocks')}</span>
                <span className="sm:hidden">Stocks</span>
              </button>
              <button
                onClick={() => setActiveSection('opportunities')}
                className={`flex-1 min-w-0 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeSection === 'opportunities'
                    ? 'bg-white text-secondary-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Sparkles className="h-4 w-4 inline mr-2" />
                <span className="hidden sm:inline">{t('opportunities')}</span>
                <span className="sm:hidden">Opportunities</span>
              </button>
            </div>
          </div>
        </section>

        {/* Main Dashboard Sections */}
        <section className="px-4 sm:px-6 lg:px-8 pb-16">
          <div className="max-w-7xl mx-auto">
            {/* Conditional Content Based on Active Section */}
            {activeSection === 'overview' && (
              <div className="space-y-16">
                {/* Quick Stats Overview */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <ThemedCard className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <ThemedText variant="small" className="text-green-600 mb-1">Total Income</ThemedText>
                        <ThemedText variant="h4" className="font-bold text-green-800">
                          ₹{totalIncome.toLocaleString()}
                        </ThemedText>
                      </div>
                      <DollarSign className="h-8 w-8 text-green-500" />
                    </div>
                  </ThemedCard>

                  <ThemedCard className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <ThemedText variant="small" className="text-blue-600 mb-1">Active Goals</ThemedText>
                        <ThemedText variant="h4" className="font-bold text-blue-800">
                          {goals.length}
                        </ThemedText>
                      </div>
                      <Target className="h-8 w-8 text-blue-500" />
                    </div>
                  </ThemedCard>

                  <ThemedCard className="p-6 bg-gradient-to-r from-red-50 to-pink-50 border border-red-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <ThemedText variant="small" className="text-red-600 mb-1">This Month Expenses</ThemedText>
                        <ThemedText variant="h4" className="font-bold text-red-800">
                          ₹{expenses.reduce((sum, expense) => {
                            const expenseDate = new Date(expense.date);
                            const now = new Date();
                            if (expenseDate.getMonth() === now.getMonth() && expenseDate.getFullYear() === now.getFullYear()) {
                              return sum + expense.amount;
                            }
                            return sum;
                          }, 0).toLocaleString()}
                        </ThemedText>
                      </div>
                      <CreditCard className="h-8 w-8 text-red-500" />
                    </div>
                  </ThemedCard>

                  <ThemedCard className="p-6 bg-gradient-to-r from-purple-50 to-violet-50 border border-purple-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <ThemedText variant="small" className="text-purple-600 mb-1">Stock Holdings</ThemedText>
                        <ThemedText variant="h4" className="font-bold text-purple-800">
                          {stockHoldings.length}
                        </ThemedText>
                      </div>
                      <TrendingUp className="h-8 w-8 text-purple-500" />
                    </div>
                  </ThemedCard>
                </div>

                {/* Recent Activity */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <ThemedCard className="p-6">
                    <ThemedText variant="h3" className="font-bold text-gray-800 mb-4">Recent Income</ThemedText>
                    <div className="space-y-3">
                      {incomeEntries.slice(0, 5).map((entry, index) => (
                        <div key={entry.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <ThemedText variant="body" className="font-semibold text-gray-900">{entry.source}</ThemedText>
                            <ThemedText variant="small" className="text-gray-600">{new Date(entry.date).toLocaleDateString()}</ThemedText>
                          </div>
                          <ThemedText variant="h5" className="font-bold text-green-600">₹{entry.amount.toLocaleString()}</ThemedText>
                        </div>
                      ))}
                      {incomeEntries.length === 0 && (
                        <ThemedText variant="body" className="text-gray-500 text-center py-4">No income entries yet</ThemedText>
                      )}
                    </div>
                  </ThemedCard>

                  <ThemedCard className="p-6">
                    <ThemedText variant="h3" className="font-bold text-gray-800 mb-4">Recent Expenses</ThemedText>
                    <div className="space-y-3">
                      {expenses.slice(0, 5).map((expense, index) => (
                        <div key={expense.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <ThemedText variant="body" className="font-semibold text-gray-900">{expense.description}</ThemedText>
                            <ThemedText variant="small" className="text-gray-600">{new Date(expense.date).toLocaleDateString()}</ThemedText>
                          </div>
                          <ThemedText variant="h5" className="font-bold text-red-600">₹{expense.amount.toLocaleString()}</ThemedText>
                        </div>
                      ))}
                      {expenses.length === 0 && (
                        <ThemedText variant="body" className="text-gray-500 text-center py-4">No expenses tracked yet</ThemedText>
                      )}
                    </div>
                  </ThemedCard>
                </div>

                {/* AI-Powered Insights Section */}
                <div className="mt-8">
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">AI-Powered Insights</h2>
                    <p className="text-gray-600 text-sm">Machine learning predictions and recommendations</p>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <ExpenseForecast daysAhead={30} />
                    <AnomalyAlerts />
                  </div>
                  
                  <div className="mt-6">
                    <BudgetRecommendations />
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'income' && (
              <div ref={incomeManagementRef}>
                <IncomeManagement
                  onAddIncome={handleAddIncome}
                  onEditIncome={handleEditIncome}
                  onDeleteIncome={handleDeleteIncome}
                  totalIncome={totalIncome}
                  incomeEntries={incomeEntries}
                />
              </div>
            )}

            {activeSection === 'goals' && (
              <div>
                <GoalsManagement
                  onAddGoal={handleAddGoal}
                  onEditGoal={handleEditGoal}
                  onDeleteGoal={handleDeleteGoal}
                  goals={goals}
                />
              </div>
            )}

            {activeSection === 'expenses' && (
              <div>
                <ExpensesManagement
                  onAddExpense={handleAddExpense}
                  onEditExpense={handleEditExpense}
                  onDeleteExpense={handleDeleteExpense}
                  expenses={expenses}
                />
              </div>
            )}

            {activeSection === 'stocks' && (
              <div>
                <StockTracking
                  onAddHolding={handleAddHolding}
                  onEditHolding={handleEditHolding}
                  onDeleteHolding={handleDeleteHolding}
                  onAddToWatchlist={handleAddToWatchlist}
                  onRemoveFromWatchlist={handleRemoveFromWatchlist}
                  holdings={stockHoldings}
                  watchlist={watchlist}
                />
              </div>
            )}

            {activeSection === 'opportunities' && (
              <div ref={opportunitiesRef}>
                <ErrorBoundary>
                  <OpportunitiesSection
                    onSavedOpportunitiesChange={handleSavedOpportunitiesChange}
                    savedOpportunities={savedOpportunities}
                    onTotalCountChange={handleTotalOpportunitiesChange}
                  />
                </ErrorBoundary>
              </div>
            )}
          </div>
        </section>

      </main>

      {/* Footer */}
      <Footer />

      {/* Chatbot */}
      <Chatbot />
    </div>
  );
};

export default StudentDashboard;
