import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PieChart, 
  DollarSign, 
  TrendingDown, 
  Target,
  Plus,
  Edit3,
  Trash2,
  AlertTriangle,
  CheckCircle,
  Calendar,
  Filter
} from 'lucide-react';
import { ThemedCard, ThemedButton, ThemedText } from '../components/ThemeProvider';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import ExpensesManagement from '../components/ExpensesManagement';
import BudgetRecommendations from '../components/MLInsights/BudgetRecommendations';

const Budget = () => {
  const { currentUser } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('overview');
  const [showForm, setShowForm] = useState(false);
  const [budgetData, setBudgetData] = useState([]);
  const [expenseData, setExpenseData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadBudgetData();
  }, []);

  const loadBudgetData = async () => {
    try {
      setLoading(true);
      // Mock data for now - replace with actual API call
      const mockBudget = [
        {
          id: '1',
          category: 'food',
          budgetAmount: 500,
          spentAmount: 320,
          month: '2024-01',
          color: '#FF6B6B'
        },
        {
          id: '2',
          category: 'transportation',
          budgetAmount: 200,
          spentAmount: 180,
          month: '2024-01',
          color: '#4ECDC4'
        },
        {
          id: '3',
          category: 'entertainment',
          budgetAmount: 150,
          spentAmount: 200,
          month: '2024-01',
          color: '#45B7D1'
        },
        {
          id: '4',
          category: 'education',
          budgetAmount: 300,
          spentAmount: 250,
          month: '2024-01',
          color: '#96CEB4'
        },
        {
          id: '5',
          category: 'utilities',
          budgetAmount: 100,
          spentAmount: 95,
          month: '2024-01',
          color: '#FFEAA7'
        }
      ];

      const mockExpenses = [
        {
          id: '1',
          amount: 25.50,
          description: 'Lunch at restaurant',
          category: 'food',
          date: '2024-01-15',
          paymentMethod: 'card'
        },
        {
          id: '2',
          amount: 15.00,
          description: 'Uber ride',
          category: 'transportation',
          date: '2024-01-14',
          paymentMethod: 'digital'
        },
        {
          id: '3',
          amount: 12.99,
          description: 'Netflix subscription',
          category: 'entertainment',
          date: '2024-01-13',
          paymentMethod: 'card'
        }
      ];

      setBudgetData(mockBudget);
      setExpenseData(mockExpenses);
    } catch (error) {
      console.error('Error loading budget data:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalBudget = budgetData.reduce((sum, budget) => sum + budget.budgetAmount, 0);
  const totalSpent = budgetData.reduce((sum, budget) => sum + budget.spentAmount, 0);
  const remainingBudget = totalBudget - totalSpent;
  const budgetUtilization = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  const categories = [
    { value: 'all', label: 'All Categories', icon: '📊' },
    { value: 'food', label: 'Food & Dining', icon: '🍽️' },
    { value: 'transportation', label: 'Transportation', icon: '🚗' },
    { value: 'entertainment', label: 'Entertainment', icon: '🎬' },
    { value: 'education', label: 'Education', icon: '📚' },
    { value: 'utilities', label: 'Utilities', icon: '⚡' },
    { value: 'shopping', label: 'Shopping', icon: '🛍️' }
  ];

  const getBudgetStatus = (budget) => {
    const percentage = (budget.spentAmount / budget.budgetAmount) * 100;
    if (percentage >= 100) return { status: 'over', color: 'text-red-600', icon: AlertTriangle };
    if (percentage >= 80) return { status: 'warning', color: 'text-yellow-600', icon: AlertTriangle };
    return { status: 'good', color: 'text-green-600', icon: CheckCircle };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background-primary flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600 mx-auto mb-4"></div>
          <ThemedText variant="body" className="text-text-secondary">Loading budget data...</ThemedText>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <ThemedText variant="h1" className="text-white mb-2">
                Budget Management
              </ThemedText>
              <ThemedText variant="body" className="text-blue-100">
                Track your spending and manage your budget
              </ThemedText>
            </div>
            <ThemedButton
              onClick={() => setShowForm(true)}
              variant="outline"
              className="bg-white/20 border-white text-white hover:bg-white hover:text-blue-600"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Budget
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
                  Total Budget
                </ThemedText>
                <ThemedText variant="h3" className="text-blue-600 font-bold">
                  ${totalBudget.toLocaleString()}
                </ThemedText>
              </div>
              <Target className="w-8 h-8 text-blue-600" />
            </div>
          </ThemedCard>

          <ThemedCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <ThemedText variant="small" className="text-text-secondary mb-1">
                  Total Spent
                </ThemedText>
                <ThemedText variant="h3" className="text-red-600 font-bold">
                  ${totalSpent.toLocaleString()}
                </ThemedText>
              </div>
              <TrendingDown className="w-8 h-8 text-red-600" />
            </div>
          </ThemedCard>

          <ThemedCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <ThemedText variant="small" className="text-text-secondary mb-1">
                  Remaining
                </ThemedText>
                <ThemedText variant="h3" className={`font-bold ${remainingBudget >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ${remainingBudget.toLocaleString()}
                </ThemedText>
              </div>
              <DollarSign className="w-8 h-8 text-green-600" />
            </div>
          </ThemedCard>

          <ThemedCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <ThemedText variant="small" className="text-text-secondary mb-1">
                  Utilization
                </ThemedText>
                <ThemedText variant="h3" className="text-purple-600 font-bold">
                  {budgetUtilization.toFixed(1)}%
                </ThemedText>
              </div>
              <PieChart className="w-8 h-8 text-purple-600" />
            </div>
          </ThemedCard>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map((category) => (
            <button
              key={category.value}
              onClick={() => setFilter(category.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === category.value
                  ? 'bg-primary-600 text-white'
                  : 'bg-background-secondary text-text-secondary hover:bg-primary-50'
              }`}
            >
              <span className="mr-2">{category.icon}</span>
              {category.label}
            </button>
          ))}
        </div>

        {/* Budget Categories */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {budgetData
            .filter(budget => filter === 'all' || budget.category === filter)
            .map((budget) => {
              const status = getBudgetStatus(budget);
              const percentage = (budget.spentAmount / budget.budgetAmount) * 100;
              const StatusIcon = status.icon;

              return (
                <ThemedCard key={budget.id} className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: budget.color }}
                      ></div>
                      <ThemedText variant="h4" className="capitalize">
                        {budget.category}
                      </ThemedText>
                    </div>
                    <StatusIcon className={`w-5 h-5 ${status.color}`} />
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <ThemedText variant="small" className="text-text-secondary">
                        Budget: ${budget.budgetAmount}
                      </ThemedText>
                      <ThemedText variant="small" className="text-text-secondary">
                        Spent: ${budget.spentAmount}
                      </ThemedText>
                    </div>

                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min(percentage, 100)}%`,
                          backgroundColor: budget.color
                        }}
                      ></div>
                    </div>

                    <div className="flex justify-between items-center">
                      <ThemedText variant="small" className={status.color}>
                        {percentage.toFixed(1)}% used
                      </ThemedText>
                      <ThemedText variant="small" className="text-text-secondary">
                        ${(budget.budgetAmount - budget.spentAmount).toFixed(2)} left
                      </ThemedText>
                    </div>
                  </div>
                </ThemedCard>
              );
            })}
        </div>

        {/* Recent Expenses */}
        <ThemedCard className="p-6">
          <div className="flex items-center justify-between mb-6">
            <ThemedText variant="h3">Recent Expenses</ThemedText>
            <ThemedButton variant="ghost" size="sm">
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </ThemedButton>
          </div>

          <div className="space-y-4">
            {expenseData.map((expense) => (
              <div key={expense.id} className="flex items-center justify-between p-4 bg-background-secondary rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <ThemedText variant="body" className="font-medium">
                      {expense.description}
                    </ThemedText>
                    <ThemedText variant="small" className="text-text-secondary capitalize">
                      {expense.category} • {expense.date}
                    </ThemedText>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <ThemedText variant="body" className="font-bold text-red-600">
                    -${expense.amount}
                  </ThemedText>
                  <button className="p-1 hover:bg-background-primary rounded">
                    <Edit3 className="w-4 h-4 text-text-secondary" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </ThemedCard>

        {/* ML Budget Recommendations */}
        <div className="mt-6">
          <BudgetRecommendations />
        </div>
      </div>
    </div>
  );
};

export default Budget;