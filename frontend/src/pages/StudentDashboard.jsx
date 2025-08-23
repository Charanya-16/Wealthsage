import React, { useState, useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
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
  ChevronDown
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ThemedCard, ThemedButton, ThemedText } from '../components/ThemeProvider';
import { getFullGreetingMessage, getUserDisplayName } from '../utils/greetings';
import { themeColors } from '../utils/themeUtils';
import OpportunitiesSection from '../components/OpportunitiesSection';
import ErrorBoundary from '../components/ErrorBoundary';

const StudentDashboard = () => {
  const { currentUser, userProfile, logout } = useAuth();
  const [incomeData, setIncomeData] = useState({
    totalIncome: 0,
    monthlyIncome: 0,
    incomeTypes: []
  });
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const heroRef = useRef(null);
  const opportunitiesRef = useRef(null);
  const dropdownRef = useRef(null);
  const isHeroInView = useInView(heroRef, { once: true });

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

        // Fetch from API
        const response = await fetch('http://localhost:8000/api/opportunities/Scholarships');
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
  const greetingInfo = getFullGreetingMessage(userProfile, currentUser);
  const userInfo = getUserDisplayName(userProfile, currentUser);

  // Scroll to opportunities section
  const scrollToOpportunities = () => {
    opportunitiesRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  };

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
              <button className="relative p-2 text-text-tertiary hover:text-primary-600 transition-colors duration-200 rounded-xl hover:bg-primary-50">
                <Bell className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 block h-4 w-4 rounded-full bg-secondary-500 text-white text-xs font-bold flex items-center justify-center">
                  3
                </span>
              </button>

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
                        // Add profile navigation logic here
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
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isHeroInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.8 }}
              className="text-center mb-12"
            >
              <div className="inline-flex items-center justify-center w-24 h-24 wealth-gradient-primary rounded-3xl mb-8 shadow-2xl transform hover:scale-105 transition-all duration-300">
                <GraduationCap className="w-12 h-12 text-white animate-pulse" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold mb-6">
                <span
                  style={{
                    color: '#1f2937',
                    fontWeight: '900',
                    fontSize: 'inherit',
                    display: 'inline-block',
                    textShadow: '0 1px 2px rgba(0,0,0,0.1)'
                  }}
                  className="hover:opacity-80 transition-opacity duration-300"
                >
                  {greetingInfo.greeting}
                </span>
                <span className="text-4xl ml-3">{greetingInfo.emoji}</span>
              </h1>
              <ThemedText variant="lead" className="text-xl text-text-secondary max-w-3xl mx-auto leading-relaxed mb-4">
                {greetingInfo.gesture} Your financial journey as a student continues to grow.
              </ThemedText>
              <ThemedText variant="small" className="text-text-tertiary mb-2">
                {currentTime.toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </ThemedText>
              <p
                className="font-medium text-sm"
                style={{
                  color: '#1f2937',
                  fontWeight: '600'
                }}
              >
                Welcome back, {userInfo.fullName}! 🎓
              </p>
            </motion.div>

            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isHeroInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16"
            >
              {/* Primary Stat - Income */}
              <div className="lg:col-span-2">
                <ThemedCard className="wealth-gradient-primary rounded-3xl p-8 text-white shadow-2xl transform hover:scale-105 transition-all duration-300 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-12 -mb-12"></div>
                  <div className="relative">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <p className="text-white/80 text-sm font-medium mb-2">Total Income This Month</p>
                        <p className="text-4xl font-bold">${incomeData.monthlyIncome.toLocaleString()}</p>
                        <p className="text-white/70 text-sm mt-2">+12.5% from last month</p>
                      </div>
                      <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm">
                        <DollarSign className="h-8 w-8 text-white" />
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <ThemedButton
                        variant="ghost"
                        size="sm"
                        onClick={scrollToOpportunities}
                        className="bg-white/20 hover:bg-white/30 text-white border-white/30 px-6 py-3 backdrop-blur-sm transform hover:scale-105 transition-all duration-200"
                      >
                        <span className="text-sm font-bold">🚀 Start Only</span>
                        <ArrowUpRight className="h-4 w-4 ml-2" />
                      </ThemedButton>
                      <div className="text-xs text-white/70">
                        {incomeData.incomeTypes.length} active sources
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
                      <ThemedText variant="h3" className="text-2xl font-bold">68%</ThemedText>
                      <ThemedText variant="small" className="text-text-tertiary">Savings Goal</ThemedText>
                    </div>
                  </div>
                  <div className="w-full bg-primary-100 rounded-full h-2">
                    <div className="bg-primary-600 h-2 rounded-full transition-all duration-500" style={{ width: '68%' }}></div>
                  </div>
                </ThemedCard>

                <ThemedCard variant="elevated" className="p-6 hover:shadow-xl transition-all duration-300">
                  <div className="flex items-center justify-between">
                    <div>
                      <ThemedText variant="small" className="font-medium text-text-secondary mb-1">Reward Points</ThemedText>
                      <ThemedText variant="h3" className="text-2xl font-bold text-secondary-600">1,240</ThemedText>
                    </div>
                    <div className="p-3 bg-secondary-100 rounded-xl">
                      <Award className="h-6 w-6 text-secondary-600" />
                    </div>
                  </div>
                </ThemedCard>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Main Dashboard Sections */}
        <section className="px-4 sm:px-6 lg:px-8 pb-16">
          <div className="max-w-7xl mx-auto">
            {/* Income Sources Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="mb-16"
            >
              <div className="flex items-center justify-between mb-8">
                <ThemedText variant="h2" className="text-3xl font-bold">💰 Income Sources</ThemedText>
                <ThemedButton
                  variant="primary"
                  size="md"
                  className="px-6 py-3 font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  <span>Add Source</span>
                </ThemedButton>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {incomeData.incomeTypes.map((source, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: index * 0.1 }}
                    viewport={{ once: true }}
                    className="bg-background-secondary/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-primary-100 hover:shadow-xl transition-all duration-300 group cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-3 bg-secondary-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                        <DollarSign className="h-6 w-6 text-secondary-600" />
                      </div>
                      <ChevronRight className="h-5 w-5 text-text-tertiary group-hover:translate-x-1 transition-transform duration-300" />
                    </div>
                    <ThemedText variant="h4" className="text-lg font-bold mb-2">{source.title}</ThemedText>
                    <ThemedText variant="h3" className="text-2xl font-bold text-secondary-600 mb-2">{source.amount}</ThemedText>
                    <ThemedText variant="small" className="text-text-secondary capitalize">{source.type}</ThemedText>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Creative Layout Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
              {/* Savings Goal Tracker */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="wealth-gradient-primary rounded-3xl p-8 text-white relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20"></div>
                <div className="relative">
                  <div className="flex items-center space-x-3 mb-6">
                    <Target className="h-8 w-8 text-white" />
                    <h3 className="text-2xl font-bold">🎯 Savings Goals</h3>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-white/80">Emergency Fund</span>
                        <span className="font-bold">$2,400 / $5,000</span>
                      </div>
                      <div className="w-full bg-white/20 rounded-full h-3">
                        <div className="bg-secondary-400 h-3 rounded-full" style={{ width: '48%' }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-white/80">New Laptop</span>
                        <span className="font-bold">$800 / $1,200</span>
                      </div>
                      <div className="w-full bg-white/20 rounded-full h-3">
                        <div className="bg-secondary-500 h-3 rounded-full" style={{ width: '67%' }}></div>
                      </div>
                    </div>
                  </div>

                  <button className="mt-6 bg-white/20 hover:bg-white/30 px-4 py-2 rounded-xl transition-all duration-200 backdrop-blur-sm">
                    <span className="text-sm font-medium">Set New Goal</span>
                  </button>
                </div>
              </motion.div>

              {/* Smart Budget & Investment */}
              <div className="space-y-6">
                {/* Smart Budget */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8 }}
                  viewport={{ once: true }}
                  className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20 hover:shadow-xl transition-all duration-300"
                >
                  <div className="flex items-center space-x-3 mb-4">
                    <PieChart className="h-6 w-6 text-orange-600" />
                    <h3 className="text-xl font-bold text-gray-900">🧠 Smart Budget</h3>
                  </div>
                  <p className="text-gray-600 mb-4">AI suggests saving 20% more on dining out this month.</p>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-gray-900">$1,850</span>
                    <span className="text-sm text-secondary-600 font-medium">↓ $200 saved</span>
                  </div>
                </motion.div>

                {/* Investment Placeholder */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: 0.1 }}
                  viewport={{ once: true }}
                  className="wealth-gradient-secondary rounded-2xl p-6 text-white relative overflow-hidden"
                >
                  <div className="absolute bottom-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-12 -mb-12"></div>
                  <div className="relative">
                    <div className="flex items-center space-x-3 mb-4">
                      <TrendingUp className="h-6 w-6 text-white" />
                      <h3 className="text-xl font-bold">📈 Investments</h3>
                    </div>
                    <p className="text-white/80 mb-4">Start your investment journey with as little as $25.</p>
                    <div className="bg-white/20 backdrop-blur-sm rounded-xl p-3 text-center">
                      <span className="text-sm font-medium">Coming Soon</span>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Bottom Section - Quick Actions & Tips */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Quick Actions */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="wealth-gradient-primary rounded-2xl p-6 text-white"
              >
                <h3 className="text-lg font-bold mb-4">⚡ Quick Actions</h3>
                <div className="space-y-3">
                  <button className="w-full flex items-center space-x-3 p-3 bg-white/20 rounded-xl hover:bg-white/30 transition-all duration-200 backdrop-blur-sm">
                    <Plus className="h-5 w-5" />
                    <span className="text-sm font-medium">Add Income Source</span>
                  </button>
                  <button className="w-full flex items-center space-x-3 p-3 bg-white/20 rounded-xl hover:bg-white/30 transition-all duration-200 backdrop-blur-sm">
                    <Target className="h-5 w-5" />
                    <span className="text-sm font-medium">Set New Goal</span>
                  </button>
                  <button className="w-full flex items-center space-x-3 p-3 bg-white/20 rounded-xl hover:bg-white/30 transition-all duration-200 backdrop-blur-sm">
                    <BookOpen className="h-5 w-5" />
                    <span className="text-sm font-medium">Financial Tips</span>
                  </button>
                </div>
              </motion.div>

              {/* Financial Tip */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.1 }}
                viewport={{ once: true }}
                className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-200"
              >
                <div className="flex items-center space-x-2 mb-3">
                  <div className="p-2 bg-emerald-100 rounded-lg">
                    <Zap className="h-4 w-4 text-emerald-600" />
                  </div>
                  <h3 className="font-bold text-emerald-900">💡 Today's Tip</h3>
                </div>
                <p className="text-emerald-800 text-sm leading-relaxed">
                  Start investing early! Even $25/month can grow to thousands over time thanks to compound interest.
                  Your future self will thank you.
                </p>
              </motion.div>

              {/* Community Stats */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                viewport={{ once: true }}
                className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20"
              >
                <div className="flex items-center space-x-2 mb-4">
                  <Users className="h-5 w-5 text-primary-600" />
                  <h3 className="font-bold text-gray-900">👥 Community</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Active Students</span>
                    <span className="font-semibold text-gray-900">12,847</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Total Earned</span>
                    <span className="font-semibold text-secondary-600">$2.4M</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Opportunities</span>
                    <span className="font-semibold text-primary-600">1,234</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Opportunities Section */}
        <section ref={opportunitiesRef} className="relative px-4 sm:px-6 lg:px-8 py-12">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <ErrorBoundary>
                <OpportunitiesSection />
              </ErrorBoundary>
            </motion.div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default StudentDashboard;
