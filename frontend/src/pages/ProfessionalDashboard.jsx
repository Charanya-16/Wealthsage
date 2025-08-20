import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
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
  ArrowRight
} from 'lucide-react';
import { ThemedCard, ThemedButton, ThemedText } from '../components/ThemeProvider';
import { getFullGreetingMessage, getUserDisplayName } from '../utils/greetings';

const ProfessionalDashboard = () => {
  const { currentUser, userProfile, logout } = useAuth();

  // Get greeting and user info using utility functions
  const greetingInfo = getFullGreetingMessage(userProfile, currentUser);
  const userInfo = getUserDisplayName(userProfile, currentUser);
  const [activeTab, setActiveTab] = useState('overview');

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const stats = [
    {
      title: 'Total Portfolio',
      value: '$125,430',
      change: '+12.5%',
      changeType: 'positive',
      icon: TrendingUp
    },
    {
      title: 'Monthly Income',
      value: '$8,500',
      change: '+5.2%',
      changeType: 'positive',
      icon: DollarSign
    },
    {
      title: 'Investment Growth',
      value: '$23,450',
      change: '+8.7%',
      changeType: 'positive',
      icon: BarChart3
    },
    {
      title: 'Emergency Fund',
      value: '$15,000',
      change: 'On Track',
      changeType: 'neutral',
      icon: Wallet
    }
  ];

  const quickActions = [
    { title: 'Add Investment', icon: Plus, color: 'primary' },
    { title: 'Update Portfolio', icon: PieChart, color: 'secondary' },
    { title: 'Set Goals', icon: Target, color: 'primary' },
    { title: 'Schedule Review', icon: Calendar, color: 'secondary' }
  ];

  const recentTransactions = [
    { type: 'Investment', amount: '+$2,500', description: '401(k) Contribution', date: 'Today' },
    { type: 'Expense', amount: '-$150', description: 'Office Supplies', date: 'Yesterday' },
    { type: 'Income', amount: '+$8,500', description: 'Salary Deposit', date: '2 days ago' },
    { type: 'Investment', amount: '+$1,200', description: 'Stock Purchase', date: '3 days ago' }
  ];

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Header */}
      <header className="bg-background-secondary shadow-sm border-b border-primary-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 wealth-gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
                <Building2 className="w-7 h-7 text-white" />
              </div>
              <div>
                <ThemedText variant="h2" className="text-2xl font-bold">
                  {greetingInfo.greeting} {greetingInfo.emoji}
                </ThemedText>
                <ThemedText variant="small" className="text-text-secondary mb-1">
                  {greetingInfo.gesture}
                </ThemedText>
                <ThemedText variant="small" className="text-primary-600 font-medium">
                  Welcome back, {userInfo.fullName}! 💼
                </ThemedText>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right">
                <ThemedText variant="small" className="font-medium">
                  {userInfo.fullName}
                </ThemedText>
                <ThemedText variant="caption" className="text-text-tertiary">{currentUser?.email}</ThemedText>
              </div>
              <ThemedButton
                onClick={handleLogout}
                variant="ghost"
                size="sm"
                className="p-2 text-text-tertiary hover:text-primary-600"
              >
                <LogOut className="w-5 h-5" />
              </ThemedButton>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <ThemedCard key={index} variant="elevated" className="p-6 hover:shadow-xl transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <ThemedText variant="small" className="font-medium text-text-secondary">{stat.title}</ThemedText>
                    <ThemedText variant="h3" className="text-2xl font-bold mt-1">{stat.value}</ThemedText>
                    <ThemedText variant="small" className={`mt-1 ${
                      stat.changeType === 'positive' ? 'text-secondary-600' :
                      stat.changeType === 'negative' ? 'text-red-600' : 'text-text-tertiary'
                    }`}>
                      {stat.change}
                    </ThemedText>
                  </div>
                  <div className="p-3 bg-primary-100 rounded-xl">
                    <IconComponent className="w-6 h-6 text-primary-600" />
                  </div>
                </div>
              </ThemedCard>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Actions */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
              <div className="space-y-3">
                {quickActions.map((action, index) => {
                  const IconComponent = action.icon;
                  return (
                    <button
                      key={index}
                      className="w-full flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className={`p-2 rounded-lg ${action.color}`}>
                        <IconComponent className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-sm font-medium text-gray-700">{action.title}</span>
                      <ArrowRight className="w-4 h-4 text-gray-400 ml-auto" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Transactions</h2>
              <div className="space-y-4">
                {recentTransactions.map((transaction, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        transaction.type === 'Income' ? 'bg-secondary-100' :
                        transaction.type === 'Expense' ? 'bg-red-100' : 'bg-primary-100'
                      }`}>
                        <DollarSign className={`w-4 h-4 ${
                          transaction.type === 'Income' ? 'text-secondary-600' :
                          transaction.type === 'Expense' ? 'text-red-600' : 'text-primary-600'
                        }`} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{transaction.description}</p>
                        <p className="text-xs text-gray-500">{transaction.date}</p>
                      </div>
                    </div>
                    <span className={`text-sm font-semibold ${
                      transaction.type === 'Income' ? 'text-secondary-600' :
                      transaction.type === 'Expense' ? 'text-red-600' : 'text-primary-600'
                    }`}>
                      {transaction.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Professional Features */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Career Financial Planning</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-primary-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">401(k) Optimization</span>
                <span className="text-sm text-primary-600">Review</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-secondary-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">Tax Planning</span>
                <span className="text-sm text-secondary-600">Up to date</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-primary-100 rounded-lg">
                <span className="text-sm font-medium text-gray-700">Stock Options</span>
                <span className="text-sm text-primary-700">Manage</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Investment Portfolio</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Stocks</span>
                <span className="text-sm font-medium text-gray-900">45%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-primary-600 h-2 rounded-full" style={{ width: '45%' }}></div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Bonds</span>
                <span className="text-sm font-medium text-gray-900">30%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-secondary-600 h-2 rounded-full" style={{ width: '30%' }}></div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Real Estate</span>
                <span className="text-sm font-medium text-gray-900">25%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-primary-500 h-2 rounded-full" style={{ width: '25%' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfessionalDashboard; 