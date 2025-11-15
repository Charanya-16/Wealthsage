import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CreditCard, 
  Plus, 
  Calendar, 
  DollarSign, 
  Save, 
  Edit3, 
  Trash2, 
  Eye,
  X,
  Filter,
  TrendingDown,
  Tag
} from 'lucide-react';
import { ThemedCard, ThemedButton, ThemedText } from './ThemeProvider';
import ExpenseClassifier from './MLInsights/ExpenseClassifier';

const ExpensesManagement = ({ 
  onAddExpense, 
  onEditExpense, 
  onDeleteExpense, 
  expenses = [] 
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [viewingExpense, setViewingExpense] = useState(null);
  const [formData, setFormData] = useState({
    amount: '',
    description: '',
    category: 'food',
    date: new Date().toISOString().split('T')[0],
    paymentMethod: 'cash',
    isRecurring: false,
    recurringFrequency: '',
    tags: []
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterDateRange, setFilterDateRange] = useState('all');

  const expenseCategories = [
    { value: 'food', label: 'Food & Dining', icon: '🍽️', color: 'red' },
    { value: 'transportation', label: 'Transportation', icon: '🚗', color: 'blue' },
    { value: 'entertainment', label: 'Entertainment', icon: '🎬', color: 'purple' },
    { value: 'education', label: 'Education', icon: '📚', color: 'green' },
    { value: 'healthcare', label: 'Healthcare', icon: '🏥', color: 'pink' },
    { value: 'shopping', label: 'Shopping', icon: '🛍️', color: 'orange' },
    { value: 'utilities', label: 'Utilities', icon: '⚡', color: 'yellow' },
    { value: 'housing', label: 'Housing', icon: '🏠', color: 'indigo' },
    { value: 'other', label: 'Other', icon: '📝', color: 'gray' }
  ];

  const paymentMethods = [
    { value: 'cash', label: 'Cash', icon: '💵' },
    { value: 'card', label: 'Card', icon: '💳' },
    { value: 'digital', label: 'Digital', icon: '📱' },
    { value: 'other', label: 'Other', icon: '🏦' }
  ];

  const recurringFrequencies = [
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'yearly', label: 'Yearly' }
  ];

  const resetForm = () => {
    setFormData({
      amount: '',
      description: '',
      category: 'food',
      date: new Date().toISOString().split('T')[0],
      paymentMethod: 'cash',
      isRecurring: false,
      recurringFrequency: '',
      tags: []
    });
    setEditingExpense(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.amount || !formData.description) return;

    setIsSubmitting(true);
    
    const expense = {
      id: editingExpense?.id || Date.now().toString(),
      amount: parseFloat(formData.amount),
      description: formData.description,
      category: formData.category,
      date: formData.date,
      paymentMethod: formData.paymentMethod,
      isRecurring: formData.isRecurring,
      recurringFrequency: formData.isRecurring ? formData.recurringFrequency : null,
      tags: formData.tags,
      createdAt: editingExpense?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    try {
      if (editingExpense) {
        await onEditExpense(editingExpense.id, expense);
      } else {
        await onAddExpense(expense);
      }
      resetForm();
    } catch (error) {
      console.error('Error saving expense:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (expense) => {
    setFormData({
      amount: expense.amount.toString(),
      description: expense.description,
      category: expense.category,
      date: expense.date,
      paymentMethod: expense.paymentMethod,
      isRecurring: expense.isRecurring || false,
      recurringFrequency: expense.recurringFrequency || '',
      tags: expense.tags || []
    });
    setEditingExpense(expense);
    setShowForm(true);
  };

  const handleDelete = async (expenseId) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      await onDeleteExpense(expenseId);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const getCategoryInfo = (category) => {
    return expenseCategories.find(c => c.value === category) || expenseCategories[8];
  };

  const getPaymentMethodInfo = (method) => {
    return paymentMethods.find(m => m.value === method) || paymentMethods[0];
  };

  const getFilteredExpenses = () => {
    let filtered = [...expenses];

    // Filter by category
    if (filterCategory !== 'all') {
      filtered = filtered.filter(expense => expense.category === filterCategory);
    }

    // Filter by date range
    if (filterDateRange !== 'all') {
      const today = new Date();
      let startDate;

      switch (filterDateRange) {
        case 'today':
          startDate = new Date(today);
          startDate.setHours(0, 0, 0, 0);
          break;
        case 'week':
          startDate = new Date(today);
          startDate.setDate(today.getDate() - 7);
          break;
        case 'month':
          startDate = new Date(today);
          startDate.setMonth(today.getMonth() - 1);
          break;
        case 'year':
          startDate = new Date(today);
          startDate.setFullYear(today.getFullYear() - 1);
          break;
        default:
          startDate = null;
      }

      if (startDate) {
        filtered = filtered.filter(expense => new Date(expense.date) >= startDate);
      }
    }

    return filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
  };

  const getTotalExpenses = () => {
    return getFilteredExpenses().reduce((sum, expense) => sum + expense.amount, 0);
  };

  const getExpensesByCategory = () => {
    const categoryTotals = {};
    getFilteredExpenses().forEach(expense => {
      const category = expense.category;
      categoryTotals[category] = (categoryTotals[category] || 0) + expense.amount;
    });
    return categoryTotals;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-red-100 rounded-xl">
            <CreditCard className="h-6 w-6 text-red-600" />
          </div>
          <div>
            <ThemedText variant="h2" className="font-bold text-red-800">
              💳 Expense Tracking
            </ThemedText>
            <ThemedText variant="small" className="text-red-600">
              Monitor and manage your spending
            </ThemedText>
          </div>
        </div>
        
        <ThemedButton
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>{showForm ? 'Cancel' : 'Add Expense'}</span>
        </ThemedButton>
      </div>

      {/* Summary Stats */}
      {expenses.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <ThemedCard className="p-4 bg-gradient-to-r from-red-50 to-pink-50 border border-red-200">
            <div className="flex items-center justify-between">
              <div>
                <ThemedText variant="small" className="text-red-600 mb-1">Total Expenses</ThemedText>
                <ThemedText variant="h4" className="font-bold text-red-800">
                  ₹{getTotalExpenses().toLocaleString()}
                </ThemedText>
              </div>
              <TrendingDown className="h-8 w-8 text-red-500" />
            </div>
          </ThemedCard>

          <ThemedCard className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <ThemedText variant="small" className="text-blue-600 mb-1">This Month</ThemedText>
                <ThemedText variant="h4" className="font-bold text-blue-800">
                  ${getFilteredExpenses().filter(e => {
                    const expenseDate = new Date(e.date);
                    const now = new Date();
                    return expenseDate.getMonth() === now.getMonth() && 
                           expenseDate.getFullYear() === now.getFullYear();
                  }).reduce((sum, e) => sum + e.amount, 0).toLocaleString()}
                </ThemedText>
              </div>
              <Calendar className="h-8 w-8 text-blue-500" />
            </div>
          </ThemedCard>

          <ThemedCard className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <ThemedText variant="small" className="text-green-600 mb-1">Categories</ThemedText>
                <ThemedText variant="h4" className="font-bold text-green-800">
                  {Object.keys(getExpensesByCategory()).length}
                </ThemedText>
              </div>
              <Tag className="h-8 w-8 text-green-500" />
            </div>
          </ThemedCard>
        </div>
      )}

      {/* Filters */}
      {expenses.length > 0 && (
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
            >
              <option value="all">All Categories</option>
              {expenseCategories.map(category => (
                <option key={category.value} value={category.value}>
                  {category.icon} {category.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4 text-gray-500" />
            <select
              value={filterDateRange}
              onChange={(e) => setFilterDateRange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="year">This Year</option>
            </select>
          </div>
        </div>
      )}

      {/* Expense Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <ThemedCard className="p-6 bg-gradient-to-br from-red-50 to-pink-50 border border-red-200">
              <div className="flex items-center justify-between mb-4">
                <ThemedText variant="h4" className="font-bold text-red-800">
                  {editingExpense ? 'Edit Expense' : 'Add New Expense'}
                </ThemedText>
                <button
                  onClick={resetForm}
                  className="p-1 hover:bg-red-100 rounded-full transition-colors"
                >
                  <X className="h-4 w-4 text-red-600" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Amount and Description Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Amount (₹) *
                    </label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={formData.amount}
                        onChange={(e) => handleInputChange('amount', e.target.value)}
                        placeholder="0.00"
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description *
                    </label>
                    <input
                      type="text"
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      placeholder="e.g., Lunch at restaurant"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                      required
                    />
                  </div>
                </div>

                {/* AI Category Classifier */}
                {formData.description && formData.description.length > 5 && (
                  <div className="mt-2">
                    <ExpenseClassifier
                      onCategorySelected={(category) => {
                        handleInputChange('category', category);
                      }}
                    />
                  </div>
                )}

                {/* Category and Date Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category
                    </label>
                    <div className="relative">
                      <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <select
                        value={formData.category}
                        onChange={(e) => handleInputChange('category', e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 appearance-none"
                      >
                        {expenseCategories.map(category => (
                          <option key={category.value} value={category.value}>
                            {category.icon} {category.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="date"
                        value={formData.date}
                        onChange={(e) => handleInputChange('date', e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Payment Method and Recurring Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Payment Method
                    </label>
                    <div className="relative">
                      <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <select
                        value={formData.paymentMethod}
                        onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 appearance-none"
                      >
                        {paymentMethods.map(method => (
                          <option key={method.value} value={method.value}>
                            {method.icon} {method.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Recurring
                    </label>
                    <div className="flex items-center space-x-4">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.isRecurring}
                          onChange={(e) => handleInputChange('isRecurring', e.target.checked)}
                          className="rounded border-gray-300 text-red-600 focus:ring-red-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Recurring</span>
                      </label>
                      {formData.isRecurring && (
                        <select
                          value={formData.recurringFrequency}
                          onChange={(e) => handleInputChange('recurringFrequency', e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                        >
                          {recurringFrequencies.map(freq => (
                            <option key={freq.value} value={freq.value}>
                              {freq.label}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="flex items-center justify-end pt-4">
                  <ThemedButton
                    type="submit"
                    disabled={isSubmitting || !formData.amount || !formData.description}
                    className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                        <span>{editingExpense ? 'Updating...' : 'Adding...'}</span>
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        <span>{editingExpense ? 'Update Expense' : 'Add Expense'}</span>
                      </>
                    )}
                  </ThemedButton>
                </div>
              </form>
            </ThemedCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expenses List */}
      {getFilteredExpenses().length > 0 && (
        <div className="space-y-3">
          {getFilteredExpenses().map((expense, index) => {
            const categoryInfo = getCategoryInfo(expense.category);
            const paymentMethodInfo = getPaymentMethodInfo(expense.paymentMethod);

            return (
              <motion.div
                key={expense.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-xl p-4 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 flex-1">
                    <div className="text-2xl">{categoryInfo.icon}</div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <ThemedText variant="body" className="font-semibold text-gray-900">
                          {expense.description}
                        </ThemedText>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          categoryInfo.color === 'red' ? 'bg-red-100 text-red-800' :
                          categoryInfo.color === 'blue' ? 'bg-blue-100 text-blue-800' :
                          categoryInfo.color === 'purple' ? 'bg-purple-100 text-purple-800' :
                          categoryInfo.color === 'green' ? 'bg-green-100 text-green-800' :
                          categoryInfo.color === 'pink' ? 'bg-pink-100 text-pink-800' :
                          categoryInfo.color === 'orange' ? 'bg-orange-100 text-orange-800' :
                          categoryInfo.color === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
                          categoryInfo.color === 'indigo' ? 'bg-indigo-100 text-indigo-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {categoryInfo.label}
                        </span>
                        {expense.isRecurring && (
                          <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                            Recurring
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span>₹{expense.amount.toLocaleString()}</span>
                        <span>•</span>
                        <span>{new Date(expense.date).toLocaleDateString()}</span>
                        <span>•</span>
                        <span className="flex items-center space-x-1">
                          <span>{paymentMethodInfo.icon}</span>
                          <span>{paymentMethodInfo.label}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setViewingExpense(expense)}
                      className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                      title="View Details"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleEdit(expense)}
                      className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                      title="Edit Expense"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(expense.id)}
                      className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                      title="Delete Expense"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Empty State */}
      {expenses.length === 0 && !showForm && (
        <ThemedCard className="p-8 text-center bg-gradient-to-br from-red-50 to-pink-50 border border-red-200">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CreditCard className="h-8 w-8 text-red-600" />
          </div>
          <ThemedText variant="h4" className="font-bold text-red-800 mb-2">
            No Expenses Tracked Yet
          </ThemedText>
          <ThemedText variant="body" className="text-red-600 mb-4">
            Start tracking your expenses to better understand your spending habits
          </ThemedText>
          <ThemedButton
            onClick={() => setShowForm(true)}
            className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg"
          >
            Add First Expense
          </ThemedButton>
        </ThemedCard>
      )}

      {/* View Expense Modal */}
      <AnimatePresence>
        {viewingExpense && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            onClick={() => setViewingExpense(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <ThemedText variant="h4" className="font-bold text-gray-800">
                  Expense Details
                </ThemedText>
                <button
                  onClick={() => setViewingExpense(null)}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="h-4 w-4 text-gray-600" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="text-3xl">{getCategoryInfo(viewingExpense.category).icon}</div>
                  <div>
                    <ThemedText variant="h5" className="font-semibold text-gray-900">
                      {viewingExpense.description}
                    </ThemedText>
                    <ThemedText variant="small" className="text-gray-600">
                      {getCategoryInfo(viewingExpense.category).label}
                    </ThemedText>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <ThemedText variant="small" className="text-gray-600 mb-1">Amount</ThemedText>
                    <ThemedText variant="h5" className="font-bold text-red-600">
                      ₹{viewingExpense.amount.toLocaleString()}
                    </ThemedText>
                  </div>
                  <div>
                    <ThemedText variant="small" className="text-gray-600 mb-1">Date</ThemedText>
                    <ThemedText variant="body" className="text-gray-900">
                      {new Date(viewingExpense.date).toLocaleDateString()}
                    </ThemedText>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <ThemedText variant="small" className="text-gray-600 mb-1">Payment Method</ThemedText>
                    <ThemedText variant="body" className="text-gray-900">
                      {getPaymentMethodInfo(viewingExpense.paymentMethod).icon} {getPaymentMethodInfo(viewingExpense.paymentMethod).label}
                    </ThemedText>
                  </div>
                  <div>
                    <ThemedText variant="small" className="text-gray-600 mb-1">Recurring</ThemedText>
                    <ThemedText variant="body" className="text-gray-900">
                      {viewingExpense.isRecurring ? `Yes (${viewingExpense.recurringFrequency})` : 'No'}
                    </ThemedText>
                  </div>
                </div>

                <div>
                  <ThemedText variant="small" className="text-gray-600 mb-1">Added</ThemedText>
                  <ThemedText variant="small" className="text-gray-500">
                    {new Date(viewingExpense.createdAt).toLocaleString()}
                  </ThemedText>
                </div>
              </div>

              <div className="flex items-center space-x-3 mt-6">
                <ThemedButton
                  onClick={() => {
                    setViewingExpense(null);
                    handleEdit(viewingExpense);
                  }}
                  className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg flex items-center justify-center space-x-2"
                >
                  <Edit3 className="h-4 w-4" />
                  <span>Edit</span>
                </ThemedButton>
                <ThemedButton
                  onClick={() => {
                    setViewingExpense(null);
                    handleDelete(viewingExpense.id);
                  }}
                  className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-lg flex items-center justify-center space-x-2"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Delete</span>
                </ThemedButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ExpensesManagement;
