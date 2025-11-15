const STORAGE_KEY = 'wealthsage_incomes';

export const incomeService = {
  // Get all incomes from localStorage
  getAllIncomes() {
    const incomes = localStorage.getItem(STORAGE_KEY);
    return incomes ? JSON.parse(incomes) : [];
  },

  // Create a new income entry
  createIncome(incomeData) {
    try {
      const incomes = this.getAllIncomes();
      const newIncome = {
        id: Date.now().toString(), // Use timestamp as ID
        ...incomeData,
        createdAt: new Date().toISOString()
      };
      incomes.push(newIncome);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(incomes));
      return newIncome;
    } catch (error) {
      console.error('Error creating income:', error);
      throw error;
    }
  },

  // Update an income entry
  updateIncome(incomeId, updatedData) {
    try {
      const incomes = this.getAllIncomes();
      const updatedIncomes = incomes.map(income => 
        income.id === incomeId 
          ? { ...income, ...updatedData, updatedAt: new Date().toISOString() }
          : income
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedIncomes));
      return updatedIncomes.find(income => income.id === incomeId);
    } catch (error) {
      console.error('Error updating income:', error);
      throw error;
    }
  },

  // Delete an income entry
  deleteIncome(incomeId) {
    try {
      const incomes = this.getAllIncomes();
      const updatedIncomes = incomes.filter(income => income.id !== incomeId);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedIncomes));
    } catch (error) {
      console.error('Error deleting income:', error);
      throw error;
    }
  },

  // Calculate total income
  calculateTotalIncome() {
    const incomes = this.getAllIncomes();
    return incomes.reduce((total, income) => total + (parseFloat(income.amount) || 0), 0);
  },

  // Calculate monthly income (last 30 days)
  calculateMonthlyIncome() {
    const incomes = this.getAllIncomes();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    return incomes
      .filter(income => new Date(income.createdAt) >= thirtyDaysAgo)
      .reduce((total, income) => total + (parseFloat(income.amount) || 0), 0);
  }
};
