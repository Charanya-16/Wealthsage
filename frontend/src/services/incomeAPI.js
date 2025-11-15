// Income API service for database persistence
const API_BASE_URL = '/api';

class IncomeAPIService {
  // Get auth headers with session token
  async getAuthHeaders() {
    const sessionToken = localStorage.getItem('session_token');
    const headers = {
      'Content-Type': 'application/json'
    };
    
    if (sessionToken) {
      headers['Authorization'] = `Bearer ${sessionToken}`;
    }
    
    return headers;
  }

  // Get user ID from session data (for localStorage backup only)
  getUserId() {
    // Try to get user ID from session data, fallback to anonymous
    const userData = localStorage.getItem('user_data');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        return user.user?.id || user.id || 'anonymous';
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
    return 'anonymous';
  }

  // Create income entry
  async createIncome(incomeData) {
    try {
      const headers = await this.getAuthHeaders();
      
      // Remove userId from request - backend will get it from session
      const { userId, ...dataToSend } = incomeData;
      
      const response = await fetch(`${API_BASE_URL}/income/`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          ...dataToSend,
          userId: '', // Keep field for API but backend ignores it
          timestamp: new Date().toISOString()
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, ${errorText}`);
      }

      const result = await response.json();
      
      // Save to localStorage as backup only (not for mixing with server data)
      if (result.id) {
        this.saveToLocalStorage(result);
      }
      
      return result;
    } catch (error) {
      console.error('Error creating income entry:', error);
      throw error; // Don't fallback to localStorage - let caller handle error
    }
  }

  // Get all income entries for authenticated user
  async getIncomeEntries() {
    try {
      const headers = await this.getAuthHeaders();
      
      // Backend now uses session authentication - no userId query param needed
      const response = await fetch(`${API_BASE_URL}/income/`, {
        method: 'GET',
        headers
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const serverEntries = await response.json();
      
      // Return server entries only - localStorage is backup only, not for mixing
      return serverEntries || [];
    } catch (error) {
      console.error('Error fetching income entries:', error);
      
      // Only fallback to localStorage if completely offline and no server response
      const localEntries = this.getFromLocalStorage();
      if (localEntries.length > 0) {
        console.warn('Using cached localStorage entries as fallback');
        return localEntries;
      }
      
      return [];
    }
  }

  // Update income entry
  async updateIncome(incomeId, updatedData) {
    try {
      const headers = await this.getAuthHeaders();
      
      // Remove userId from request - backend will verify ownership from session
      const { userId, ...dataToSend } = updatedData;
      
      const response = await fetch(`${API_BASE_URL}/income/${incomeId}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          ...dataToSend,
          userId: '', // Keep field for API but backend ignores it
          updatedAt: new Date().toISOString()
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, ${errorText}`);
      }

      const result = await response.json();
      
      // Update localStorage as backup
      if (result.id) {
        this.updateInLocalStorage(incomeId, result);
      }
      
      return result;
    } catch (error) {
      console.error('Error updating income entry:', error);
      throw error; // Don't fallback - let caller handle error
    }
  }

  // Delete income entry
  async deleteIncome(incomeId) {
    try {
      const headers = await this.getAuthHeaders();
      
      const response = await fetch(`${API_BASE_URL}/income/${incomeId}`, {
        method: 'DELETE',
        headers
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, ${errorText}`);
      }

      // Remove from localStorage as backup cleanup
      this.removeFromLocalStorage(incomeId);
      
      return { success: true };
    } catch (error) {
      console.error('Error deleting income entry:', error);
      throw error; // Don't silently succeed - let caller handle error
    }
  }

  // LocalStorage backup methods
  saveToLocalStorage(entry) {
    try {
      const userId = this.getUserId();
      const key = `income_entries_${userId}`;
      const existing = JSON.parse(localStorage.getItem(key) || '[]');
      
      // Update existing or add new
      const index = existing.findIndex(e => e.id === entry.id);
      if (index >= 0) {
        existing[index] = entry;
      } else {
        existing.push(entry);
      }
      
      localStorage.setItem(key, JSON.stringify(existing));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }

  getFromLocalStorage() {
    try {
      const userId = this.getUserId();
      const key = `income_entries_${userId}`;
      return JSON.parse(localStorage.getItem(key) || '[]');
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return [];
    }
  }

  updateInLocalStorage(incomeId, updatedEntry) {
    try {
      const userId = this.getUserId();
      const key = `income_entries_${userId}`;
      const existing = JSON.parse(localStorage.getItem(key) || '[]');
      
      const index = existing.findIndex(e => e.id === incomeId);
      if (index >= 0) {
        existing[index] = updatedEntry;
        localStorage.setItem(key, JSON.stringify(existing));
      }
    } catch (error) {
      console.error('Error updating localStorage:', error);
    }
  }

  removeFromLocalStorage(incomeId) {
    try {
      const userId = this.getUserId();
      const key = `income_entries_${userId}`;
      const existing = JSON.parse(localStorage.getItem(key) || '[]');
      
      const filtered = existing.filter(e => e.id !== incomeId);
      localStorage.setItem(key, JSON.stringify(filtered));
    } catch (error) {
      console.error('Error removing from localStorage:', error);
    }
  }

  // Sync all unsynced entries to server
  async syncPendingEntries() {
    try {
      const localEntries = this.getFromLocalStorage();
      const unsyncedEntries = localEntries.filter(entry => !entry.synced);
      
      for (const entry of unsyncedEntries) {
        try {
          await this.createIncome({ ...entry, synced: true });
        } catch (error) {
          console.error('Error syncing entry:', entry.id, error);
        }
      }
    } catch (error) {
      console.error('Error syncing pending entries:', error);
    }
  }
}

// Export singleton instance
export const incomeAPI = new IncomeAPIService();
export default incomeAPI;
