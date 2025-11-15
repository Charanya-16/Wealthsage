import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import dashboardService from '../services/dashboardService';
import ExpenseForecast from '../components/MLInsights/ExpenseForecast';
import AnomalyAlerts from '../components/MLInsights/AnomalyAlerts';
import BudgetRecommendations from '../components/MLInsights/BudgetRecommendations';

const Analytics = () => {
  const navigate = useNavigate();
  const [analyticsData, setAnalyticsData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [error, setError] = useState('');

  useEffect(() => {
    loadAnalyticsData();
  }, [selectedPeriod]);

  const loadAnalyticsData = async () => {
    try {
      setIsLoading(true);
      const user = JSON.parse(localStorage.getItem('user_data'));
      if (!user) {
        navigate('/login');
        return;
      }

      const data = await dashboardService.getFinancialOverview(user.id);
      setAnalyticsData(data);
    } catch (error) {
      console.error('Error loading analytics data:', error);
      setError('Failed to load analytics data');
    } finally {
      setIsLoading(false);
    }
  };

  const getFinancialHealthScore = () => {
    if (!analyticsData) return 0;
    return dashboardService.calculateFinancialHealthScore(analyticsData);
  };

  const getFinancialHealthLevel = () => {
    const score = getFinancialHealthScore();
    return dashboardService.getFinancialHealthLevel(score);
  };

  const getHealthColor = (level) => {
    const colors = {
      excellent: 'text-green-600',
      good: 'text-blue-600',
      fair: 'text-yellow-600',
      poor: 'text-orange-600',
      critical: 'text-red-600'
    };
    return colors[level] || 'text-gray-600';
  };

  const getHealthBgColor = (level) => {
    const colors = {
      excellent: 'bg-green-100',
      good: 'bg-blue-100',
      fair: 'bg-yellow-100',
      poor: 'bg-orange-100',
      critical: 'bg-red-100'
    };
    return colors[level] || 'bg-gray-100';
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const formatPercentage = (value) => {
    return `${value.toFixed(1)}%`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const healthScore = getFinancialHealthScore();
  const healthLevel = getFinancialHealthLevel();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Advanced Analytics</h1>
                <p className="text-gray-600">Comprehensive financial insights and trends</p>
              </div>
              <button
                onClick={() => navigate('/dashboard')}
                className="text-indigo-600 hover:text-indigo-500"
              >
                ← Back to Dashboard
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-md bg-red-50 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-red-800">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Financial Health Score */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-4 py-5 sm:p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Financial Health Score</h2>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className={`w-16 h-16 rounded-full ${getHealthBgColor(healthLevel)} flex items-center justify-center`}>
                  <span className={`text-2xl font-bold ${getHealthColor(healthLevel)}`}>
                    {healthScore}
                  </span>
                </div>
                <div>
                  <h3 className={`text-lg font-medium ${getHealthColor(healthLevel)} capitalize`}>
                    {healthLevel} Financial Health
                  </h3>
                  <p className="text-sm text-gray-500">
                    Based on your income, expenses, goals, and investments
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Score out of 100</p>
                <div className="w-32 bg-gray-200 rounded-full h-2 mt-2">
                  <div 
                    className={`h-2 rounded-full ${
                      healthLevel === 'excellent' ? 'bg-green-500' :
                      healthLevel === 'good' ? 'bg-blue-500' :
                      healthLevel === 'fair' ? 'bg-yellow-500' :
                      healthLevel === 'poor' ? 'bg-orange-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${healthScore}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                    <span className="text-white text-sm font-medium">💰</span>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Income</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {formatCurrency(analyticsData?.dashboard?.total_income || 0)}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-red-500 rounded-md flex items-center justify-center">
                    <span className="text-white text-sm font-medium">💸</span>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Expenses</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {formatCurrency(analyticsData?.dashboard?.total_expenses || 0)}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                    <span className="text-white text-sm font-medium">📊</span>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Net Worth</dt>
                    <dd className={`text-lg font-medium ${
                      (analyticsData?.dashboard?.net_worth || 0) >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {formatCurrency(analyticsData?.dashboard?.net_worth || 0)}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-purple-500 rounded-md flex items-center justify-center">
                    <span className="text-white text-sm font-medium">📈</span>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Investments</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {formatCurrency(analyticsData?.dashboard?.total_investments || 0)}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Analytics */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Income Analysis */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Income Analysis</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Total Income</span>
                  <span className="text-lg font-medium text-gray-900">
                    {formatCurrency(analyticsData?.income?.totalIncome || 0)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Average Income</span>
                  <span className="text-lg font-medium text-gray-900">
                    {formatCurrency(analyticsData?.income?.averageIncome || 0)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Monthly Income</span>
                  <span className="text-lg font-medium text-gray-900">
                    {formatCurrency(analyticsData?.income?.monthlyIncome || 0)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Total Entries</span>
                  <span className="text-lg font-medium text-gray-900">
                    {analyticsData?.income?.totalEntries || 0}
                  </span>
                </div>
              </div>
              
              {/* Income by Type */}
              {analyticsData?.income?.incomeByType && Object.keys(analyticsData.income.incomeByType).length > 0 && (
                <div className="mt-6">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Income by Type</h4>
                  <div className="space-y-2">
                    {Object.entries(analyticsData.income.incomeByType).map(([type, amount]) => (
                      <div key={type} className="flex justify-between items-center">
                        <span className="text-sm text-gray-500 capitalize">{type}</span>
                        <span className="text-sm font-medium text-gray-900">
                          {formatCurrency(amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Expense Analysis */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Expense Analysis</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Total Expenses</span>
                  <span className="text-lg font-medium text-gray-900">
                    {formatCurrency(analyticsData?.expenses?.totalAmount || 0)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Average Expense</span>
                  <span className="text-lg font-medium text-gray-900">
                    {formatCurrency(analyticsData?.expenses?.averageExpense || 0)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Monthly Expenses</span>
                  <span className="text-lg font-medium text-gray-900">
                    {formatCurrency(analyticsData?.expenses?.monthlyExpenses || 0)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Total Entries</span>
                  <span className="text-lg font-medium text-gray-900">
                    {analyticsData?.expenses?.totalExpenses || 0}
                  </span>
                </div>
              </div>
              
              {/* Expenses by Category */}
              {analyticsData?.expenses?.expensesByCategory && Object.keys(analyticsData.expenses.expensesByCategory).length > 0 && (
                <div className="mt-6">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Expenses by Category</h4>
                  <div className="space-y-2">
                    {Object.entries(analyticsData.expenses.expensesByCategory).map(([category, amount]) => (
                      <div key={category} className="flex justify-between items-center">
                        <span className="text-sm text-gray-500 capitalize">{category}</span>
                        <span className="text-sm font-medium text-gray-900">
                          {formatCurrency(amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Goals Analysis */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Goals Analysis</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Total Goals</span>
                  <span className="text-lg font-medium text-gray-900">
                    {analyticsData?.goals?.totalGoals || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Completed Goals</span>
                  <span className="text-lg font-medium text-green-600">
                    {analyticsData?.goals?.completedGoals || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Target Amount</span>
                  <span className="text-lg font-medium text-gray-900">
                    {formatCurrency(analyticsData?.goals?.totalTargetAmount || 0)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Current Amount</span>
                  <span className="text-lg font-medium text-gray-900">
                    {formatCurrency(analyticsData?.goals?.totalCurrentAmount || 0)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Average Progress</span>
                  <span className="text-lg font-medium text-gray-900">
                    {formatPercentage(analyticsData?.goals?.averageProgress || 0)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Investment Analysis */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Investment Analysis</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Portfolio Value</span>
                  <span className="text-lg font-medium text-gray-900">
                    {formatCurrency(analyticsData?.portfolio?.totalValue || 0)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Total Invested</span>
                  <span className="text-lg font-medium text-gray-900">
                    {formatCurrency(analyticsData?.portfolio?.totalInvested || 0)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Gain/Loss</span>
                  <span className={`text-lg font-medium ${
                    (analyticsData?.portfolio?.totalGainLoss || 0) >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {formatCurrency(analyticsData?.portfolio?.totalGainLoss || 0)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Gain/Loss %</span>
                  <span className={`text-lg font-medium ${
                    (analyticsData?.portfolio?.totalGainLossPercent || 0) >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {formatPercentage(analyticsData?.portfolio?.totalGainLossPercent || 0)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Holdings Count</span>
                  <span className="text-lg font-medium text-gray-900">
                    {analyticsData?.portfolio?.holdingsCount || 0}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Budget Utilization */}
        <div className="bg-white shadow rounded-lg mt-6">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Budget Utilization</h3>
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-500">Monthly Budget Usage</span>
              <span className="text-lg font-medium text-gray-900">
                {formatPercentage(analyticsData?.dashboard?.budget_utilization || 0)}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full ${
                  (analyticsData?.dashboard?.budget_utilization || 0) >= 100 ? 'bg-red-500' :
                  (analyticsData?.dashboard?.budget_utilization || 0) >= 80 ? 'bg-yellow-500' :
                  'bg-green-500'
                }`}
                style={{ width: `${Math.min(analyticsData?.dashboard?.budget_utilization || 0, 100)}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-2">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>
        </div>

        {/* ML Insights Section */}
        <div className="mt-6">
          <div className="mb-4">
            <h2 className="text-xl font-bold text-gray-900">AI-Powered Insights</h2>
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
    </div>
  );
};

export default Analytics;
