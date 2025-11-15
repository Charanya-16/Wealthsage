// Portfolio Service for advanced stock and investment management
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

class PortfolioService {
  // Get auth headers
  getAuthHeaders() {
    const sessionToken = localStorage.getItem('session_token');
    return {
      'Content-Type': 'application/json',
      ...(sessionToken && { 'Authorization': `Bearer ${sessionToken}` })
    };
  }

  // Get portfolio statistics
  async getPortfolioStats(userId) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/stocks/portfolio/stats/${userId}`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching portfolio stats:', error);
      throw new Error('Failed to fetch portfolio statistics');
    }
  }

  // Get stock quote
  async getStockQuote(symbol) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/stocks/quote/${symbol}`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching stock quote:', error);
      throw new Error('Failed to fetch stock quote');
    }
  }

  // Get stock holdings
  async getStockHoldings(userId) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/stocks/holdings?userId=${userId}`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching stock holdings:', error);
      throw new Error('Failed to fetch stock holdings');
    }
  }

  // Add stock holding
  async addStockHolding(holdingData) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/stocks/holdings`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(holdingData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error adding stock holding:', error);
      throw new Error('Failed to add stock holding');
    }
  }

  // Update stock holding
  async updateStockHolding(holdingId, holdingData) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/stocks/holdings/${holdingId}`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(holdingData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating stock holding:', error);
      throw new Error('Failed to update stock holding');
    }
  }

  // Delete stock holding
  async deleteStockHolding(holdingId) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/stocks/holdings/${holdingId}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error deleting stock holding:', error);
      throw new Error('Failed to delete stock holding');
    }
  }

  // Get watchlist
  async getWatchlist(userId) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/stocks/watchlist?userId=${userId}`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching watchlist:', error);
      throw new Error('Failed to fetch watchlist');
    }
  }

  // Add to watchlist
  async addToWatchlist(watchlistData) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/stocks/watchlist`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(watchlistData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error adding to watchlist:', error);
      throw new Error('Failed to add to watchlist');
    }
  }

  // Remove from watchlist
  async removeFromWatchlist(itemId) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/stocks/watchlist/${itemId}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error removing from watchlist:', error);
      throw new Error('Failed to remove from watchlist');
    }
  }

  // Calculate portfolio performance
  calculatePortfolioPerformance(holdings) {
    if (!holdings || holdings.length === 0) {
      return {
        totalValue: 0,
        totalInvested: 0,
        totalGainLoss: 0,
        totalGainLossPercent: 0,
        bestPerformer: null,
        worstPerformer: null
      };
    }

    let totalValue = 0;
    let totalInvested = 0;
    let bestPerformer = null;
    let worstPerformer = null;

    const performance = holdings.map(holding => {
      const invested = holding.shares * holding.averagePrice;
      const currentValue = holding.shares * holding.currentPrice;
      const gainLoss = currentValue - invested;
      const gainLossPercent = (gainLoss / invested) * 100;

      totalValue += currentValue;
      totalInvested += invested;

      const holdingPerformance = {
        ...holding,
        invested,
        currentValue,
        gainLoss,
        gainLossPercent
      };

      // Track best and worst performers
      if (!bestPerformer || gainLossPercent > bestPerformer.gainLossPercent) {
        bestPerformer = holdingPerformance;
      }
      if (!worstPerformer || gainLossPercent < worstPerformer.gainLossPercent) {
        worstPerformer = holdingPerformance;
      }

      return holdingPerformance;
    });

    const totalGainLoss = totalValue - totalInvested;
    const totalGainLossPercent = totalInvested > 0 ? (totalGainLoss / totalInvested) * 100 : 0;

    return {
      totalValue,
      totalInvested,
      totalGainLoss,
      totalGainLossPercent,
      bestPerformer,
      worstPerformer,
      performance
    };
  }

  // Calculate portfolio diversification
  calculateDiversification(holdings) {
    if (!holdings || holdings.length === 0) {
      return {
        sectorCount: 0,
        stockCount: holdings.length,
        diversificationScore: 0,
        concentrationRisk: 'High'
      };
    }

    // Mock sector data (in real app, this would come from API)
    const sectors = ['Technology', 'Healthcare', 'Finance', 'Consumer', 'Industrial', 'Energy'];
    const sectorCount = Math.min(holdings.length, sectors.length);
    const stockCount = holdings.length;
    
    // Calculate diversification score (0-100)
    const diversificationScore = Math.min(100, (sectorCount / 6) * 100 + (stockCount / 20) * 100);
    
    // Determine concentration risk
    let concentrationRisk = 'Low';
    if (diversificationScore < 30) concentrationRisk = 'High';
    else if (diversificationScore < 60) concentrationRisk = 'Medium';

    return {
      sectorCount,
      stockCount,
      diversificationScore,
      concentrationRisk
    };
  }

  // Calculate risk metrics
  calculateRiskMetrics(holdings) {
    if (!holdings || holdings.length === 0) {
      return {
        volatility: 0,
        beta: 1.0,
        sharpeRatio: 0,
        riskLevel: 'Low'
      };
    }

    // Mock risk calculations (in real app, these would be calculated from historical data)
    const volatility = Math.random() * 30 + 10; // 10-40% volatility
    const beta = Math.random() * 1.5 + 0.5; // 0.5-2.0 beta
    const sharpeRatio = Math.random() * 2 + 0.5; // 0.5-2.5 Sharpe ratio

    let riskLevel = 'Low';
    if (volatility > 25 || beta > 1.3) riskLevel = 'High';
    else if (volatility > 15 || beta > 1.0) riskLevel = 'Medium';

    return {
      volatility: volatility.toFixed(1),
      beta: beta.toFixed(2),
      sharpeRatio: sharpeRatio.toFixed(2),
      riskLevel
    };
  }

  // Get portfolio summary
  async getPortfolioSummary(userId) {
    try {
      const [holdings, watchlist, stats] = await Promise.all([
        this.getStockHoldings(userId),
        this.getWatchlist(userId),
        this.getPortfolioStats(userId)
      ]);

      const performance = this.calculatePortfolioPerformance(holdings);
      const diversification = this.calculateDiversification(holdings);
      const riskMetrics = this.calculateRiskMetrics(holdings);

      return {
        holdings,
        watchlist,
        stats,
        performance,
        diversification,
        riskMetrics
      };
    } catch (error) {
      console.error('Error fetching portfolio summary:', error);
      throw new Error('Failed to fetch portfolio summary');
    }
  }

  // Get market trends (mock data)
  getMarketTrends() {
    return {
      marketStatus: 'Open',
      marketTime: new Date().toLocaleTimeString(),
      indices: [
        { name: 'S&P 500', value: 4567.89, change: 12.34, changePercent: 0.27 },
        { name: 'Dow Jones', value: 34567.89, change: 89.12, changePercent: 0.26 },
        { name: 'NASDAQ', value: 14567.89, change: 45.67, changePercent: 0.31 }
      ],
      sectors: [
        { name: 'Technology', change: 0.45, trend: 'up' },
        { name: 'Healthcare', change: -0.12, trend: 'down' },
        { name: 'Finance', change: 0.23, trend: 'up' },
        { name: 'Consumer', change: 0.18, trend: 'up' },
        { name: 'Energy', change: -0.34, trend: 'down' }
      ]
    };
  }

  // Get investment recommendations
  getInvestmentRecommendations(portfolio) {
    const recommendations = [];

    // Diversification recommendations
    if (portfolio.diversification.stockCount < 5) {
      recommendations.push({
        type: 'diversification',
        priority: 'high',
        title: 'Increase Portfolio Diversification',
        description: 'Consider adding more stocks to reduce concentration risk',
        action: 'Add 2-3 more stocks from different sectors'
      });
    }

    // Risk recommendations
    if (portfolio.riskMetrics.riskLevel === 'High') {
      recommendations.push({
        type: 'risk',
        priority: 'high',
        title: 'Reduce Portfolio Risk',
        description: 'Your portfolio has high volatility. Consider adding defensive stocks',
        action: 'Add utility or consumer staple stocks'
      });
    }

    // Performance recommendations
    if (portfolio.performance.totalGainLossPercent < -10) {
      recommendations.push({
        type: 'performance',
        priority: 'medium',
        title: 'Review Underperforming Holdings',
        description: 'Some holdings are significantly down. Consider rebalancing',
        action: 'Review and potentially sell underperforming stocks'
      });
    }

    // Rebalancing recommendations
    if (portfolio.performance.totalGainLossPercent > 20) {
      recommendations.push({
        type: 'rebalancing',
        priority: 'medium',
        title: 'Consider Taking Profits',
        description: 'Your portfolio has performed well. Consider rebalancing',
        action: 'Take some profits and rebalance your portfolio'
      });
    }

    return recommendations;
  }

  // Format currency
  formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }

  // Format percentage
  formatPercentage(value) {
    return `${value.toFixed(2)}%`;
  }

  // Get color for gain/loss
  getGainLossColor(value) {
    return value >= 0 ? 'text-green-600' : 'text-red-600';
  }

  // Get background color for gain/loss
  getGainLossBgColor(value) {
    return value >= 0 ? 'bg-green-100' : 'bg-red-100';
  }
}

// Export singleton instance
const portfolioService = new PortfolioService();
export default portfolioService;
