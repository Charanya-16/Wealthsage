/**
 * ML Service for WealthSage
 * Provides API client methods for machine learning endpoints
 */

class MLService {
  // Get auth headers
  getAuthHeaders() {
    const sessionToken = localStorage.getItem('session_token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${sessionToken}`,
      'X-Session-Token': sessionToken
    };
  }

  // Get base API URL
  getBaseURL() {
    return import.meta.env.VITE_API_URL || 'http://localhost:8000';
  }

  /**
   * Forecast future expenses
   * @param {number} daysAhead - Number of days to forecast (1-365)
   * @returns {Promise<Object>} Forecast predictions
   */
  async forecastExpenses(daysAhead = 30) {
    try {
      const response = await fetch(`${this.getBaseURL()}/api/ml/expenses/forecast`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ days_ahead: daysAhead })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to forecast expenses');
      }

      return await response.json();
    } catch (error) {
      console.error('Error forecasting expenses:', error);
      throw error;
    }
  }

  /**
   * Detect anomalous expenses
   * @returns {Promise<Object>} List of anomalous expenses
   */
  async getExpenseAnomalies() {
    try {
      const response = await fetch(`${this.getBaseURL()}/api/ml/expenses/anomalies`, {
        method: 'GET',
        headers: this.getAuthHeaders()
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to detect anomalies');
      }

      return await response.json();
    } catch (error) {
      console.error('Error detecting anomalies:', error);
      throw error;
    }
  }

  /**
   * Auto-categorize expense from description
   * @param {string} description - Expense description
   * @returns {Promise<Object>} Predicted category and confidence
   */
  async classifyExpense(description) {
    try {
      if (!description || description.trim().length === 0) {
        throw new Error('Description cannot be empty');
      }

      const response = await fetch(`${this.getBaseURL()}/api/ml/expenses/classify`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ description: description.trim() })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || error.error || 'Failed to classify expense');
      }

      return await response.json();
    } catch (error) {
      console.error('Error classifying expense:', error);
      throw error;
    }
  }

  /**
   * Get ML-based budget recommendations
   * @returns {Promise<Object>} Budget recommendations
   */
  async getBudgetRecommendations() {
    try {
      const response = await fetch(`${this.getBaseURL()}/api/ml/budget/recommendations`, {
        method: 'GET',
        headers: this.getAuthHeaders()
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || error.error || 'Failed to get budget recommendations');
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting budget recommendations:', error);
      throw error;
    }
  }

  /**
   * Predict goal achievement likelihood
   * @param {number} goalId - Goal ID
   * @returns {Promise<Object>} Goal achievement prediction
   */
  async predictGoalAchievement(goalId) {
    try {
      if (!goalId) {
        throw new Error('Goal ID is required');
      }

      // Ensure goalId is a number
      const numericGoalId = typeof goalId === 'string' ? parseInt(goalId, 10) : goalId;
      if (isNaN(numericGoalId)) {
        throw new Error('Invalid goal ID format');
      }

      console.log('Predicting goal achievement for ID:', numericGoalId);
      const response = await fetch(`${this.getBaseURL()}/api/ml/goals/${numericGoalId}/predict`, {
        method: 'GET',
        headers: this.getAuthHeaders()
      });

      if (!response.ok) {
        const error = await response.json();
        console.error('Prediction API error:', error);
        throw new Error(error.detail || error.error || 'Failed to predict goal achievement');
      }

      const result = await response.json();
      console.log('Prediction API result:', result);
      return result;
    } catch (error) {
      console.error('Error predicting goal achievement:', error);
      throw error;
    }
  }

  /**
   * Train the expense classifier model
   * @returns {Promise<Object>} Training results
   */
  async trainExpenseClassifier() {
    try {
      const response = await fetch(`${this.getBaseURL()}/api/ml/expenses/train-classifier`, {
        method: 'POST',
        headers: this.getAuthHeaders()
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || error.error || 'Failed to train classifier');
      }

      return await response.json();
    } catch (error) {
      console.error('Error training classifier:', error);
      throw error;
    }
  }

  /**
   * Check ML service health
   * @returns {Promise<Object>} Health status
   */
  async checkHealth() {
    try {
      const response = await fetch(`${this.getBaseURL()}/api/ml/health`, {
        method: 'GET',
        headers: this.getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error('ML service unhealthy');
      }

      return await response.json();
    } catch (error) {
      console.error('Error checking ML health:', error);
      throw error;
    }
  }
}

// Export singleton instance
const mlService = new MLService();
export default mlService;

