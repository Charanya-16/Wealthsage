import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, useInView } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  Users, DollarSign, Heart, Shield, Calendar, Target, TrendingUp, CreditCard, Receipt,
  Settings, LogOut, Plus, ArrowRight, Home, Pill, BookOpen, Bell, ChevronDown, User,
  Sparkles, Award, Star, Building2, HandHeart, Briefcase, ChevronRight, PiggyBank,
  FileText, Calculator, Lightbulb, Clock, AlertCircle, CheckCircle, XCircle, PieChart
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
import ExpenseForecast from '../components/MLInsights/ExpenseForecast';
import AnomalyAlerts from '../components/MLInsights/AnomalyAlerts';
import BudgetRecommendations from '../components/MLInsights/BudgetRecommendations';
import incomeAPI from '../services/incomeAPI';
import goalsAPI from '../services/goalsAPI';
import expensesAPI from '../services/expensesAPI';
import stocksAPI from '../services/stocksAPI';
import api from '../services/api';
import '../styles/greeting.css';

const ElderlyDashboard = () => {
  const { currentUser, userProfile, logout } = useAuth();
  const { currentLanguage, t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const heroRef = useRef(null);
  const dropdownRef = useRef(null);

  // State for all features
  const [incomeEntries, setIncomeEntries] = useState([]);
  const [goals, setGoals] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [stockHoldings, setStockHoldings] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [savingsSuggestions, setSavingsSuggestions] = useState([]);
  const [healthcareSchedule, setHealthcareSchedule] = useState([]);
  const [insuranceCoverage, setInsuranceCoverage] = useState([]);
  const [legacyPlanning, setLegacyPlanning] = useState([]);
  const [activeSection, setActiveSection] = useState('overview');
  const isHeroInView = useInView(heroRef, { once: true });

  // State for AI-powered savings tips
  const [savingsQuestion, setSavingsQuestion] = useState('');
  const [savingsAnswer, setSavingsAnswer] = useState('');
  const [isLoadingSavingsTips, setIsLoadingSavingsTips] = useState(false);

  // Memoized values for CompactSummary component
  const savedOpportunitiesSet = useMemo(() => new Set(), []);
  const handleAddIncomeClick = useMemo(() => () => setActiveSection('income'), []);

  // Get greeting and user info using utility functions
  const greetingInfo = getFullGreetingMessage(userProfile, currentUser, currentLanguage);
  const userInfo = getUserDisplayName(userProfile, currentUser);

  // Update time every minute
  useEffect(() => {
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(timeInterval);
  }, []);

  // Load data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        // Load all data in parallel
        const [incomeData, goalsData, expensesData, holdingsData, watchlistData] = await Promise.allSettled([
          incomeAPI.getIncomeEntries(),
          goalsAPI.getGoals(),
          expensesAPI.getExpenses(),
          stocksAPI.getHoldings(),
          stocksAPI.getWatchlist()
        ]);

        // Set data with fallback to empty arrays
        setIncomeEntries(incomeData.status === 'fulfilled' ? incomeData.value : []);
        setGoals(goalsData.status === 'fulfilled' ? goalsData.value : []);
        setExpenses(expensesData.status === 'fulfilled' ? expensesData.value : []);
        setStockHoldings(holdingsData.status === 'fulfilled' ? holdingsData.value : []);
        setWatchlist(watchlistData.status === 'fulfilled' ? watchlistData.value : []);

        // Load elderly-specific data (mock for now)
        setSavingsSuggestions([
          {
            id: 1,
            suggestion_title: 'Medicare Supplement Review',
            suggestion_description: 'Review your Medicare supplement plan annually to ensure optimal coverage',
            category: 'healthcare',
            priority: 'high',
            is_implemented: false
          },
          {
            id: 2,
            suggestion_title: 'Emergency Fund Optimization',
            suggestion_description: 'Keep 6-12 months of expenses in easily accessible accounts',
            category: 'savings',
            priority: 'high',
            is_implemented: true
          },
          {
            id: 3,
            suggestion_title: 'Estate Planning Update',
            suggestion_description: 'Review and update your will and power of attorney documents',
            category: 'legacy',
            priority: 'medium',
            is_implemented: false
          }
        ]);

        setHealthcareSchedule([
          {
            id: 1,
            appointment: 'Annual Physical',
            date: '2024-12-15',
            doctor: 'Dr. Smith',
            status: 'scheduled',
            type: 'preventive'
          },
          {
            id: 2,
            appointment: 'Dental Checkup',
            date: '2024-12-20',
            doctor: 'Dr. Johnson',
            status: 'scheduled',
            type: 'preventive'
          },
          {
            id: 3,
            appointment: 'Eye Exam',
            date: '2025-01-05',
            doctor: 'Dr. Williams',
            status: 'pending',
            type: 'preventive'
          }
        ]);

        setInsuranceCoverage([
          {
            id: 1,
            type: 'Medicare',
            status: 'active',
            coverage_amount: '100%',
            monthly_premium: 0,
            next_renewal: '2025-01-01'
          },
          {
            id: 2,
            type: 'Medigap',
            status: 'active',
            coverage_amount: '80%',
            monthly_premium: 150,
            next_renewal: '2025-01-01'
          },
          {
            id: 3,
            type: 'Long-term Care',
            status: 'active',
            coverage_amount: '90%',
            monthly_premium: 200,
            next_renewal: '2025-06-01'
          }
        ]);

        setLegacyPlanning([
          {
            id: 1,
            document_type: 'Will',
            last_updated: '2024-06-15',
            status: 'current',
            next_review: '2025-06-15'
          },
          {
            id: 2,
            document_type: 'Power of Attorney',
            last_updated: '2024-06-15',
            status: 'current',
            next_review: '2025-06-15'
          },
          {
            id: 3,
            document_type: 'Healthcare Directive',
            last_updated: '2024-06-15',
            status: 'current',
            next_review: '2025-06-15'
          }
        ]);

      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [currentUser]);

  // Calculate totals
  const totalIncome = incomeEntries.reduce((sum, entry) => sum + entry.amount, 0);
  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const totalPortfolio = stockHoldings.reduce((sum, holding) => {
    const currentValue = Number(holding.current_value) || 0;
    const totalInvestment = Number(holding.total_investment) || 0;
    const holdingValue = currentValue || totalInvestment || 0;
    return sum + holdingValue;
  }, 0);
  const totalGoals = goals.reduce((sum, goal) => sum + goal.target_amount, 0);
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

  // Handler functions for CRUD operations
  const handleAddIncome = async (incomeEntry) => {
    try {
      const newEntry = await incomeAPI.createIncome(incomeEntry);
      setIncomeEntries(prev => [...prev, newEntry]);
    } catch (error) {
      console.error('Error adding income:', error);
    }
  };

  const handleEditIncome = async (incomeId, updatedEntry) => {
    try {
      const updated = await incomeAPI.updateIncome(incomeId, updatedEntry);
      setIncomeEntries(prev => prev.map(entry => entry.id === incomeId ? updated : entry));
    } catch (error) {
      console.error('Error updating income:', error);
    }
  };

  const handleDeleteIncome = async (incomeId) => {
    try {
      await incomeAPI.deleteIncome(incomeId);
      setIncomeEntries(prev => prev.filter(entry => entry.id !== incomeId));
    } catch (error) {
      console.error('Error deleting income:', error);
    }
  };

  const handleAddGoal = async (goal) => {
    try {
      const newGoal = await goalsAPI.createGoal(goal);
      setGoals(prev => [...prev, newGoal]);
    } catch (error) {
      console.error('Error adding goal:', error);
    }
  };

  const handleEditGoal = async (goalId, updatedGoal) => {
    try {
      const updated = await goalsAPI.updateGoal(goalId, updatedGoal);
      setGoals(prev => prev.map(goal => goal.id === goalId ? updated : goal));
    } catch (error) {
      console.error('Error updating goal:', error);
    }
  };

  const handleDeleteGoal = async (goalId) => {
    try {
      await goalsAPI.deleteGoal(goalId);
      setGoals(prev => prev.filter(goal => goal.id !== goalId));
    } catch (error) {
      console.error('Error deleting goal:', error);
    }
  };

  const handleAddExpense = async (expense) => {
    try {
      const newExpense = await expensesAPI.createExpense(expense);
      setExpenses(prev => [...prev, newExpense]);
    } catch (error) {
      console.error('Error adding expense:', error);
    }
  };

  const handleEditExpense = async (expenseId, updatedExpense) => {
    try {
      const updated = await expensesAPI.updateExpense(expenseId, updatedExpense);
      setExpenses(prev => prev.map(expense => expense.id === expenseId ? updated : expense));
    } catch (error) {
      console.error('Error updating expense:', error);
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    try {
      await expensesAPI.deleteExpense(expenseId);
      setExpenses(prev => prev.filter(expense => expense.id !== expenseId));
    } catch (error) {
      console.error('Error deleting expense:', error);
    }
  };

  const handleAddHolding = async (holding) => {
    try {
      const newHolding = await stocksAPI.addHolding(holding);
      setStockHoldings(prev => [...prev, newHolding]);
    } catch (error) {
      console.error('Error adding holding:', error);
    }
  };

  const handleEditHolding = async (holdingId, updatedHolding) => {
    try {
      const updated = await stocksAPI.updateHolding(holdingId, updatedHolding);
      setStockHoldings(prev => prev.map(holding => holding.id === holdingId ? updated : holding));
    } catch (error) {
      console.error('Error updating holding:', error);
    }
  };

  const handleDeleteHolding = async (holdingId) => {
    try {
      await stocksAPI.deleteHolding(holdingId);
      setStockHoldings(prev => prev.filter(holding => holding.id !== holdingId));
    } catch (error) {
      console.error('Error deleting holding:', error);
    }
  };

  const handleAddToWatchlist = async (watchlistItem) => {
    try {
      const newItem = await stocksAPI.addToWatchlist(watchlistItem);
      setWatchlist(prev => [...prev, newItem]);
    } catch (error) {
      console.error('Error adding to watchlist:', error);
    }
  };

  const handleRemoveFromWatchlist = async (itemId) => {
    try {
      await stocksAPI.removeFromWatchlist(itemId);
      setWatchlist(prev => prev.filter(item => item.id !== itemId));
    } catch (error) {
      console.error('Error removing from watchlist:', error);
    }
  };

  const handleGetSavingsTips = async () => {
    if (!savingsQuestion.trim()) return;
    
    setIsLoadingSavingsTips(true);
    try {
      // Get minimal financial context
      const totalIncome = incomeEntries.reduce((sum, entry) => sum + entry.amount, 0);
      const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
      
      // Only send summary, not all entries
      const financialContext = {
        totalIncome,
        totalExpenses,
        numberOfIncomeSources: incomeEntries.length,
        numberOfExpenses: expenses.length
      };

      const response = await api.post('/chatbot', {
        message: savingsQuestion,
        userRole: 'elderly',
        conversationHistory: [],
        financialContext
      });

      setSavingsAnswer(response.data.response);
    } catch (error) {
      console.error('Error getting savings tips:', error);
      setSavingsAnswer('Sorry, I encountered an error. Please try again.');
    } finally {
      setIsLoadingSavingsTips(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background-primary flex items-center justify-center">
        <div className="text-center wealth-animate-fade-in">
          <div className="w-20 h-20 wealth-gradient-primary rounded-3xl flex items-center justify-center mb-6 mx-auto shadow-xl animate-pulse">
            <Users className="w-10 h-10 text-white" />
          </div>
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-200 border-t-primary-600 mx-auto mb-6"></div>
          <ThemedText variant="body" className="text-text-secondary font-medium">Loading your senior dashboard...</ThemedText>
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
                <Users className="w-7 h-7 text-white" />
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
        {/* Senior Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-200/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-green-200/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>

        {/* Hero Section */}
        <section ref={heroRef} className="relative px-4 sm:px-6 lg:px-8 pt-8 pb-12">
          <div className="max-w-7xl mx-auto">
            {/* Hero Content - Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
              {/* Left Column - Greeting */}
              <div className="lg:col-span-2">
                <motion.div
                  initial={{ opacity: 1, y: 0 }}
                  animate={isHeroInView ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
                  transition={{ duration: 0.8 }}
                  className="text-center lg:text-left"
                >
                  <div className="inline-flex items-center justify-center w-24 h-24 wealth-gradient-primary rounded-3xl mb-8 shadow-2xl transform hover:scale-105 transition-all duration-300">
                    <Users className="w-12 h-12 text-white animate-pulse" />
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
                    {greetingInfo.gesture} Your golden years deserve golden financial planning.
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
                  savedOpportunities={savedOpportunitiesSet}
                  totalIncome={totalIncome}
                  incomeEntries={incomeEntries}
                  totalExpenses={expenses.reduce((sum, expense) => sum + (Number(expense.amount) || 0), 0)}
                  stockHoldingsCount={stockHoldings.length}
                  onAddIncomeClick={handleAddIncomeClick}
                />
            </div>
          </div>

            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 1, y: 0 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16"
            >
              {/* Primary Stat - Retirement Portfolio */}
          <div className="lg:col-span-2">
                <ThemedCard className="wealth-gradient-primary rounded-3xl p-8 text-white shadow-2xl transform hover:scale-105 transition-all duration-300 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-12 -mb-12"></div>
                  <div className="relative">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <p className="text-white/80 text-sm font-medium mb-2">Retirement Portfolio</p>
                        <p className="text-4xl font-bold">${totalPortfolio.toLocaleString()}</p>
                        <p className="text-white/70 text-sm mt-2">+2.8% from last month</p>
                      </div>
                      <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm">
                        <Shield className="h-8 w-8 text-white" />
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
                    <div className="p-3 bg-blue-100 rounded-xl">
                      <Target className="h-6 w-6 text-blue-600" />
            </div>
                    <div className="text-right">
                      <ThemedText variant="h3" className="text-2xl font-bold">{completedGoals}/{goals.length}</ThemedText>
                      <ThemedText variant="small" className="text-text-tertiary">Life Goals</ThemedText>
                    </div>
                  </div>
                  <div className="w-full bg-blue-100 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full transition-all duration-500" style={{ width: goals.length > 0 ? `${(completedGoals/goals.length) * 100}%` : '0%' }}></div>
                  </div>
                </ThemedCard>

                <ThemedCard variant="elevated" className="p-6 hover:shadow-xl transition-all duration-300">
                  <div className="flex items-center justify-between">
                    <div>
                      <ThemedText variant="small" className="font-medium text-text-secondary mb-1">Healthcare Budget</ThemedText>
                      <ThemedText variant="h3" className="text-2xl font-bold text-green-600">
                        ${expenses.filter(expense => expense.category === 'healthcare').reduce((sum, expense) => sum + expense.amount, 0).toLocaleString()}
                      </ThemedText>
                    </div>
                    <div className="p-3 bg-green-100 rounded-xl">
                      <Heart className="h-6 w-6 text-green-600" />
                    </div>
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
                Stocks
              </button>
              <button
                onClick={() => setActiveSection('savings')}
                className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeSection === 'savings'
                    ? 'bg-white text-purple-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Lightbulb className="h-4 w-4 inline mr-2" />
                Savings Tips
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
                        <ThemedText variant="small" className="text-blue-600 mb-1">Life Goals</ThemedText>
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
                          ${totalPortfolio.toLocaleString()}
                        </ThemedText>
                      </div>
                      <TrendingUp className="h-8 w-8 text-purple-500" />
                    </div>
                  </ThemedCard>
        </div>

                {/* Healthcare Schedule */}
                <ThemedCard className="p-6">
                  <ThemedText variant="h3" className="font-bold text-gray-800 mb-6">Upcoming Healthcare Appointments</ThemedText>
            <div className="space-y-4">
                    {healthcareSchedule.map((appointment) => (
                      <div key={appointment.id} className="p-4 border rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="p-3 bg-blue-100 rounded-xl">
                              <Calendar className="h-6 w-6 text-blue-600" />
              </div>
                            <div>
                              <ThemedText variant="body" className="font-semibold text-gray-900">{appointment.appointment}</ThemedText>
                              <ThemedText variant="small" className="text-gray-600">{appointment.doctor}</ThemedText>
                              <div className="flex items-center space-x-2 mt-1">
                                <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                                  {appointment.type}
                                </span>
                                <span className={`px-2 py-1 text-xs rounded-full ${
                                  appointment.status === 'scheduled' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                  {appointment.status}
                                </span>
              </div>
            </div>
          </div>
                          <div className="text-right">
                            <ThemedText variant="h5" className="font-bold text-blue-600">
                              {new Date(appointment.date).toLocaleDateString()}
                            </ThemedText>
              </div>
            </div>
          </div>
                    ))}
                  </div>
                </ThemedCard>

                {/* Insurance Coverage */}
                <ThemedCard className="p-6">
                  <ThemedText variant="h3" className="font-bold text-gray-800 mb-6">Insurance Coverage</ThemedText>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {insuranceCoverage.map((coverage) => (
                      <div key={coverage.id} className="p-4 border rounded-lg bg-gradient-to-r from-green-50 to-emerald-50">
                        <div className="flex items-center justify-between mb-2">
                          <ThemedText variant="body" className="font-semibold text-gray-900">{coverage.type}</ThemedText>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            coverage.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {coverage.status}
                          </span>
                </div>
                        <ThemedText variant="small" className="text-gray-600 mb-2">Coverage: {coverage.coverage_amount}</ThemedText>
                        <ThemedText variant="h5" className="font-bold text-green-600">
                          ${coverage.monthly_premium}/month
                        </ThemedText>
              </div>
                    ))}
                  </div>
                </ThemedCard>

                {/* Legacy Planning */}
                <ThemedCard className="p-6">
                  <ThemedText variant="h3" className="font-bold text-gray-800 mb-6">Legacy Planning</ThemedText>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {legacyPlanning.map((document) => (
                      <div key={document.id} className="p-4 border rounded-lg bg-gradient-to-r from-purple-50 to-pink-50">
                        <div className="flex items-center space-x-3 mb-3">
                          <div className="p-3 bg-purple-100 rounded-xl">
                            <FileText className="h-6 w-6 text-purple-600" />
                          </div>
                          <ThemedText variant="body" className="font-semibold text-gray-900">{document.document_type}</ThemedText>
                </div>
                        <ThemedText variant="small" className="text-gray-600 mb-2">
                          Last updated: {new Date(document.last_updated).toLocaleDateString()}
                        </ThemedText>
                        <ThemedText variant="small" className="text-purple-600 font-medium">
                          Next review: {new Date(document.next_review).toLocaleDateString()}
                        </ThemedText>
              </div>
                    ))}
                  </div>
                </ThemedCard>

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

            {activeSection === 'savings' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="space-y-8"
              >
                <ThemedCard className="p-8">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="p-3 bg-purple-100 rounded-xl">
                      <Lightbulb className="h-6 w-6 text-purple-600" />
                    </div>
                    <div>
                      <ThemedText variant="h3" className="font-bold text-gray-800">AI-Powered Savings Tips</ThemedText>
                      <ThemedText variant="small" className="text-gray-600">Get personalized savings advice based on your financial situation</ThemedText>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {/* Input Section */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Ask about your savings strategy:
                      </label>
                      <textarea
                        value={savingsQuestion}
                        onChange={(e) => setSavingsQuestion(e.target.value)}
                        placeholder="e.g., How can I maximize my retirement savings? What are good low-risk investment options for seniors? How much should I keep in emergency funds?"
                        rows={4}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none"
                      />
                      <ThemedButton
                        onClick={handleGetSavingsTips}
                        disabled={!savingsQuestion.trim() || isLoadingSavingsTips}
                        className="mt-3 bg-purple-600 hover:bg-purple-700 text-white disabled:opacity-50 disabled:cursor-not-allowed w-full"
                      >
                        {isLoadingSavingsTips ? (
                          <span className="flex items-center justify-center">
                            <Clock className="h-4 w-4 mr-2 animate-spin" />
                            Getting AI advice...
                          </span>
                        ) : (
                          'Get Personalized Savings Tips'
                        )}
                      </ThemedButton>
                    </div>

                    {/* Answer Section */}
                    {savingsAnswer && (
                      <div className="mt-6 p-6 bg-gradient-to-br from-purple-50 to-blue-50 border border-purple-200 rounded-xl">
                        <div className="flex items-center space-x-2 mb-4">
                          <Sparkles className="h-5 w-5 text-purple-600" />
                          <ThemedText variant="h4" className="font-bold text-purple-800">AI Recommendations</ThemedText>
                        </div>
                        <div className="prose max-w-none">
                          <p className="text-gray-700 whitespace-pre-wrap">{savingsAnswer}</p>
                        </div>
                        <ThemedButton
                          onClick={() => {
                            setSavingsAnswer('');
                            setSavingsQuestion('');
                          }}
                          variant="ghost"
                          size="sm"
                          className="mt-4 text-purple-600 hover:text-purple-700"
                        >
                          Ask Another Question
                        </ThemedButton>
                      </div>
                    )}

                    {/* Example Questions */}
                    <div className="mt-6">
                      <ThemedText variant="small" className="text-gray-600 mb-3 block">Try asking:</ThemedText>
                      <div className="space-y-2">
                        <button
                          onClick={() => setSavingsQuestion("How can I maximize my retirement savings with my current income?")}
                          className="text-left w-full p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors text-sm text-gray-700"
                        >
                          💰 How can I maximize my retirement savings?
                        </button>
                        <button
                          onClick={() => setSavingsQuestion("What are the best low-risk investment options for seniors?")}
                          className="text-left w-full p-3 bg-green-50 hover:bg-green-100 rounded-lg transition-colors text-sm text-gray-700"
                        >
                          🛡️ What are safe investment options for me?
                        </button>
                        <button
                          onClick={() => setSavingsQuestion("How much should I keep in my emergency fund as a retiree?")}
                          className="text-left w-full p-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors text-sm text-gray-700"
                        >
                          🏦 How much emergency fund do I need?
                        </button>
                      </div>
                    </div>
                  </div>
                </ThemedCard>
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

export default ElderlyDashboard; 