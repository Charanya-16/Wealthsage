const API_BASE_URL = '/api/stocks';

class StocksAPI {
  // Get auth headers
  getAuthHeaders() {
    const sessionToken = localStorage.getItem('session_token');
    return {
      'Content-Type': 'application/json',
      ...(sessionToken && { 'Authorization': `Bearer ${sessionToken}` })
    };
  }

  // Portfolio Management
  async addHolding(holdingData) {
    try {
      // Remove userId from data since backend gets it from session
      const { userId, ...dataToSend } = holdingData;
      
      const response = await fetch(`${API_BASE_URL}/holdings`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(dataToSend),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error adding holding:', error);
      throw error;
    }
  }

  async getHoldings() {
    try {
      const response = await fetch(`${API_BASE_URL}/holdings`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching holdings:', error);
      throw error;
    }
  }

  async updateHolding(holdingId, holdingData) {
    try {
      // Remove userId from data since backend gets it from session
      const { userId, ...dataToSend } = holdingData;
      
      const response = await fetch(`${API_BASE_URL}/holdings/${holdingId}`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(dataToSend),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating holding:', error);
      throw error;
    }
  }

  async deleteHolding(holdingId) {
    try {
      const response = await fetch(`${API_BASE_URL}/holdings/${holdingId}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error deleting holding:', error);
      throw error;
    }
  }

  // Watchlist Management
  async addToWatchlist(watchlistData) {
    try {
      // Remove userId from data since backend gets it from session
      const { userId, ...dataToSend } = watchlistData;
      
      const response = await fetch(`${API_BASE_URL}/watchlist`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(dataToSend),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error adding to watchlist:', error);
      throw error;
    }
  }

  async getWatchlist() {
    try {
      const response = await fetch(`${API_BASE_URL}/watchlist`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching watchlist:', error);
      throw error;
    }
  }

  async removeFromWatchlist(itemId) {
    try {
      const response = await fetch(`${API_BASE_URL}/watchlist/${itemId}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error removing from watchlist:', error);
      throw error;
    }
  }

  // Market Data
  async getStockQuote(symbol) {
    try {
      const response = await fetch(`${API_BASE_URL}/quote/${symbol}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching stock quote:', error);
      throw error;
    }
  }

  async getPortfolioStats() {
    try {
      const response = await fetch(`${API_BASE_URL}/portfolio/stats`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching portfolio stats:', error);
      throw error;
    }
  }

  async healthCheck() {
    try {
      const response = await fetch(`${API_BASE_URL}/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error checking stocks API health:', error);
      throw error;
    }
  }
}

const stocksAPI = new StocksAPI();
export default stocksAPI;
