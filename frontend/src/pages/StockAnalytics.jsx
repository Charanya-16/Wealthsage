import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import portfolioService from '../services/portfolioService';

const StockAnalytics = () => {
  const navigate = useNavigate();
  const [portfolioData, setPortfolioData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [error, setError] = useState('');

  useEffect(() => {
    loadPortfolioData();
  }, []);

  const loadPortfolioData = async () => {
    try {
      setIsLoading(true);
      const user = JSON.parse(localStorage.getItem('user_data'));
      if (!user) {
        navigate('/login');
        return;
      }

      const data = await portfolioService.getPortfolioSummary(user.id);
      setPortfolioData(data);
    } catch (error) {
      console.error('Error loading portfolio data:', error);
      setError('Failed to load portfolio data');
    } finally {
      setIsLoading(false);
    }
  };

  const tabs = [
    { id: 'overview', name: 'Overview', icon: '📊' },
    { id: 'holdings', name: 'Holdings', icon: '📈' },
    { id: 'watchlist', name: 'Watchlist', icon: '👀' },
    { id: 'performance', name: 'Performance', icon: '📉' },
    { id: 'risk', name: 'Risk Analysis', icon: '⚠️' },
    { id: 'recommendations', name: 'Recommendations', icon: '💡' }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Stock Analytics</h1>
                <p className="text-gray-600">Advanced portfolio analysis and insights</p>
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

        {/* Tabs */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 px-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Portfolio Overview</h2>
                
                {/* Key Metrics */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                            <span className="text-white text-sm font-medium">💰</span>
                          </div>
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">Total Value</dt>
                            <dd className="text-lg font-medium text-gray-900">
                              {portfolioService.formatCurrency(portfolioData?.performance?.totalValue || 0)}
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
                          <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                            <span className="text-white text-sm font-medium">📈</span>
                          </div>
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">Total Gain/Loss</dt>
                            <dd className={`text-lg font-medium ${
                              portfolioService.getGainLossColor(portfolioData?.performance?.totalGainLoss || 0)
                            }`}>
                              {portfolioService.formatCurrency(portfolioData?.performance?.totalGainLoss || 0)}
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
                            <span className="text-white text-sm font-medium">📊</span>
                          </div>
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">Gain/Loss %</dt>
                            <dd className={`text-lg font-medium ${
                              portfolioService.getGainLossColor(portfolioData?.performance?.totalGainLossPercent || 0)
                            }`}>
                              {portfolioService.formatPercentage(portfolioData?.performance?.totalGainLossPercent || 0)}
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
                          <div className="w-8 h-8 bg-yellow-500 rounded-md flex items-center justify-center">
                            <span className="text-white text-sm font-medium">🎯</span>
                          </div>
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">Holdings</dt>
                            <dd className="text-lg font-medium text-gray-900">
                              {portfolioData?.holdings?.length || 0}
                            </dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Diversification */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Diversification Analysis</h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-indigo-600">
                        {portfolioData?.diversification?.stockCount || 0}
                      </p>
                      <p className="text-sm text-gray-500">Stocks</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-indigo-600">
                        {portfolioData?.diversification?.sectorCount || 0}
                      </p>
                      <p className="text-sm text-gray-500">Sectors</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-indigo-600">
                        {portfolioData?.diversification?.diversificationScore || 0}
                      </p>
                      <p className="text-sm text-gray-500">Diversification Score</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Concentration Risk</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        portfolioData?.diversification?.concentrationRisk === 'Low' ? 'bg-green-100 text-green-800' :
                        portfolioData?.diversification?.concentrationRisk === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {portfolioData?.diversification?.concentrationRisk || 'Unknown'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'holdings' && (
              <div className="space-y-6">
                <h2 className="text-lg font-medium text-gray-900">Stock Holdings</h2>
                
                {portfolioData?.holdings?.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                      <span className="text-2xl">📈</span>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Holdings</h3>
                    <p className="text-gray-500">You don't have any stock holdings yet.</p>
                  </div>
                ) : (
                  <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                    <table className="min-w-full divide-y divide-gray-300">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Symbol
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Company
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Shares
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Current Price
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Total Value
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Gain/Loss
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {portfolioData?.holdings?.map((holding) => (
                          <tr key={holding.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {holding.symbol}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {holding.companyName}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {holding.shares}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {portfolioService.formatCurrency(holding.currentPrice)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {portfolioService.formatCurrency(holding.totalValue)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                              <span className={`font-medium ${
                                portfolioService.getGainLossColor(holding.gainLoss)
                              }`}>
                                {portfolioService.formatCurrency(holding.gainLoss)}
                              </span>
                              <br />
                              <span className={`text-xs ${
                                portfolioService.getGainLossColor(holding.gainLossPercent)
                              }`}>
                                {portfolioService.formatPercentage(holding.gainLossPercent)}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'watchlist' && (
              <div className="space-y-6">
                <h2 className="text-lg font-medium text-gray-900">Watchlist</h2>
                
                {portfolioData?.watchlist?.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                      <span className="text-2xl">👀</span>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Empty Watchlist</h3>
                    <p className="text-gray-500">Add stocks to your watchlist to track their performance.</p>
                  </div>
                ) : (
                  <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                    <table className="min-w-full divide-y divide-gray-300">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Symbol
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Company
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Current Price
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Change
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Change %
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Target Price
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {portfolioData?.watchlist?.map((item) => (
                          <tr key={item.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {item.symbol}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {item.companyName}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {portfolioService.formatCurrency(item.currentPrice)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                              <span className={`font-medium ${
                                portfolioService.getGainLossColor(item.priceChange)
                              }`}>
                                {portfolioService.formatCurrency(item.priceChange)}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                              <span className={`font-medium ${
                                portfolioService.getGainLossColor(item.priceChangePercent)
                              }`}>
                                {portfolioService.formatPercentage(item.priceChangePercent)}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {item.targetPrice ? portfolioService.formatCurrency(item.targetPrice) : 'N/A'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'performance' && (
              <div className="space-y-6">
                <h2 className="text-lg font-medium text-gray-900">Performance Analysis</h2>
                
                {/* Best and Worst Performers */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div className="bg-green-50 rounded-lg p-4">
                    <h3 className="text-lg font-medium text-green-900 mb-2">Best Performer</h3>
                    {portfolioData?.performance?.bestPerformer ? (
                      <div>
                        <p className="text-sm text-green-700">
                          {portfolioData.performance.bestPerformer.symbol} - {portfolioData.performance.bestPerformer.companyName}
                        </p>
                        <p className="text-lg font-bold text-green-900">
                          {portfolioService.formatPercentage(portfolioData.performance.bestPerformer.gainLossPercent)}
                        </p>
                      </div>
                    ) : (
                      <p className="text-sm text-green-700">No holdings to analyze</p>
                    )}
                  </div>

                  <div className="bg-red-50 rounded-lg p-4">
                    <h3 className="text-lg font-medium text-red-900 mb-2">Worst Performer</h3>
                    {portfolioData?.performance?.worstPerformer ? (
                      <div>
                        <p className="text-sm text-red-700">
                          {portfolioData.performance.worstPerformer.symbol} - {portfolioData.performance.worstPerformer.companyName}
                        </p>
                        <p className="text-lg font-bold text-red-900">
                          {portfolioService.formatPercentage(portfolioData.performance.worstPerformer.gainLossPercent)}
                        </p>
                      </div>
                    ) : (
                      <p className="text-sm text-red-700">No holdings to analyze</p>
                    )}
                  </div>
                </div>

                {/* Performance Summary */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Performance Summary</h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-gray-900">
                        {portfolioService.formatCurrency(portfolioData?.performance?.totalInvested || 0)}
                      </p>
                      <p className="text-sm text-gray-500">Total Invested</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-gray-900">
                        {portfolioService.formatCurrency(portfolioData?.performance?.totalValue || 0)}
                      </p>
                      <p className="text-sm text-gray-500">Current Value</p>
                    </div>
                    <div className="text-center">
                      <p className={`text-2xl font-bold ${
                        portfolioService.getGainLossColor(portfolioData?.performance?.totalGainLoss || 0)
                      }`}>
                        {portfolioService.formatCurrency(portfolioData?.performance?.totalGainLoss || 0)}
                      </p>
                      <p className="text-sm text-gray-500">Total Gain/Loss</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'risk' && (
              <div className="space-y-6">
                <h2 className="text-lg font-medium text-gray-900">Risk Analysis</h2>
                
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className="w-8 h-8 bg-yellow-500 rounded-md flex items-center justify-center">
                            <span className="text-white text-sm font-medium">📊</span>
                          </div>
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">Volatility</dt>
                            <dd className="text-lg font-medium text-gray-900">
                              {portfolioData?.riskMetrics?.volatility || 0}%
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
                            <span className="text-white text-sm font-medium">β</span>
                          </div>
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">Beta</dt>
                            <dd className="text-lg font-medium text-gray-900">
                              {portfolioData?.riskMetrics?.beta || 0}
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
                          <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                            <span className="text-white text-sm font-medium">📈</span>
                          </div>
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">Sharpe Ratio</dt>
                            <dd className="text-lg font-medium text-gray-900">
                              {portfolioData?.riskMetrics?.sharpeRatio || 0}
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
                            <span className="text-white text-sm font-medium">⚠️</span>
                          </div>
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">Risk Level</dt>
                            <dd className={`text-lg font-medium ${
                              portfolioData?.riskMetrics?.riskLevel === 'Low' ? 'text-green-600' :
                              portfolioData?.riskMetrics?.riskLevel === 'Medium' ? 'text-yellow-600' :
                              'text-red-600'
                            }`}>
                              {portfolioData?.riskMetrics?.riskLevel || 'Unknown'}
                            </dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'recommendations' && (
              <div className="space-y-6">
                <h2 className="text-lg font-medium text-gray-900">Investment Recommendations</h2>
                
                {portfolioData ? (
                  <div className="space-y-4">
                    {portfolioService.getInvestmentRecommendations(portfolioData).map((rec, index) => (
                      <div key={index} className={`border-l-4 rounded-r-lg p-4 ${
                        rec.priority === 'high' ? 'border-red-500 bg-red-50' :
                        rec.priority === 'medium' ? 'border-yellow-500 bg-yellow-50' :
                        'border-blue-500 bg-blue-50'
                      }`}>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="text-sm font-medium text-gray-900">{rec.title}</h3>
                            <p className="text-sm text-gray-600 mt-1">{rec.description}</p>
                            <p className="text-sm text-gray-500 mt-2">
                              <strong>Action:</strong> {rec.action}
                            </p>
                          </div>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            rec.priority === 'high' ? 'bg-red-100 text-red-800' :
                            rec.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {rec.priority} priority
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                      <span className="text-2xl">💡</span>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Recommendations</h3>
                    <p className="text-gray-500">Add some holdings to get personalized recommendations.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockAnalytics;
