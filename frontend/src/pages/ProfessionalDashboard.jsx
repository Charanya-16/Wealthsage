import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  TrendingUp,
  DollarSign,
  PieChart,
  Target,
  Calendar,
  BarChart3,
  Wallet,
  CreditCard,
  Building2,
  Users,
  Settings,
  LogOut,
  Plus,
  ArrowRight,
  Bell,
  ChevronDown,
  User,
  Sparkles,
  Calculator,
  FileText,
  Shield,
  Briefcase,
  Home,
  ChevronRight,
  Award,
  Star,
  X
} from 'lucide-react';
import { ThemedCard, ThemedButton, ThemedText } from '../components/ThemeProvider';
import { getFullGreetingMessage, getUserDisplayName } from '../utils/greetings';
import { themeColors } from '../utils/themeUtils';
import LanguageToggle from '../components/LanguageToggle';
import IncomeManagement from '../components/IncomeManagement';
import GoalsManagement from '../components/GoalsManagement';
import ExpensesManagement from '../components/ExpensesManagement';
import StockTracking from '../components/StockTracking';
import CompactSummary from '../components/CompactSummary';
import Footer from '../components/Footer';
import Chatbot from '../components/Chatbot';
import TaxCalculator from '../components/TaxCalculator';
import ExpenseForecast from '../components/MLInsights/ExpenseForecast';
import AnomalyAlerts from '../components/MLInsights/AnomalyAlerts';
import BudgetRecommendations from '../components/MLInsights/BudgetRecommendations';
import incomeAPI from '../services/incomeAPI';
import goalsAPI from '../services/goalsAPI';
import expensesAPI from '../services/expensesAPI';
import stocksAPI from '../services/stocksAPI';
import '../styles/greeting.css';

