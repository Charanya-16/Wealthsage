import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown,
  Plus, 
  Eye,
  Edit3, 
  Trash2, 
  X,
  Star,
  DollarSign,
  BarChart3,
  Search,
  Target,
  Wallet,
  LineChart,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { ThemedCard, ThemedButton, ThemedText } from './ThemeProvider';

const StockTracking = ({ 
  onAddHolding, 
  onEditHolding, 
  onDeleteHolding,
  onAddToWatchlist,
  onRemoveFromWatchlist,
  holdings = [],
  watchlist = []
}) => {
  const [activeTab, setActiveTab] = useState('portfolio');
  const [showHoldingForm, setShowHoldingForm] = useState(false);
  const [showWatchlistForm, setShowWatchlistForm] = useState(false);
  const [editingHolding, setEditingHolding] = useState(null);
  const [viewingHolding, setViewingHolding] = useState(null);
  const [searchSymbol, setSearchSymbol] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState(null);
  const [watchlistPrices, setWatchlistPrices] = useState({});
  const [expandedCharts, setExpandedCharts] = useState({}); // Track which charts are expanded
  
  const [holdingFormData, setHoldingFormData] = useState({
    symbol: '',
    companyName: '',
    shares: '',
    averagePrice: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    notes: ''
  });

  const [watchlistFormData, setWatchlistFormData] = useState({
    symbol: '',
    companyName: '',
    targetPrice: '',
    notes: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Real stock search function using API
  const searchStocks = async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    
    setIsSearching(true);
    try {
      const response = await fetch(`/api/stocks/search?query=${encodeURIComponent(query)}`);
      if (!response.ok) {
        throw new Error('Search failed');
      }
      const data = await response.json();
      
      // Transform the results to match our expected format
      const results = data.results.map(stock => ({
        symbol: stock.symbol,
        name: stock.name,
        exchange: stock.exchange,
        market: stock.market,
        price: stock.price || 0,
        change: stock.change || 0,
        changePercent: stock.changePercent || 0,
        currency: stock.currency || (stock.market === 'India' ? 'INR' : 'USD')
      }));
      
      setSearchResults(results);
    } catch (error) {
      console.error('Error searching stocks:', error);
      // Show error message instead of mock data
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const resetHoldingForm = () => {
    setHoldingFormData({
      symbol: '',
      companyName: '',
      shares: '',
      averagePrice: '',
      purchaseDate: new Date().toISOString().split('T')[0],
      notes: ''
    });
    setEditingHolding(null);
    setShowHoldingForm(false);
  };

  const resetWatchlistForm = () => {
    setWatchlistFormData({
      symbol: '',
      companyName: '',
      targetPrice: '',
      notes: ''
    });
    setShowWatchlistForm(false);
  };

  const handleHoldingSubmit = async (e) => {
    e.preventDefault();
    if (!holdingFormData.symbol || !holdingFormData.shares || !holdingFormData.averagePrice) return;

    setIsSubmitting(true);
    
    const holding = {
      id: editingHolding?.id || Date.now().toString(),
      symbol: holdingFormData.symbol.toUpperCase(),
      companyName: holdingFormData.companyName,
      shares: parseFloat(holdingFormData.shares),
      averagePrice: parseFloat(holdingFormData.averagePrice),
      purchaseDate: holdingFormData.purchaseDate,
      notes: holdingFormData.notes,
      createdAt: editingHolding?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    try {
      if (editingHolding) {
        await onEditHolding(editingHolding.id, holding);
      } else {
        await onAddHolding(holding);
      }
      resetHoldingForm();
    } catch (error) {
      console.error('Error saving holding:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWatchlistSubmit = async (e) => {
    e.preventDefault();
    if (!watchlistFormData.symbol) return;

    setIsSubmitting(true);
    
    const watchlistItem = {
      id: Date.now().toString(),
      symbol: watchlistFormData.symbol.toUpperCase(),
      companyName: watchlistFormData.companyName,
      targetPrice: watchlistFormData.targetPrice ? parseFloat(watchlistFormData.targetPrice) : null,
      notes: watchlistFormData.notes,
      addedDate: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString()
    };

    try {
      await onAddToWatchlist(watchlistItem);
      resetWatchlistForm();
    } catch (error) {
      console.error('Error adding to watchlist:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditHolding = (holding) => {
    setHoldingFormData({
      symbol: holding.symbol,
      companyName: holding.companyName,
      shares: holding.shares.toString(),
      averagePrice: holding.averagePrice.toString(),
      purchaseDate: holding.purchaseDate,
      notes: holding.notes || ''
    });
    setEditingHolding(holding);
    setShowHoldingForm(true);
  };

  const handleDeleteHolding = async (holdingId) => {
    if (window.confirm('Are you sure you want to delete this holding?')) {
      await onDeleteHolding(holdingId);
    }
  };

  const handleRemoveFromWatchlist = async (itemId) => {
    if (window.confirm('Remove from watchlist?')) {
      await onRemoveFromWatchlist(itemId);
    }
  };

  const selectStockFromSearch = (stock) => {
    if (activeTab === 'portfolio') {
      setHoldingFormData(prev => ({
        ...prev,
        symbol: stock.symbol,
        companyName: stock.name
      }));
    } else {
      setWatchlistFormData(prev => ({
        ...prev,
        symbol: stock.symbol,
        companyName: stock.name
      }));
    }
    setSearchSymbol('');
    setSearchResults([]);
  };

  const handleAddStockToWatchlist = async (stock) => {
    // Check if already in watchlist
    const isAlreadyInWatchlist = watchlist.some(item => item.symbol.toUpperCase() === stock.symbol.toUpperCase());
    if (isAlreadyInWatchlist) {
      alert('This stock is already in your watchlist!');
      return;
    }

    setIsSubmitting(true);
    
    const watchlistItem = {
      id: Date.now().toString(),
      symbol: stock.symbol.toUpperCase(),
      companyName: stock.name,
      targetPrice: null,
      notes: '',
      addedDate: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString()
    };

    try {
      await onAddToWatchlist(watchlistItem);
      // Optionally clear search or show success message
      alert(`${stock.symbol} added to watchlist!`);
    } catch (error) {
      console.error('Error adding to watchlist:', error);
      alert('Failed to add stock to watchlist');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper function to check if symbol is Indian stock
  const isIndianStock = (symbol) => {
    const indianSymbols = [
      'RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK', 'BHARTIARTL',
      'SBIN', 'LICI', 'ITC', 'AXISBANK', 'BAJFINANCE', 'ONGC', 'WIPRO',
      'ASIANPAINT', 'NTPC', 'TITAN', 'ADANIENT', 'HCLTECH', 'MARUTI',
      'ULTRACEMCO', 'BAJAJFINSV', 'HINDUNILVR', 'LT', 'SBILIFE', 'NESTLEIND',
      'POWERGRID', 'TATAMOTORS', 'JSWSTEEL', 'ADANIPORTS', 'IOC', 'COALINDIA',
      'HINDALCO',       'CDSL', 'KOTAKBANK', 'BRITANNIA', 'DABUR',
      'GODREJCP', 'TATACONSUM', 'TECHM', 'TATASTEEL', 'VEDL',
      'ASIANPAINT', 'M&M', 'HDFCLIFE', 'JINDALSTEEL', 'PNB',
      'BANDHANBNK', 'IDFCFIRSTB', 'LTIM', 'COFORGE', 'PERSISTENT',
      'ZENSAR', 'SUNPHARMA', 'DRREDDY', 'CIPLA', 'LUPIN',
      'TORNTPHARM', 'DIVISLAB', 'BIOCON', 'MARICO', 'COLPAL',
      'JUBLFOOD', 'UBL', 'IDEA', 'RCOM', 'TATAPOWER', 'PETRONET',
      'NALCO', 'ACC', 'SHREECEM', 'AMBUJACEM', 'ZEEL', 'SUNTV',
      'NETWORK18', 'SIEMENS', 'ABB', 'BHEL', 'DMART', 'TRENT',
      'SHOPPERSSTOP', 'INDIGO', 'SPICEJET', 'DLF', 'GODREJPROP',
      'ICICIPRULI', 'UPL', 'SRF', 'RAYMOND', 'WELSPUN', 'GRASIM',
      'ULTRATECH', 'INDUSINDBK'
    ];
    return indianSymbols.includes(symbol.toUpperCase());
  };

  const getCurrencySymbol = (symbol) => {
    return isIndianStock(symbol) ? '₹' : '$';
  };

  // Function to get TradingView widget symbol
  const getTradingViewSymbol = (symbol) => {
    const upperSymbol = symbol.toUpperCase();
    // Check if it's an Indian stock
    if (isIndianStock(upperSymbol)) {
      // Indian stocks on NSE
      return `NSE:${upperSymbol}`;
    } else {
      // For US stocks, try NASDAQ first, then NYSE
      return `NASDAQ:${upperSymbol}`;
    }
  };

  // Function to get Google Finance URL for opening in new tab
  const getGoogleFinanceChartUrl = (symbol) => {
    const upperSymbol = symbol.toUpperCase();
    if (isIndianStock(upperSymbol)) {
      return `https://www.google.com/finance/quote/${upperSymbol}:NSE`;
    } else {
      return `https://www.google.com/finance/quote/${upperSymbol}:NASDAQ`;
    }
  };

  // Function to toggle chart visibility
  const toggleChart = (stockId) => {
    setExpandedCharts(prev => ({
      ...prev,
      [stockId]: !prev[stockId]
    }));
  };

  // TradingView Chart Component
  const TradingViewChart = ({ symbol }) => {
    const containerRef = useRef(null);
    const widgetId = useRef(`tradingview_${symbol}_${Date.now()}`);

    useEffect(() => {
      if (!containerRef.current) return;

      // Clear previous content
      containerRef.current.innerHTML = '';

      // Create script element
      const script = document.createElement('script');
      script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
      script.type = 'text/javascript';
      script.async = true;
      script.innerHTML = JSON.stringify({
        autosize: true,
        symbol: getTradingViewSymbol(symbol),
        interval: "D",
        timezone: "Asia/Kolkata",
        theme: "light",
        style: "1",
        locale: "en",
        backgroundColor: "rgba(255, 255, 255, 1)",
        hide_side_toolbar: false,
        allow_symbol_change: true,
        calendar: false,
        support_host: "https://www.tradingview.com"
      });

      // Create container div
      const widgetContainer = document.createElement('div');
      widgetContainer.className = 'tradingview-widget-container';
      widgetContainer.id = widgetId.current;
      const widgetDiv = document.createElement('div');
      widgetDiv.className = 'tradingview-widget-container__widget';
      widgetContainer.appendChild(widgetDiv);
      widgetContainer.appendChild(script);
      containerRef.current.appendChild(widgetContainer);

      // Cleanup function
      return () => {
        if (containerRef.current) {
          containerRef.current.innerHTML = '';
        }
      };
    }, [symbol]);

    return <div ref={containerRef} style={{ width: '100%', height: '500px' }} />;
  };

  const [holdingPrices, setHoldingPrices] = useState({});
  
  // Fetch real prices for holdings
  useEffect(() => {
    const fetchPrices = async () => {
      const prices = {};
      for (const holding of holdings) {
        try {
          const response = await fetch(`/api/stocks/quote/${holding.symbol}`);
          if (response.ok) {
            const data = await response.json();
            if (data && data.currentPrice && data.currentPrice > 0) {
              prices[holding.symbol] = {
                currentPrice: data.currentPrice,
                priceChange: data.change || 0,
                priceChangePercent: data.changePercent || 0
              };
            } else {
              // No data available
              prices[holding.symbol] = {
                currentPrice: null,
                priceChange: null,
                priceChangePercent: null,
                error: 'No price data available for this symbol'
              };
            }
          } else if (response.status === 404) {
            // Symbol not found/delisted
            prices[holding.symbol] = {
              currentPrice: null,
              priceChange: null,
              priceChangePercent: null,
              error: 'No price data found. This symbol may be delisted or incorrect.'
            };
          }
        } catch (error) {
          console.error(`Error fetching price for ${holding.symbol}:`, error);
          // Mark as error instead of using mock data
          prices[holding.symbol] = {
            currentPrice: null,
            priceChange: null,
            priceChangePercent: null,
            error: 'Failed to fetch price data'
          };
        }
      }
      setHoldingPrices(prices);
    };
    
    if (holdings.length > 0) {
      fetchPrices();
    }
  }, [holdings]);

  // Fetch real prices for watchlist
  useEffect(() => {
    const fetchWatchlistPrices = async () => {
      const prices = {};
      for (const item of watchlist) {
        try {
          const response = await fetch(`/api/stocks/quote/${item.symbol}`);
          if (response.ok) {
            const data = await response.json();
            if (data && data.currentPrice && data.currentPrice > 0) {
              prices[item.symbol] = {
                currentPrice: data.currentPrice,
                priceChange: data.change || 0,
                priceChangePercent: data.changePercent || 0
              };
            } else {
              prices[item.symbol] = {
                currentPrice: null,
                priceChange: null,
                priceChangePercent: null,
                error: 'No price data available for this symbol'
              };
            }
          } else if (response.status === 404) {
            prices[item.symbol] = {
              currentPrice: null,
              priceChange: null,
              priceChangePercent: null,
              error: 'No price data found. This symbol may be delisted or incorrect.'
            };
          }
        } catch (error) {
          console.error(`Error fetching price for ${item.symbol}:`, error);
          prices[item.symbol] = {
            currentPrice: null,
            priceChange: null,
            priceChangePercent: null,
            error: 'Failed to fetch price data'
          };
        }
      }
      setWatchlistPrices(prices);
    };
    
    if (watchlist.length > 0) {
      fetchWatchlistPrices();
    }
  }, [watchlist]);

  const calculateHoldingValue = (holding) => {
    // Use real price from API if available
    const priceData = holdingPrices[holding.symbol];
    
    // Check if there's an error or no data
    if (priceData?.error || priceData?.currentPrice === null || priceData?.currentPrice === undefined) {
      return {
        currentPrice: null,
        totalValue: null,
        gainLoss: null,
        gainLossPercent: null,
        currency: getCurrencySymbol(holding.symbol),
        error: 'No price data available'
      };
    }
    
    const currentPrice = priceData.currentPrice;
    const totalValue = holding.shares * currentPrice;
    const gainLoss = totalValue - (holding.shares * holding.averagePrice);
    const gainLossPercent = (gainLoss / (holding.shares * holding.averagePrice)) * 100;
    const currency = getCurrencySymbol(holding.symbol);
    
    return {
      currentPrice,
      totalValue,
      gainLoss,
      gainLossPercent,
      currency
    };
  };

  const calculatePortfolioStats = () => {
    if (holdings.length === 0) {
      return {
        totalValue: 0,
        totalGainLoss: 0,
        totalGainLossPercent: 0
      };
    }

    let totalInvested = 0;
    let totalCurrentValue = 0;

    holdings.forEach(holding => {
      const stats = calculateHoldingValue(holding);
      totalInvested += holding.shares * holding.averagePrice;
      totalCurrentValue += stats.totalValue;
    });

    const totalGainLoss = totalCurrentValue - totalInvested;
    const totalGainLossPercent = (totalGainLoss / totalInvested) * 100;

    return {
      totalValue: totalCurrentValue,
      totalInvested,
      totalGainLoss,
      totalGainLossPercent
    };
  };

  const portfolioStats = calculatePortfolioStats();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-green-100 rounded-xl">
            <TrendingUp className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <ThemedText variant="h2" className="font-bold text-green-800">
              📈 Stock Market
            </ThemedText>
            <ThemedText variant="small" className="text-green-600">
              Track your investments and watchlist
            </ThemedText>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        <button
          onClick={() => setActiveTab('portfolio')}
          className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'portfolio'
              ? 'bg-white text-green-600 shadow-sm'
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
              ? 'bg-white text-green-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Star className="h-4 w-4 inline mr-2" />
          Watchlist
        </button>
      </div>

      {/* Portfolio Tab */}
      {activeTab === 'portfolio' && (
        <div className="space-y-6">
          {/* Portfolio Stats */}
          {holdings.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <ThemedCard className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200">
                <div className="flex items-center justify-between">
                  <div>
                    <ThemedText variant="small" className="text-green-600 mb-1">Total Value</ThemedText>
                    <ThemedText variant="h4" className="font-bold text-green-800">
                      ₹{portfolioStats.totalValue.toLocaleString()}
                    </ThemedText>
                  </div>
                  <DollarSign className="h-8 w-8 text-green-500" />
                </div>
              </ThemedCard>

              <ThemedCard className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200">
                <div className="flex items-center justify-between">
                  <div>
                    <ThemedText variant="small" className="text-blue-600 mb-1">Total Invested</ThemedText>
                    <ThemedText variant="h4" className="font-bold text-blue-800">
                      ₹{portfolioStats.totalInvested.toLocaleString()}
                    </ThemedText>
                  </div>
                  <BarChart3 className="h-8 w-8 text-blue-500" />
                </div>
              </ThemedCard>

              <ThemedCard className={`p-4 border ${
                portfolioStats.totalGainLoss >= 0 
                  ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200'
                  : 'bg-gradient-to-r from-red-50 to-pink-50 border-red-200'
              }`}>
                <div className="flex items-center justify-between">
                  <div>
                    <ThemedText variant="small" className={`mb-1 ${
                      portfolioStats.totalGainLoss >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      Gain/Loss
                    </ThemedText>
                    <ThemedText variant="h4" className={`font-bold ${
                      portfolioStats.totalGainLoss >= 0 ? 'text-green-800' : 'text-red-800'
                    }`}>
                      ₹{portfolioStats.totalGainLoss.toLocaleString()}
                    </ThemedText>
                    <ThemedText variant="small" className={`${
                      portfolioStats.totalGainLoss >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      ({portfolioStats.totalGainLossPercent.toFixed(2)}%)
                    </ThemedText>
                  </div>
                  {portfolioStats.totalGainLoss >= 0 ? (
                    <TrendingUp className="h-8 w-8 text-green-500" />
                  ) : (
                    <TrendingDown className="h-8 w-8 text-red-500" />
                  )}
                </div>
              </ThemedCard>
            </div>
          )}

          {/* Add Holding Button */}
          <div className="flex justify-end">
            <ThemedButton
              onClick={() => setShowHoldingForm(!showHoldingForm)}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>{showHoldingForm ? 'Cancel' : 'Add Holding'}</span>
            </ThemedButton>
          </div>

          {/* Holdings Form */}
          <AnimatePresence>
            {showHoldingForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <ThemedCard className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200">
                  <div className="flex items-center justify-between mb-4">
                    <ThemedText variant="h4" className="font-bold text-green-800">
                      {editingHolding ? 'Edit Holding' : 'Add New Holding'}
                    </ThemedText>
                    <button
                      onClick={resetHoldingForm}
                      className="p-1 hover:bg-green-100 rounded-full transition-colors"
                    >
                      <X className="h-4 w-4 text-green-600" />
                    </button>
                  </div>

                  <form onSubmit={handleHoldingSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Symbol *
                        </label>
                        <input
                          type="text"
                          value={holdingFormData.symbol}
                          onChange={(e) => setHoldingFormData(prev => ({ ...prev, symbol: e.target.value.toUpperCase() }))}
                          placeholder="e.g., AAPL"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Company Name
                        </label>
                        <input
                          type="text"
                          value={holdingFormData.companyName}
                          onChange={(e) => setHoldingFormData(prev => ({ ...prev, companyName: e.target.value }))}
                          placeholder="e.g., Apple Inc."
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Shares *
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={holdingFormData.shares}
                          onChange={(e) => setHoldingFormData(prev => ({ ...prev, shares: e.target.value }))}
                          placeholder="0"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Average Price *
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={holdingFormData.averagePrice}
                          onChange={(e) => setHoldingFormData(prev => ({ ...prev, averagePrice: e.target.value }))}
                          placeholder="0.00"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Purchase Date
                        </label>
                        <input
                          type="date"
                          value={holdingFormData.purchaseDate}
                          onChange={(e) => setHoldingFormData(prev => ({ ...prev, purchaseDate: e.target.value }))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Notes (Optional)
                      </label>
                      <textarea
                        value={holdingFormData.notes}
                        onChange={(e) => setHoldingFormData(prev => ({ ...prev, notes: e.target.value }))}
                        placeholder="Additional notes about this holding..."
                        rows={3}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 resize-none"
                      />
                    </div>

                    <div className="flex items-center justify-end pt-4">
                      <ThemedButton
                        type="submit"
                        disabled={isSubmitting || !holdingFormData.symbol || !holdingFormData.shares || !holdingFormData.averagePrice}
                        className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                      >
                        {isSubmitting ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                            <span>{editingHolding ? 'Updating...' : 'Adding...'}</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-4 w-4" />
                            <span>{editingHolding ? 'Update Holding' : 'Add Holding'}</span>
                          </>
                        )}
                      </ThemedButton>
                    </div>
                  </form>
                </ThemedCard>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Holdings List */}
          {holdings.length > 0 ? (
            <div className="space-y-4">
              {holdings.map((holding, index) => {
                const stats = calculateHoldingValue(holding);
                const isGain = stats.gainLoss !== null && stats.gainLoss >= 0;

                return (
                  <motion.div
                    key={holding.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <div className="text-2xl font-bold text-gray-900">
                          {holding.symbol}
                        </div>
                        <div>
                          <ThemedText variant="body" className="font-semibold text-gray-900">
                            {holding.companyName}
                          </ThemedText>
                          <ThemedText variant="small" className="text-gray-600">
                            {holding.shares} shares @ {getCurrencySymbol(holding.symbol)}{holding.averagePrice.toFixed(2)}
                          </ThemedText>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => toggleChart(`holding-${holding.id}`)}
                          className="p-2 text-purple-600 hover:bg-purple-100 rounded-lg transition-colors"
                          title="View Chart"
                        >
                          <LineChart className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setViewingHolding(holding)}
                          className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleEditHolding(holding)}
                          className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                          title="Edit Holding"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteHolding(holding.id)}
                          className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                          title="Delete Holding"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {stats.error ? (
                      <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <ThemedText variant="body" className="text-yellow-800 font-semibold">
                          ⚠️ {stats.error}
                        </ThemedText>
                        <ThemedText variant="small" className="text-yellow-700 mt-1">
                          Price data not available for {holding.symbol}. The stock may be delisted or incorrect.
                        </ThemedText>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <ThemedText variant="small" className="text-gray-600 mb-1">Current Price</ThemedText>
                          <ThemedText variant="h5" className="font-bold text-gray-900">
                            {stats.currency}{stats.currentPrice?.toFixed(2) || 'N/A'}
                          </ThemedText>
                        </div>
                        <div>
                          <ThemedText variant="small" className="text-gray-600 mb-1">Total Value</ThemedText>
                          <ThemedText variant="h5" className="font-bold text-gray-900">
                            {stats.currency}{stats.totalValue?.toLocaleString() || 'N/A'}
                          </ThemedText>
                        </div>
                        <div>
                          <ThemedText variant="small" className="text-gray-600 mb-1">Gain/Loss</ThemedText>
                          <ThemedText variant="h5" className={`font-bold ${isGain ? 'text-green-600' : 'text-red-600'}`}>
                            {stats.currency}{stats.gainLoss?.toLocaleString() || 'N/A'}
                          </ThemedText>
                        </div>
                        <div>
                          <ThemedText variant="small" className="text-gray-600 mb-1">Gain/Loss %</ThemedText>
                          <ThemedText variant="h5" className={`font-bold ${isGain ? 'text-green-600' : 'text-red-600'}`}>
                            {stats.gainLossPercent?.toFixed(2) || 'N/A'}%
                          </ThemedText>
                        </div>
                      </div>
                    )}

                    {/* Chart Section */}
                    <AnimatePresence>
                      {expandedCharts[`holding-${holding.id}`] && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className="mt-6 border-t border-gray-200 pt-6"
                        >
                          <div className="flex items-center justify-between mb-4">
                            <ThemedText variant="h5" className="font-bold text-gray-800 flex items-center space-x-2">
                              <LineChart className="h-5 w-5 text-purple-600" />
                              <span>Price Chart - {holding.symbol}</span>
                            </ThemedText>
                            <button
                              onClick={() => toggleChart(`holding-${holding.id}`)}
                              className="p-1 text-gray-500 hover:text-gray-700 rounded-lg transition-colors"
                              title="Hide Chart"
                            >
                              <ChevronUp className="h-5 w-5" />
                            </button>
                          </div>
                          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                            <div className="w-full" style={{ height: '500px' }}>
                              <TradingViewChart symbol={holding.symbol} />
                            </div>
                            <div className="mt-3 flex items-center justify-between">
                              <ThemedText variant="small" className="text-gray-500">
                                📊 Live price chart from TradingView
                              </ThemedText>
                              <a
                                href={getGoogleFinanceChartUrl(holding.symbol)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-blue-600 hover:text-blue-800 underline"
                              >
                                View on Google Finance →
                              </a>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <ThemedCard className="p-8 text-center bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="h-8 w-8 text-green-600" />
              </div>
              <ThemedText variant="h4" className="font-bold text-green-800 mb-2">
                No Holdings Yet
              </ThemedText>
              <ThemedText variant="body" className="text-green-600 mb-4">
                Start building your portfolio by adding your first stock holding
              </ThemedText>
              <ThemedButton
                onClick={() => setShowHoldingForm(true)}
                className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg"
              >
                Add First Holding
              </ThemedButton>
            </ThemedCard>
          )}
        </div>
      )}

      {/* Watchlist Tab */}
      {activeTab === 'watchlist' && (
        <div className="space-y-6">
          {/* Search Bar */}
          <div className="flex space-x-4">
            <div className="flex-1">
              <input
                type="text"
                value={searchSymbol}
                onChange={(e) => {
                  const value = e.target.value;
                  setSearchSymbol(value);
                  
                  // Clear previous timeout
                  if (searchTimeout) {
                    clearTimeout(searchTimeout);
                  }
                  
                  // Search as user types with debounce
                  if (value.trim().length > 2) {
                    const timeoutId = setTimeout(() => {
                      searchStocks(value);
                    }, 500);
                    setSearchTimeout(timeoutId);
                  } else if (value.trim().length === 0) {
                    setSearchResults([]);
                  }
                }}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    if (searchTimeout) {
                      clearTimeout(searchTimeout);
                    }
                    searchStocks(searchSymbol);
                  }
                }}
                placeholder="Search for stocks (e.g., TCS, RELIANCE, AAPL, MSFT)..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
            <ThemedButton
              onClick={() => searchStocks(searchSymbol)}
              disabled={!searchSymbol.trim() || isSearching}
              className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {isSearching ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  <span>Searching...</span>
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  <span>Search</span>
                </>
              )}
            </ThemedButton>
          </div>

          {/* Search Results */}
          {searchResults.length > 0 && (
            <div className="space-y-3">
              <ThemedText variant="h4" className="font-bold text-gray-800">
                Search Results
              </ThemedText>
              {searchResults.map((stock, index) => {
                const isGain = stock.change >= 0;
                const isInWatchlist = watchlist.some(item => item.symbol.toUpperCase() === stock.symbol.toUpperCase());
                
                return (
                  <motion.div
                    key={stock.symbol}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white rounded-xl p-4 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 flex-1">
                        <div className="text-xl font-bold text-gray-900">
                          {stock.symbol}
                        </div>
                        <div className="flex-1">
                          <ThemedText variant="body" className="font-semibold text-gray-900">
                            {stock.name}
                          </ThemedText>
                          <ThemedText variant="small" className="text-gray-500">
                            {stock.exchange || (stock.market === 'India' ? 'NSE' : 'NYSE')}
                          </ThemedText>
                        </div>
                        <div className="text-right">
                          <ThemedText variant="h5" className="font-bold text-gray-900">
                            {stock.currency === 'INR' ? '₹' : '$'}{stock.price.toFixed(2)}
                          </ThemedText>
                          <ThemedText variant="small" className={`${isGain ? 'text-green-600' : 'text-red-600'}`}>
                            {isGain ? '+' : ''}{stock.currency === 'INR' ? '₹' : '$'}{stock.change.toFixed(2)} ({isGain ? '+' : ''}{stock.changePercent.toFixed(2)}%)
                          </ThemedText>
                        </div>
                      </div>
                      <div className="ml-4">
                        {isInWatchlist ? (
                          <div className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg flex items-center space-x-2 cursor-not-allowed">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm font-medium">In Watchlist</span>
                          </div>
                        ) : (
                          <ThemedButton
                            onClick={() => handleAddStockToWatchlist(stock)}
                            disabled={isSubmitting}
                            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Plus className="h-4 w-4" />
                            <span className="text-sm font-medium">Add to Watchlist</span>
                          </ThemedButton>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {searchSymbol && searchResults.length === 0 && !isSearching && (
            <ThemedCard className="p-8 text-center bg-yellow-50 border-yellow-200">
              <Search className="h-12 w-12 text-yellow-600 mx-auto mb-4" />
              <ThemedText variant="h4" className="font-bold text-gray-800 mb-2">
                No Stock Data Found
              </ThemedText>
              <ThemedText variant="body" className="text-gray-600 mb-2">
                No price data available for "{searchSymbol}"
              </ThemedText>
              <ThemedText variant="small" className="text-gray-500">
                The stock may be delisted, or the symbol may be incorrect. Try a different stock symbol.
              </ThemedText>
            </ThemedCard>
          )}

          <div className="flex justify-end">
            <ThemedButton
              onClick={() => setShowWatchlistForm(!showWatchlistForm)}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>{showWatchlistForm ? 'Cancel' : 'Add to Watchlist'}</span>
            </ThemedButton>
          </div>

          {/* Watchlist Form */}
          <AnimatePresence>
            {showWatchlistForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <ThemedCard className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200">
                  <div className="flex items-center justify-between mb-4">
                    <ThemedText variant="h4" className="font-bold text-green-800">
                      Add to Watchlist
                    </ThemedText>
                    <button
                      onClick={resetWatchlistForm}
                      className="p-1 hover:bg-green-100 rounded-full transition-colors"
                    >
                      <X className="h-4 w-4 text-green-600" />
                    </button>
                  </div>

                  <form onSubmit={handleWatchlistSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Symbol *
                        </label>
                        <input
                          type="text"
                          value={watchlistFormData.symbol}
                          onChange={(e) => setWatchlistFormData(prev => ({ ...prev, symbol: e.target.value.toUpperCase() }))}
                          placeholder="e.g., AAPL"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Company Name
                        </label>
                        <input
                          type="text"
                          value={watchlistFormData.companyName}
                          onChange={(e) => setWatchlistFormData(prev => ({ ...prev, companyName: e.target.value }))}
                          placeholder="e.g., Apple Inc."
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Target Price (Optional)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={watchlistFormData.targetPrice}
                        onChange={(e) => setWatchlistFormData(prev => ({ ...prev, targetPrice: e.target.value }))}
                        placeholder="0.00"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Notes (Optional)
                      </label>
                      <textarea
                        value={watchlistFormData.notes}
                        onChange={(e) => setWatchlistFormData(prev => ({ ...prev, notes: e.target.value }))}
                        placeholder="Why are you watching this stock?"
                        rows={3}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 resize-none"
                      />
                    </div>

                    <div className="flex items-center justify-end pt-4">
                      <ThemedButton
                        type="submit"
                        disabled={isSubmitting || !watchlistFormData.symbol}
                        className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                      >
                        {isSubmitting ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                            <span>Adding...</span>
                          </>
                        ) : (
                          <>
                            <Star className="h-4 w-4" />
                            <span>Add to Watchlist</span>
                          </>
                        )}
                      </ThemedButton>
                    </div>
                  </form>
                </ThemedCard>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Watchlist Items */}
          {watchlist.length > 0 && (
            <>
              <ThemedText variant="h4" className="font-bold text-gray-800">
                Your Watchlist
              </ThemedText>
              <div className="space-y-4">
                {watchlist.map((item, index) => {
                // Use real price data from API
                const priceData = watchlistPrices[item.symbol] || { currentPrice: null, priceChange: null, priceChangePercent: null, error: 'Loading...' };
                const hasError = priceData.error || priceData.currentPrice === null || priceData.currentPrice === undefined;
                const currentPrice = priceData.currentPrice || 0;
                const priceChange = priceData.priceChange || 0;
                const priceChangePercent = priceData.priceChangePercent || 0;
                const currency = getCurrencySymbol(item.symbol);
                const isGain = priceChange >= 0;

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <div className="text-2xl font-bold text-gray-900">
                          {item.symbol}
                        </div>
                        <div>
                          <ThemedText variant="body" className="font-semibold text-gray-900">
                            {item.companyName}
                          </ThemedText>
                          <ThemedText variant="small" className="text-gray-600">
                            Added {new Date(item.addedDate).toLocaleDateString()}
                          </ThemedText>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => toggleChart(`watchlist-${item.id}`)}
                          className="p-2 text-purple-600 hover:bg-purple-100 rounded-lg transition-colors"
                          title="View Chart"
                        >
                          <LineChart className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleRemoveFromWatchlist(item.id)}
                          className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                          title="Remove from Watchlist"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {hasError && priceData.error ? (
                      <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <ThemedText variant="body" className="text-yellow-800 font-semibold">
                          ⚠️ {priceData.error}
                        </ThemedText>
                        <ThemedText variant="small" className="text-yellow-700 mt-1">
                          This stock may be delisted or the symbol may be incorrect.
                        </ThemedText>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <ThemedText variant="small" className="text-gray-600 mb-1">Current Price</ThemedText>
                          <ThemedText variant="h5" className="font-bold text-gray-900">
                            {hasError ? 'N/A' : `${currency}${currentPrice.toFixed(2)}`}
                          </ThemedText>
                        </div>
                        <div>
                          <ThemedText variant="small" className="text-gray-600 mb-1">Change</ThemedText>
                          <ThemedText variant="h5" className={`font-bold ${isGain ? 'text-green-600' : 'text-red-600'}`}>
                            {hasError ? 'N/A' : `${isGain ? '+' : ''}${currency}${priceChange.toFixed(2)}`}
                          </ThemedText>
                        </div>
                        <div>
                          <ThemedText variant="small" className="text-gray-600 mb-1">Change %</ThemedText>
                          <ThemedText variant="h5" className={`font-bold ${isGain ? 'text-green-600' : 'text-red-600'}`}>
                            {hasError ? 'N/A' : `${isGain ? '+' : ''}${priceChangePercent.toFixed(2)}%`}
                          </ThemedText>
                        </div>
                        <div>
                          <ThemedText variant="small" className="text-gray-600 mb-1">Target Price</ThemedText>
                          <ThemedText variant="h5" className="font-bold text-gray-900">
                            {item.targetPrice ? `${currency}${item.targetPrice.toFixed(2)}` : 'N/A'}
                          </ThemedText>
                        </div>
                      </div>
                    )}

                    {item.notes && (
                      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                        <ThemedText variant="small" className="text-gray-600">
                          <strong>Notes:</strong> {item.notes}
                        </ThemedText>
                      </div>
                    )}

                    {/* Chart Section */}
                    <AnimatePresence>
                      {expandedCharts[`watchlist-${item.id}`] && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className="mt-6 border-t border-gray-200 pt-6"
                        >
                          <div className="flex items-center justify-between mb-4">
                            <ThemedText variant="h5" className="font-bold text-gray-800 flex items-center space-x-2">
                              <LineChart className="h-5 w-5 text-purple-600" />
                              <span>Price Chart - {item.symbol}</span>
                            </ThemedText>
                            <button
                              onClick={() => toggleChart(`watchlist-${item.id}`)}
                              className="p-1 text-gray-500 hover:text-gray-700 rounded-lg transition-colors"
                              title="Hide Chart"
                            >
                              <ChevronUp className="h-5 w-5" />
                            </button>
                          </div>
                          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                            <div className="w-full" style={{ height: '500px' }}>
                              <TradingViewChart symbol={item.symbol} />
                            </div>
                            <div className="mt-3 flex items-center justify-between">
                              <ThemedText variant="small" className="text-gray-500">
                                📊 Live price chart from TradingView
                              </ThemedText>
                              <a
                                href={getGoogleFinanceChartUrl(item.symbol)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-blue-600 hover:text-blue-800 underline"
                              >
                                View on Google Finance →
                              </a>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
                })}
              </div>
            </>
          )}

          {watchlist.length === 0 && !searchSymbol && (
            <ThemedCard className="p-8 text-center bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="h-8 w-8 text-green-600" />
              </div>
              <ThemedText variant="h4" className="font-bold text-green-800 mb-2">
                No Watchlist Items
              </ThemedText>
              <ThemedText variant="body" className="text-green-600 mb-4">
                Add stocks to your watchlist to track their performance
              </ThemedText>
              <ThemedButton
                onClick={() => setShowWatchlistForm(true)}
                className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg"
              >
                Add to Watchlist
              </ThemedButton>
            </ThemedCard>
          )}
        </div>
      )}

    </div>
  );
};

export default StockTracking;
