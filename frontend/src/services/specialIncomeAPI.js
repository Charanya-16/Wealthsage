import api from './api';

const specialIncomeAPI = {
  getAuthHeaders() {
    const sessionToken = localStorage.getItem('session_token');
    return {
      'Content-Type': 'application/json',
      ...(sessionToken && { 'Authorization': `Bearer ${sessionToken}` })
    };
  },

  // Get all special income sources for authenticated user
  async getSpecialIncomeSources() {
    try {
      const response = await fetch('/api/special-income/', {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching special income sources:', error);
      throw error;
    }
  },

  // Create a new special income source
  async createSpecialIncome(source) {
    try {
      // Remove userId from data since backend gets it from session
      const { userId, ...dataToSend } = source;
      
      const response = await fetch('/api/special-income/', {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(dataToSend),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error creating special income source:', error);
      throw error;
    }
  },

  // Update an existing special income source
  async updateSpecialIncome(sourceId, source) {
    try {
      // Remove userId from data since backend gets it from session
      const { userId, ...dataToSend } = source;
      
      const response = await fetch(`/api/special-income/${sourceId}`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(dataToSend),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error updating special income source:', error);
      throw error;
    }
  },

  // Delete a special income source
  async deleteSpecialIncome(sourceId) {
    try {
      const response = await fetch(`/api/special-income/${sourceId}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders(),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error deleting special income source:', error);
      throw error;
    }
  }
};

export default specialIncomeAPI;