const ProfessionalDashboard = () => {
  const { currentUser, userProfile, logout } = useAuth();
  const { currentLanguage, t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const heroRef = useRef(null);
  const dropdownRef = useRef(null);
  const [error, setError] = useState(null);

  // State for all features
  const [incomeEntries, setIncomeEntries] = useState([]);
  const [goals, setGoals] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [stockHoldings, setStockHoldings] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [taxCalculations, setTaxCalculations] = useState([]);
  const [taxSavingTips, setTaxSavingTips] = useState([]);
  const [activeSection, setActiveSection] = useState('overview');

  // Get greeting and user info using utility functions
  const greetingInfo = getFullGreetingMessage(userProfile, currentUser, currentLanguage);
  const userInfo = getUserDisplayName(userProfile, currentUser);

  // Memoized values for CompactSummary to prevent unnecessary re-renders
  const memoizedSavedOpportunities = useMemo(() => new Set(), []);
  const memoizedOnAddIncomeClick = useMemo(() => () => setActiveSection('income'), []);

  // Update time every minute
  useEffect(() => {
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(timeInterval);
  }, []);

  // Load data on mount
  useEffect(() => {
    // Maximum loading timeout to prevent infinite loading
    const maxLoadingTimeout = setTimeout(() => {
      console.warn('Maximum loading time exceeded, forcing dashboard load');
      setError('Loading took longer than expected. Please refresh the page if the data does not appear.');
      setLoading(false);
    }, 10000); // 10 seconds

    const loadData = async () => {
      try {
        // Use race timeout with proper error handling
        let result;
        try {
          result = await Promise.race([
            Promise.allSettled([
              incomeAPI.getIncomeEntries(),
              goalsAPI.getGoals(),
              expensesAPI.getExpenses(),
              stocksAPI.getHoldings(),
              stocksAPI.getWatchlist()
            ]),
            new Promise((_, reject) => 
              setTimeout(() => reject(new Error('Request timeout')), 8000)
            )
          ]);
        } catch (error) {
          console.error('Timeout or error during data fetch:', error);
          setError('Failed to load some data. Please try refreshing the page.');
          // On timeout, return empty arrays
          result = [
            { status: 'rejected', value: [] },
            { status: 'rejected', value: [] },
            { status: 'rejected', value: [] },
            { status: 'rejected', value: [] },
            { status: 'rejected', value: [] }
          ];
        }

        const [incomeData, goalsData, expensesData, holdingsData, watchlistData] = result;

        // Set data with fallback to empty arrays
        setIncomeEntries(incomeData.status === 'fulfilled' ? incomeData.value : []);
        setGoals(goalsData.status === 'fulfilled' ? goalsData.value : []);
        setExpenses(expensesData.status === 'fulfilled' ? expensesData.value : []);
        setStockHoldings(holdingsData.status === 'fulfilled' ? holdingsData.value : []);
        setWatchlist(watchlistData.status === 'fulfilled' ? watchlistData.value : []);
        
        // Load tax data (mock for now)
        setTaxCalculations([
          {
            id: 1,
            financial_year: '2024-25',
            gross_income: 120000,
            deductions: 15000,
            taxable_income: 105000,
            tax_liability: 15000,
            tax_saved: 5000
          }
        ]);
        
        setTaxSavingTips([
          {
            id: 1,
            tip_title: 'Maximize 80C Deductions',
            tip_description: 'Invest in ELSS funds up to ₹1.5 lakh to save tax',
            category: '80C',
            potential_savings: 15000,
            is_applicable: true,
            is_implemented: false
          },
          {
            id: 2,
            tip_title: 'HRA Optimization',
            tip_description: 'Optimize HRA claims with proper documentation',
            category: 'HRA',
            potential_savings: 8000,
            is_applicable: true,
            is_implemented: true
          }
        ]);
        
      } catch (error) {
        console.error('Error loading data:', error);
        setError('Failed to load dashboard data. You can still use the dashboard with limited features.');
        // Set empty arrays to prevent infinite loading
        setIncomeEntries([]);
        setGoals([]);
        setExpenses([]);
        setStockHoldings([]);
        setWatchlist([]);
      } finally {
        clearTimeout(maxLoadingTimeout);
        setLoading(false);
      }
    };

    loadData();

    // Cleanup on unmount
    return () => {
      clearTimeout(maxLoadingTimeout);
    };
  }, [currentUser]);

  // Calculate totals
  const totalIncome = incomeEntries.reduce((sum, entry) => sum + (Number(entry.amount) || 0), 0);
  const totalExpenses = expenses.reduce((sum, expense) => sum + (Number(expense.amount) || 0), 0);
  const totalPortfolio = stockHoldings.reduce((sum, holding) => {
    const currentValue = Number(holding.current_value) || 0;
    const totalInvestment = Number(holding.total_investment) || 0;
    const holdingValue = currentValue || totalInvestment || 0;
    return sum + holdingValue;
  }, 0);
  const totalGoals = goals.reduce((sum, goal) => sum + (Number(goal.target_amount) || 0), 0);
  const completedGoals = goals.filter(goal => goal.is_completed).length;

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Handler functions
  const handleAddIncome = async (incomeEntry) => {
    try {
      const savedEntry = await incomeAPI.createIncome(incomeEntry);
      setIncomeEntries(prev => [...prev, savedEntry]);
    } catch (error) {
      console.error('Error adding income entry:', error);
      setIncomeEntries(prev => [...prev, incomeEntry]);
    }
  };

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
      setIncomeEntries(prev =>
        prev.map(entry =>
          entry.id === incomeId ? { ...updatedEntry, id: incomeId } : entry
        )
      );
    }
  };

  const handleDeleteIncome = async (incomeId) => {
    try {
      await incomeAPI.deleteIncome(incomeId);
      setIncomeEntries(prev => prev.filter(entry => entry.id !== incomeId));
    } catch (error) {
      console.error('Error deleting income entry:', error);
      setIncomeEntries(prev => prev.filter(entry => entry.id !== incomeId));
    }
  };

  const handleAddGoal = async (goal) => {
    try {
      const savedGoal = await goalsAPI.createGoal(goal);
      setGoals(prev => [...prev, savedGoal]);
    } catch (error) {
      console.error('Error adding goal:', error);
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
      setGoals(prev => prev.filter(goal => goal.id !== goalId));
    }
  };

  const handleAddExpense = async (expense) => {
    try {
      const savedExpense = await expensesAPI.createExpense(expense);
      setExpenses(prev => [...prev, savedExpense]);
    } catch (error) {
      console.error('Error adding expense:', error);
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
      setExpenses(prev => prev.filter(expense => expense.id !== expenseId));
    }
  };

  const handleAddHolding = async (holding) => {
    try {
      const savedHolding = await stocksAPI.addHolding(holding);
      setStockHoldings(prev => [...prev, savedHolding]);
    } catch (error) {
      console.error('Error adding holding:', error);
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
      setStockHoldings(prev => prev.filter(holding => holding.id !== holdingId));
    }
  };

  const handleAddToWatchlist = async (watchlistItem) => {
    try {
      const savedItem = await stocksAPI.addToWatchlist(watchlistItem);
      setWatchlist(prev => [...prev, savedItem]);
    } catch (error) {
      console.error('Error adding to watchlist:', error);
      setWatchlist(prev => [...prev, watchlistItem]);
    }
  };

  const handleRemoveFromWatchlist = async (itemId) => {
    try {
      await stocksAPI.removeFromWatchlist(itemId);
      setWatchlist(prev => prev.filter(item => item.id !== itemId));
    } catch (error) {
      console.error('Error removing from watchlist:', error);
      setWatchlist(prev => prev.filter(item => item.id !== itemId));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background-primary flex items-center justify-center">
        <div className="text-center wealth-animate-fade-in">
          <div className="w-20 h-20 wealth-gradient-primary rounded-3xl flex items-center justify-center mb-6 mx-auto shadow-xl animate-pulse">
            <Briefcase className="w-10 h-10 text-white" />
          </div>
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-200 border-t-primary-600 mx-auto mb-6"></div>
          <ThemedText variant="body" className="text-text-secondary font-medium">Loading your professional dashboard...</ThemedText>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Error Message Banner */}
      {error && (
        <div className="bg-yellow-50 border-b border-yellow-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Shield className="h-5 w-5 text-yellow-600" />
                <p className="text-sm text-yellow-800">{error}</p>
              </div>
              <button
                onClick={() => setError(null)}
                className="text-yellow-600 hover:text-yellow-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="bg-background-secondary/90 backdrop-blur-md border-b border-primary-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-18">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 wealth-gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
                <Briefcase className="w-7 h-7 text-white" />
              </div>
              <ThemedText variant="h4" className="font-secondary font-bold text-primary-600">
                WealthSage
                </ThemedText>
            </div>

            <div className="flex items-center space-x-4">
              <LanguageToggle />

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
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-border-primary py-2 z-50"
                  >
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
                  </motion.div>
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
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8 }}
                  className="text-center lg:text-left"
                >
                  <div className="inline-flex items-center justify-center w-24 h-24 wealth-gradient-primary rounded-3xl mb-8 shadow-2xl transform hover:scale-105 transition-all duration-300">
                    <Briefcase className="w-12 h-12 text-white animate-pulse" />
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
                    {greetingInfo.gesture} Your professional financial journey continues to grow.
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
                </motion.div>
              </div>

              {/* Right Column - Compact Summary */}
              <div className="lg:col-span-1 flex justify-center lg:justify-start">
                <CompactSummary
                  totalOpportunities={0}
                  savedOpportunities={memoizedSavedOpportunities}
                  totalIncome={totalIncome}
                  incomeEntries={incomeEntries}
                  totalExpenses={expenses.reduce((sum, expense) => sum + (Number(expense.amount) || 0), 0)}
                  stockHoldingsCount={stockHoldings.length}
                  onAddIncomeClick={memoizedOnAddIncomeClick}
                />
              </div>
            </div>

            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16"
            >
              {/* Primary Stat - Portfolio */}
              <div className="lg:col-span-2">
                <ThemedCard className="wealth-gradient-primary rounded-3xl p-8 text-white shadow-2xl transform hover:scale-105 transition-all duration-300 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-12 -mb-12"></div>
                  <div className="relative">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <p className="text-white/80 text-sm font-medium mb-2">Total Portfolio Value</p>
                        <p className="text-4xl font-bold">${(totalPortfolio || 0).toLocaleString()}</p>
                        <p className="text-white/70 text-sm mt-2">+8.5% from last month</p>
                      </div>
                      <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm">
                        <TrendingUp className="h-8 w-8 text-white" />
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <ThemedButton
                        variant="ghost"
                        size="sm"
                        onClick={() => setActiveSection('stocks')}
                        className="bg-white/20 hover:bg-white/30 text-white border-white/30 px-6 py-3 backdrop-blur-sm transform hover:scale-105 transition-all duration-200"
                      >
                        <span className="text-sm font-bold">📈 Manage Portfolio</span>
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </ThemedButton>
                      <div className="text-xs text-white/70">
                        {stockHoldings.length} holdings
                      </div>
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
                      <ThemedText variant="h3" className="text-2xl font-bold">{completedGoals}/{goals.length}</ThemedText>
                      <ThemedText variant="small" className="text-text-tertiary">Goals Completed</ThemedText>
                    </div>
                  </div>
                  <div className="w-full bg-primary-100 rounded-full h-2">
                    <div className="bg-primary-600 h-2 rounded-full transition-all duration-500" style={{ width: goals.length > 0 ? `${(completedGoals/goals.length) * 100}%` : '0%' }}></div>
                  </div>
                </ThemedCard>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Navigation Tabs */}
        <section className="px-4 sm:px-6 lg:px-8 py-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-8">
              <button
                onClick={() => setActiveSection('overview')}
                className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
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
                className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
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
                className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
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
                className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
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
                className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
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
                onClick={() => setActiveSection('tax')}
                className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeSection === 'tax'
                    ? 'bg-white text-purple-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Calculator className="h-4 w-4 inline mr-2" />
                Tax Planning
              </button>
            </div>
          </div>
        </section>

        {/* Main Dashboard Sections */}
        <section className="px-4 sm:px-6 lg:px-8 pb-16">
          <div className="max-w-7xl mx-auto">
            {/* Conditional Content Based on Active Section */}
            {activeSection === 'overview' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="space-y-16"
              >
                {/* Quick Stats Overview */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <ThemedCard className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <ThemedText variant="small" className="text-green-600 mb-1">Total Income</ThemedText>
                        <ThemedText variant="h4" className="font-bold text-green-800">
                          ${totalIncome.toLocaleString()}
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
                          ${expenses.reduce((sum, expense) => {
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
                        <ThemedText variant="small" className="text-purple-600 mb-1">Portfolio Value</ThemedText>
                        <ThemedText variant="h4" className="font-bold text-purple-800">
                          ${(totalPortfolio || 0).toLocaleString()}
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
                          <ThemedText variant="h5" className="font-bold text-green-600">${entry.amount.toLocaleString()}</ThemedText>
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
                          <ThemedText variant="h5" className="font-bold text-red-600">${expense.amount.toLocaleString()}</ThemedText>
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
              </motion.div>
            )}

            {activeSection === 'income' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
              >
                <IncomeManagement
                  onAddIncome={handleAddIncome}
                  onEditIncome={handleEditIncome}
                  onDeleteIncome={handleDeleteIncome}
                  totalIncome={totalIncome}
                  incomeEntries={incomeEntries}
                />
              </motion.div>
            )}

            {activeSection === 'goals' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
              >
                <GoalsManagement
                  onAddGoal={handleAddGoal}
                  onEditGoal={handleEditGoal}
                  onDeleteGoal={handleDeleteGoal}
                  goals={goals}
                />
              </motion.div>
            )}

            {activeSection === 'expenses' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
              >
                <ExpensesManagement
                  onAddExpense={handleAddExpense}
                  onEditExpense={handleEditExpense}
                  onDeleteExpense={handleDeleteExpense}
                  expenses={expenses}
                />
              </motion.div>
            )}

            {activeSection === 'stocks' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
              >
                <StockTracking
                  onAddHolding={handleAddHolding}
                  onEditHolding={handleEditHolding}
                  onDeleteHolding={handleDeleteHolding}
                  onAddToWatchlist={handleAddToWatchlist}
                  onRemoveFromWatchlist={handleRemoveFromWatchlist}
                  holdings={stockHoldings}
                  watchlist={watchlist}
                />
              </motion.div>
            )}

            {activeSection === 'tax' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
              >
                <TaxCalculator />
              </motion.div>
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

export default ProfessionalDashboard; 