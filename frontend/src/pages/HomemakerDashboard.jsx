import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, useInView } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  Home,
  DollarSign,
  PiggyBank,
  ShoppingCart,
  Calendar,
  Users,
  Target,
  TrendingUp,
  CreditCard,
  Receipt,
  Settings,
  LogOut,
  Plus,
  ArrowRight,
  Heart,
  Bell,
  ChevronDown,
  User,
  Sparkles,
  Award,
  Star,
  Building2,
  HandHeart,
  Briefcase,
  ChevronRight,
  PieChart,
  Edit3,
  Trash2,
  X,
  Save
} from 'lucide-react';
import { ThemedCard, ThemedButton, ThemedText } from '../components/ThemeProvider';
import { getFullGreetingMessage, getUserDisplayName } from '../utils/greetings';
import { themeColors } from '../utils/themeUtils';
import LanguageToggle from '../components/LanguageToggle';
import IncomeManagement from '../components/IncomeManagement';
import GoalsManagement from '../components/GoalsManagement';
import ExpensesManagement from '../components/ExpensesManagement';
import CompactSummary from '../components/CompactSummary';
import Footer from '../components/Footer';
import Chatbot from '../components/Chatbot';
import ExpenseForecast from '../components/MLInsights/ExpenseForecast';
import AnomalyAlerts from '../components/MLInsights/AnomalyAlerts';
import BudgetRecommendations from '../components/MLInsights/BudgetRecommendations';
import incomeAPI from '../services/incomeAPI';
import goalsAPI from '../services/goalsAPI';
import expensesAPI from '../services/expensesAPI';
import specialIncomeAPI from '../services/specialIncomeAPI';
import '../styles/greeting.css';

