import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown,
  Plus, 
  Eye,
  Edit3, 
  Trash2, 
  Star,
  DollarSign,
  BarChart3,
  Search,
  Target,
  Wallet,
  PieChart
} from 'lucide-react';
import { ThemedCard, ThemedButton, ThemedText } from '../components/ThemeProvider';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import StockTracking from '../components/StockTracking';

const Investments = () => {
  const { currentUser } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('portfolio');
  const [showForm, setShowForm] = useState(false);
  const [editingHolding, setEditingHolding] = useState(null);
  const [holdings, setHoldings] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInvestmentData();
  }, []);

  const loadInvestmentData = async () => {
    try {
      setLoading(true);
      // Mock data for now - replace with actual API call
      const mockHoldings = [
        {
          id: '1',
          symbol: 'AAPL',
          companyName: 'Apple Inc.',
          shares: 10,
          averagePrice: 150.00,
          currentPrice: 175.43,
          totalValue: 1754.30,
          gainLoss: 254.30,
          gainLossPercent: 16.95,
          purchaseDate: '2024-01-01',
          notes: 'Long-term investment'
        },
        {
          id: '2',
          symbol: 'GOOGL',
          companyName: 'Alphabet Inc.',
          shares: 5,
          averagePrice: 140.00,
          currentPrice: 142.56,
          totalValue: 712.80,
          gainLoss: 12.80,
          gainLossPercent: 1.83,
          purchaseDate: '2024-01-15',
          notes: 'Tech growth play'
        },
        {
          id: '3',
          symbol: 'TSLA',
          companyName: 'Tesla, Inc.',
          shares: 3,
          averagePrice: 250.00,
          currentPrice: 248.50,
          totalValue: 745.50,
          gainLoss: -4.50,
          gainLossPercent: -0.60,
          purchaseDate: '2024-01-10',
          notes: 'EV sector exposure'
        }
      ];

      const mockWatchlist = [
        {
          id: '1',
          symbol: 'MSFT',
          companyName: 'Microsoft Corporation',
          currentPrice: 378.85,
          targetPrice: 400.00,
          priceChange: 3.42,
          priceChangePercent: 0.91,
          addedDate: '2024-01-20',
          notes: 'Cloud computing leader'
        },
        {
          id: '2',
          symbol: 'AMZN',
          companyName: 'Amazon.com, Inc.',
          currentPrice: 155.23,
          targetPrice: 180.00,
          priceChange: 1.89,
          priceChangePercent: 1.23,
          addedDate: '2024-01-18',
          notes: 'E-commerce and AWS'
        }
      ];

      setHoldings(mockHoldings);
      setWatchlist(mockWatchlist);
    } catch (error) {
      console.error('Error loading investment data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddHolding = async (holdingData) => {
    try {
      const newHolding = {
        ...holdingData,
        id: Date.now().toString(),
        timestamp: new Date().toISOString()
      };
      setHoldings(prev => [newHolding, ...prev]);
      setShowForm(false);
    } catch (error) {
      console.error('Error adding holding:', error);
    }
  };

  const handleEditHolding = async (id, updatedData) => {
    try {
      setHoldings(prev => 
        prev.map(holding => 
          holding.id === id 
            ? { ...holding, ...updatedData, updatedAt: new Date().toISOString() }
            : holding
        )
      );
      setEditingHolding(null);
    } catch (error) {
      console.error('Error editing holding:', error);
    }
  };

  const handleDeleteHolding = async (id) => {
    try {
      setHoldings(prev => prev.filter(holding => holding.id !== id));
    } catch (error) {
      console.error('Error deleting holding:', error);
    }
  };

  const handleAddToWatchlist = async (watchlistData) => {
    try {
      const newItem = {
        ...watchlistData,
        id: Date.now().toString(),
        addedDate: new Date().toISOString().split('T')[0],
        timestamp: new Date().toISOString()
      };
      setWatchlist(prev => [newItem, ...prev]);
    } catch (error) {
      console.error('Error adding to watchlist:', error);
    }
  };

  const handleRemoveFromWatchlist = async (id) => {
    try {
      setWatchlist(prev => prev.filter(item => item.id !== id));
    } catch (error) {
      console.error('Error removing from watchlist:', error);
    }
  };

  const totalValue = holdings.reduce((sum, holding) => sum + holding.totalValue, 0);
  const totalGainLoss = holdings.reduce((sum, holding) => sum + holding.gainLoss, 0);
  const totalGainLossPercent = totalValue > 0 ? (totalGainLoss / (totalValue - totalGainLoss)) * 100 : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-background-primary flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600 mx-auto mb-4"></div>
          <ThemedText variant="body" className="text-text-secondary">Loading investment data...</ThemedText>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <ThemedText variant="h1" className="text-white mb-2">
                Investment Portfolio
              </ThemedText>
              <ThemedText variant="body" className="text-purple-100">
                Track your investments and watchlist
              </ThemedText>
            </div>
            <ThemedButton
              onClick={() => setShowForm(true)}
              variant="outline"
              className="bg-white/20 border-white text-white hover:bg-white hover:text-purple-600"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Holding
            </ThemedButton>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <ThemedCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <ThemedText variant="small" className="text-text-secondary mb-1">
                  Total Value
                </ThemedText>
                <ThemedText variant="h3" className="text-purple-600 font-bold">
                  ${totalValue.toLocaleString()}
                </ThemedText>
              </div>
              <Wallet className="w-8 h-8 text-purple-600" />
            </div>
          </ThemedCard>

          <ThemedCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <ThemedText variant="small" className="text-text-secondary mb-1">
                  Total Gain/Loss
                </ThemedText>
                <ThemedText variant="h3" className={`font-bold ${totalGainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ${totalGainLoss.toFixed(2)}
                </ThemedText>
              </div>
              {totalGainLoss >= 0 ? (
                <TrendingUp className="w-8 h-8 text-green-600" />
              ) : (
                <TrendingDown className="w-8 h-8 text-red-600" />
              )}
            </div>
          </ThemedCard>

          <ThemedCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <ThemedText variant="small" className="text-text-secondary mb-1">
                  Gain/Loss %
                </ThemedText>
                <ThemedText variant="h3" className={`font-bold ${totalGainLossPercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {totalGainLossPercent.toFixed(2)}%
                </ThemedText>
              </div>
              <BarChart3 className="w-8 h-8 text-blue-600" />
            </div>
          </ThemedCard>

          <ThemedCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <ThemedText variant="small" className="text-text-secondary mb-1">
                  Holdings
                </ThemedText>
                <ThemedText variant="h3" className="text-indigo-600 font-bold">
                  {holdings.length}
                </ThemedText>
              </div>
              <PieChart className="w-8 h-8 text-indigo-600" />
            </div>
          </ThemedCard>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-8">
          <button
            onClick={() => setActiveTab('portfolio')}
            className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'portfolio'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Wallet className="h-4 w-4 inline mr-2" />
            Portfolio
          </button>
          <button
            onClick={() => setActiveTab('watchlist')}
            className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'watchlist'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Star className="h-4 w-4 inline mr-2" />
            Watchlist
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'analytics'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <BarChart3 className="h-4 w-4 inline mr-2" />
            Analytics
          </button>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'portfolio' && (
            <motion.div
              key="portfolio"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              <StockTracking
                onAddHolding={handleAddHolding}
                onEditHolding={handleEditHolding}
                onDeleteHolding={handleDeleteHolding}
                onAddToWatchlist={handleAddToWatchlist}
                onRemoveFromWatchlist={handleRemoveFromWatchlist}
                holdings={holdings}
                watchlist={watchlist}
              />
            </motion.div>
          )}

          {activeTab === 'watchlist' && (
            <motion.div
              key="watchlist"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              <ThemedCard className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <ThemedText variant="h3">Watchlist</ThemedText>
                  <ThemedButton
                    onClick={() => setShowForm(true)}
                    size="sm"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add to Watchlist
                  </ThemedButton>
                </div>

                <div className="space-y-4">
                  {watchlist.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-4 bg-background-secondary rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                          <Star className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                          <ThemedText variant="body" className="font-medium">
                            {item.symbol} - {item.companyName}
                          </ThemedText>
                          <ThemedText variant="small" className="text-text-secondary">
                            Added: {item.addedDate}
                          </ThemedText>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <ThemedText variant="body" className="font-bold">
                            ${item.currentPrice}
                          </ThemedText>
                          <ThemedText variant="small" className={item.priceChange >= 0 ? 'text-green-600' : 'text-red-600'}>
                            {item.priceChange >= 0 ? '+' : ''}{item.priceChange} ({item.priceChangePercent.toFixed(2)}%)
                          </ThemedText>
                        </div>
                        <button
                          onClick={() => handleRemoveFromWatchlist(item.id)}
                          className="p-2 hover:bg-background-primary rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </ThemedCard>
            </motion.div>
          )}

          {activeTab === 'analytics' && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ThemedCard className="p-6">
                  <ThemedText variant="h3" className="mb-4">Portfolio Allocation</ThemedText>
                  <div className="space-y-3">
                    {holdings.map((holding) => {
                      const percentage = (holding.totalValue / totalValue) * 100;
                      return (
                        <div key={holding.id} className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                            <ThemedText variant="body">{holding.symbol}</ThemedText>
                          </div>
                          <ThemedText variant="body" className="font-medium">
                            {percentage.toFixed(1)}%
                          </ThemedText>
                        </div>
                      );
                    })}
                  </div>
                </ThemedCard>

                <ThemedCard className="p-6">
                  <ThemedText variant="h3" className="mb-4">Performance Summary</ThemedText>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <ThemedText variant="body">Best Performer:</ThemedText>
                      <ThemedText variant="body" className="font-medium text-green-600">
                        {holdings.length > 0 ? holdings.reduce((best, current) => 
                          current.gainLossPercent > best.gainLossPercent ? current : best
                        ).symbol : 'N/A'}
                      </ThemedText>
                    </div>
                    <div className="flex justify-between">
                      <ThemedText variant="body">Worst Performer:</ThemedText>
                      <ThemedText variant="body" className="font-medium text-red-600">
                        {holdings.length > 0 ? holdings.reduce((worst, current) => 
                          current.gainLossPercent < worst.gainLossPercent ? current : worst
                        ).symbol : 'N/A'}
                      </ThemedText>
                    </div>
                    <div className="flex justify-between">
                      <ThemedText variant="body">Total Holdings:</ThemedText>
                      <ThemedText variant="body" className="font-medium">
                        {holdings.length}
                      </ThemedText>
                    </div>
                  </div>
                </ThemedCard>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Investments;