const HomemakerDashboard = () => {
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
  const [specialIncomeSources, setSpecialIncomeSources] = useState([]);
  const [activeSection, setActiveSection] = useState('overview');
  const isHeroInView = useInView(heroRef, { once: true });

  // State for special income form
  const [showSpecialIncomeForm, setShowSpecialIncomeForm] = useState(false);
  const [editingSpecialIncome, setEditingSpecialIncome] = useState(null);
  const [specialIncomeFormData, setSpecialIncomeFormData] = useState({
    source_name: '',
    source_type: 'DWCRA',
    amount: '',
    frequency: 'monthly',
    description: '',
    status: 'active'
  });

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
        const [incomeData, goalsData, expensesData, specialIncomeData] = await Promise.allSettled([
          incomeAPI.getIncomeEntries(),
          goalsAPI.getGoals(),
          expensesAPI.getExpenses(),
          specialIncomeAPI.getSpecialIncomeSources()
        ]);

        // Set data with fallback to empty arrays
        setIncomeEntries(incomeData.status === 'fulfilled' ? incomeData.value : []);
        setGoals(goalsData.status === 'fulfilled' ? goalsData.value : []);
        setExpenses(expensesData.status === 'fulfilled' ? expensesData.value : []);
        setSpecialIncomeSources(specialIncomeData.status === 'fulfilled' ? specialIncomeData.value : []);
        
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [currentUser]);

  // Calculate totals
  const totalIncome = incomeEntries.reduce((sum, entry) => sum + (Number(entry.amount) || 0), 0);
  const totalSpecialIncome = specialIncomeSources.reduce((sum, source) => sum + (Number(source.amount) || 0), 0);
  const totalExpenses = expenses.reduce((sum, expense) => sum + (Number(expense.amount) || 0), 0);
  const totalGoals = goals.reduce((sum, goal) => sum + (Number(goal.target_amount) || 0), 0);
  const completedGoals = goals.filter(goal => {
    const isCompleted = goal.isCompleted ?? goal.is_completed;
    return isCompleted === true || isCompleted === 1;
  }).length;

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

  const handleAddSpecialIncome = () => {
    setShowSpecialIncomeForm(true);
    setEditingSpecialIncome(null);
    setSpecialIncomeFormData({
      source_name: '',
      source_type: 'DWCRA',
      amount: '',
      frequency: 'monthly',
      description: '',
      status: 'active'
    });
  };

  const handleEditSpecialIncome = (income) => {
    setShowSpecialIncomeForm(true);
    setEditingSpecialIncome(income);
    setSpecialIncomeFormData({
      source_name: income.source_name || '',
      source_type: income.source_type || 'DWCRA',
      amount: income.amount || '',
      frequency: income.frequency || 'monthly',
      description: income.description || '',
      status: income.status || 'active'
    });
  };

  const handleSubmitSpecialIncome = (e) => {
    e.preventDefault();
    const incomeData = {
      ...specialIncomeFormData,
      amount: parseFloat(specialIncomeFormData.amount)
    };

    if (editingSpecialIncome) {
      handleUpdateSpecialIncome(editingSpecialIncome.id, incomeData);
    } else {
      handleCreateSpecialIncome(incomeData);
    }

    setShowSpecialIncomeForm(false);
    setEditingSpecialIncome(null);
    setSpecialIncomeFormData({
      source_name: '',
      source_type: 'DWCRA',
      amount: '',
      frequency: 'monthly',
      description: '',
      status: 'active'
    });
  };

  const handleCreateSpecialIncome = async (incomeData) => {
    try {
      // Get userId and ensure it's a string
      const userIdRaw = currentUser?.uid || currentUser?.id || currentUser?.userId || userProfile?.user_id || userProfile?.id || 'demo-user';
      const userId = String(userIdRaw);
      
      const newIncome = {
        ...incomeData,
        userId
      };
      const savedIncome = await specialIncomeAPI.createSpecialIncome(newIncome);
      setSpecialIncomeSources(prev => [...prev, savedIncome]);
    } catch (error) {
      console.error('Error creating special income source:', error);
    }
  };

  const handleUpdateSpecialIncome = async (incomeId, updatedIncome) => {
    try {
      // Get userId and ensure it's a string
      const userIdRaw = currentUser?.uid || currentUser?.id || currentUser?.userId || userProfile?.user_id || userProfile?.id || 'demo-user';
      const userId = String(userIdRaw);
      
      const incomeData = {
        ...updatedIncome,
        userId
      };
      const savedIncome = await specialIncomeAPI.updateSpecialIncome(incomeId, incomeData);
      setSpecialIncomeSources(prev =>
        prev.map(income => income.id === incomeId ? savedIncome : income)
      );
    } catch (error) {
      console.error('Error updating special income source:', error);
    }
  };

  const handleDeleteSpecialIncome = async (incomeId) => {
    if (window.confirm('Are you sure you want to delete this special income source?')) {
      try {
        // Get userId and ensure it's a string
        const userIdRaw = currentUser?.uid || currentUser?.id || currentUser?.userId || userProfile?.user_id || userProfile?.id || 'demo-user';
        const userId = String(userIdRaw);
        
        await specialIncomeAPI.deleteSpecialIncome(incomeId, userId);
        setSpecialIncomeSources(prev => prev.filter(income => income.id !== incomeId));
      } catch (error) {
        console.error('Error deleting special income source:', error);
      }
    }
  };

  const handleSpecialIncomeInputChange = (field, value) => {
    setSpecialIncomeFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background-primary flex items-center justify-center">
        <div className="text-center wealth-animate-fade-in">
          <div className="w-20 h-20 wealth-gradient-primary rounded-3xl flex items-center justify-center mb-6 mx-auto shadow-xl animate-pulse">
            <Home className="w-10 h-10 text-white" />
          </div>
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-200 border-t-primary-600 mx-auto mb-6"></div>
          <ThemedText variant="body" className="text-text-secondary font-medium">Loading your family dashboard...</ThemedText>
        </div>
      </div>
    );
  }

  const stats = [
    {
      title: 'Monthly Budget',
      value: '$3,200',
      change: 'On Track',
      changeType: 'positive',
      icon: DollarSign
    },
    {
      title: 'Family Savings',
      value: '$12,450',
      change: '+8.3%',
      changeType: 'positive',
      icon: PiggyBank
    },
    {
      title: 'Grocery Spending',
      value: '$450',
      change: '-12%',
      changeType: 'positive',
      icon: ShoppingCart
    },
    {
      title: 'Emergency Fund',
      value: '$8,000',
      change: 'Goal Met',
      changeType: 'positive',
      icon: Heart
    }
  ];

  const quickActions = [
    { title: 'Add Expense', icon: Plus, color: 'secondary' },
    { title: 'Set Savings Goal', icon: Target, color: 'primary' },
    { title: 'Plan Meals', icon: Calendar, color: 'secondary' },
    { title: 'Family Budget', icon: Users, color: 'primary' }
  ];

  const recentExpenses = [
    { category: 'Groceries', amount: '$85.50', description: 'Weekly groceries', date: 'Today' },
    { category: 'Utilities', amount: '$120.00', description: 'Electricity bill', date: 'Yesterday' },
    { category: 'Entertainment', amount: '$45.00', description: 'Family movie night', date: '2 days ago' },
    { category: 'Healthcare', amount: '$65.00', description: 'Pharmacy visit', date: '3 days ago' }
  ];

  const savingsGoals = [
    { name: 'Family Vacation', target: '$5,000', current: '$3,200', progress: 64 },
    { name: 'Emergency Fund', target: '$10,000', current: '$8,000', progress: 80 },
    { name: 'Home Repairs', target: '$2,500', current: '$1,800', progress: 72 }
  ];

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Navigation */}
      <nav className="bg-background-secondary/90 backdrop-blur-md border-b border-primary-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-18">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 wealth-gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
                <Home className="w-7 h-7 text-white" />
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
        {/* Family Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-pink-200/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-200/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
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
                    <Home className="w-12 h-12 text-white animate-pulse" />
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
                    {greetingInfo.gesture} Your family's financial well-being is in good hands.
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
                  totalIncome={totalIncome + totalSpecialIncome}
                  incomeEntries={incomeEntries}
                  totalExpenses={totalExpenses}
                  stockHoldingsCount={0}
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
              {/* Primary Stat - Family Income */}
          <div className="lg:col-span-2">
                <ThemedCard className="wealth-gradient-secondary rounded-3xl p-8 text-white shadow-2xl transform hover:scale-105 transition-all duration-300 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-12 -mb-12"></div>
                  <div className="relative">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <p className="text-white/80 text-sm font-medium mb-2">Total Family Income</p>
                        <p className="text-4xl font-bold">₹{(totalIncome + totalSpecialIncome).toLocaleString()}</p>
                        <p className="text-white/70 text-sm mt-2">+5.2% from last month</p>
                      </div>
                      <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm">
                        <DollarSign className="h-8 w-8 text-white" />
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <ThemedButton
                        variant="ghost"
                        size="sm"
                        onClick={() => setActiveSection('income')}
                        className="bg-white/20 hover:bg-white/30 text-white border-white/30 px-6 py-3 backdrop-blur-sm transform hover:scale-105 transition-all duration-200"
                      >
                        <span className="text-sm font-bold">💰 Manage Income</span>
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </ThemedButton>
                      <div className="text-xs text-white/70">
                        {specialIncomeSources.length} special sources
              </div>
            </div>
          </div>
                </ThemedCard>
        </div>

              {/* Secondary Stats */}
              <div className="space-y-6">
                <ThemedCard variant="elevated" className="p-6 hover:shadow-xl transition-all duration-300">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-pink-100 rounded-xl">
                      <Target className="h-6 w-6 text-pink-600" />
                    </div>
                    <div className="text-right">
                      <ThemedText variant="h3" className="text-2xl font-bold">{completedGoals}/{goals.length}</ThemedText>
                      <ThemedText variant="small" className="text-text-tertiary">Family Goals</ThemedText>
                    </div>
                  </div>
                  <div className="w-full bg-pink-100 rounded-full h-2">
                    <div className="bg-pink-600 h-2 rounded-full transition-all duration-500" style={{ width: goals.length > 0 ? `${(completedGoals/goals.length) * 100}%` : '0%' }}></div>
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
                onClick={() => setActiveSection('special-income')}
                className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeSection === 'special-income'
                    ? 'bg-white text-purple-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <HandHeart className="h-4 w-4 inline mr-2" />
                Special Income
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
                          ${(totalIncome + totalSpecialIncome).toLocaleString()}
                        </ThemedText>
              </div>
                      <DollarSign className="h-8 w-8 text-green-500" />
              </div>
                  </ThemedCard>

                  <ThemedCard className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200">
              <div className="flex items-center justify-between">
                      <div>
                        <ThemedText variant="small" className="text-blue-600 mb-1">Family Goals</ThemedText>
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
                        <ThemedText variant="small" className="text-purple-600 mb-1">Special Income</ThemedText>
                        <ThemedText variant="h4" className="font-bold text-purple-800">
                          ${totalSpecialIncome.toLocaleString()}
                        </ThemedText>
            </div>
                      <HandHeart className="h-8 w-8 text-purple-500" />
          </div>
                  </ThemedCard>
                </div>

                {/* Special Income Sources */}
                <ThemedCard className="p-6">
                  <ThemedText variant="h3" className="font-bold text-gray-800 mb-6">Special Income Sources</ThemedText>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {specialIncomeSources.map((source) => (
                      <div key={source.id} className="p-4 border rounded-lg bg-gradient-to-r from-purple-50 to-pink-50">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <div className="p-2 bg-purple-100 rounded-lg">
                              {source.source_type === 'DWCRA' && <Users className="h-4 w-4 text-purple-600" />}
                              {source.source_type === 'SHG' && <HandHeart className="h-4 w-4 text-purple-600" />}
                              {source.source_type === 'small_business' && <Briefcase className="h-4 w-4 text-purple-600" />}
                            </div>
                            <ThemedText variant="body" className="font-semibold text-gray-900">{source.source_name}</ThemedText>
                          </div>
                          <span className="px-2 py-1 text-xs rounded-full bg-purple-100 text-purple-800">
                            {source.source_type}
                          </span>
                        </div>
                        <ThemedText variant="small" className="text-gray-600 mb-2">{source.description}</ThemedText>
                        <ThemedText variant="h5" className="font-bold text-purple-600">${source.amount.toLocaleString()}/{source.frequency}</ThemedText>
              </div>
                    ))}
                  </div>
                </ThemedCard>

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
                  totalIncome={totalIncome + totalSpecialIncome}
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

            {activeSection === 'special-income' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="space-y-8"
              >
                <ThemedCard className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <ThemedText variant="h3" className="font-bold text-gray-800">Special Income Sources</ThemedText>
                    <ThemedButton
                      onClick={handleAddSpecialIncome}
                      className="bg-purple-600 hover:bg-purple-700 text-white"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Source
                    </ThemedButton>
                  </div>
                  <div className="space-y-4">
                    {specialIncomeSources.map((source) => (
                      <div key={source.id} className="p-4 border rounded-lg bg-gradient-to-r from-purple-50 to-pink-50">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="p-3 bg-purple-100 rounded-xl">
                              {source.source_type === 'DWCRA' && <Users className="h-6 w-6 text-purple-600" />}
                              {source.source_type === 'SHG' && <HandHeart className="h-6 w-6 text-purple-600" />}
                              {source.source_type === 'small_business' && <Briefcase className="h-6 w-6 text-purple-600" />}
                </div>
                            <div>
                              <ThemedText variant="body" className="font-semibold text-gray-900">{source.source_name}</ThemedText>
                              <ThemedText variant="small" className="text-gray-600">{source.description}</ThemedText>
                              <div className="flex items-center space-x-4 mt-2">
                                <span className="px-2 py-1 text-xs rounded-full bg-purple-100 text-purple-800">
                                  {source.source_type}
                                </span>
                                <span className="text-sm text-gray-500">{source.frequency}</span>
              </div>
            </div>
          </div>
                          <div className="text-right flex flex-col items-end space-y-2">
                            <ThemedText variant="h4" className="font-bold text-purple-600">${source.amount.toLocaleString()}</ThemedText>
                            <ThemedText variant="small" className="text-gray-500">per {source.frequency}</ThemedText>
                            <div className="flex space-x-2 mt-2">
                              <ThemedButton
                                onClick={() => handleEditSpecialIncome(source)}
                                variant="ghost"
                                size="sm"
                                className="text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                              >
                                <Edit3 className="h-4 w-4" />
                              </ThemedButton>
                              <ThemedButton
                                onClick={() => handleDeleteSpecialIncome(source.id)}
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </ThemedButton>
                            </div>
                          </div>
        </div>
      </div>
                    ))}
                    {specialIncomeSources.length === 0 && (
                      <ThemedText variant="body" className="text-gray-500 text-center py-8">No special income sources yet</ThemedText>
                    )}
                  </div>
                </ThemedCard>

                {/* Special Income Form Modal */}
                {showSpecialIncomeForm && (
                  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                    >
                      <ThemedCard className="p-6">
                        <div className="flex items-center justify-between mb-6">
                          <ThemedText variant="h3" className="font-bold text-gray-800">
                            {editingSpecialIncome ? 'Edit Special Income Source' : 'Add Special Income Source'}
                          </ThemedText>
                          <button
                            onClick={() => setShowSpecialIncomeForm(false)}
                            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                          >
                            <X className="h-5 w-5 text-gray-600" />
                          </button>
                        </div>

                        <form onSubmit={handleSubmitSpecialIncome} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Source Name *
                              </label>
                              <input
                                type="text"
                                value={specialIncomeFormData.source_name}
                                onChange={(e) => handleSpecialIncomeInputChange('source_name', e.target.value)}
                                placeholder="e.g., DWCRA Group Savings"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                                required
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Source Type *
                              </label>
                              <select
                                value={specialIncomeFormData.source_type}
                                onChange={(e) => handleSpecialIncomeInputChange('source_type', e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                              >
                                <option value="DWCRA">DWCRA</option>
                                <option value="SHG">SHG</option>
                                <option value="small_business">Small Business</option>
                                <option value="other">Other</option>
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Amount (₹) *
                              </label>
                              <div className="relative">
                                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  value={specialIncomeFormData.amount}
                                  onChange={(e) => handleSpecialIncomeInputChange('amount', e.target.value)}
                                  placeholder="0.00"
                                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                                  required
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Frequency *
                              </label>
                              <select
                                value={specialIncomeFormData.frequency}
                                onChange={(e) => handleSpecialIncomeInputChange('frequency', e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                              >
                                <option value="daily">Daily</option>
                                <option value="weekly">Weekly</option>
                                <option value="monthly">Monthly</option>
                                <option value="quarterly">Quarterly</option>
                                <option value="yearly">Yearly</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Description
                            </label>
                            <textarea
                              value={specialIncomeFormData.description}
                              onChange={(e) => handleSpecialIncomeInputChange('description', e.target.value)}
                              placeholder="Additional details about this income source..."
                              rows={3}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none"
                            />
                          </div>

                          <div className="flex justify-end space-x-3 pt-4">
                            <ThemedButton
                              type="button"
                              variant="ghost"
                              onClick={() => setShowSpecialIncomeForm(false)}
                              className="text-gray-600 hover:text-gray-900"
                            >
                              Cancel
                            </ThemedButton>
                            <ThemedButton
                              type="submit"
                              className="bg-purple-600 hover:bg-purple-700 text-white flex items-center space-x-2"
                            >
                              <Save className="h-4 w-4" />
                              <span>{editingSpecialIncome ? 'Update' : 'Add'} Source</span>
                            </ThemedButton>
                          </div>
                        </form>
                      </ThemedCard>
                    </motion.div>
                  </div>
                )}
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

export default HomemakerDashboard; 