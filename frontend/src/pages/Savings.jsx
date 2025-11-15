import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Target, 
  Plus, 
  Calendar, 
  DollarSign, 
  Save, 
  Edit3, 
  Trash2, 
  Eye,
  TrendingUp,
  CheckCircle,
  Clock,
  Star
} from 'lucide-react';
import { ThemedCard, ThemedButton, ThemedText } from '../components/ThemeProvider';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import GoalsManagement from '../components/GoalsManagement';

const Savings = () => {
  const { currentUser } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('goals');
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadSavingsData();
  }, []);

  const loadSavingsData = async () => {
    try {
      setLoading(true);
      // Mock data for now - replace with actual API call
      const mockGoals = [
        {
          id: '1',
          title: 'Emergency Fund',
          description: 'Build a 6-month emergency fund for unexpected expenses',
          targetAmount: 10000,
          currentAmount: 3500,
          targetDate: '2024-12-31',
          category: 'emergency',
          priority: 'high',
          isCompleted: false,
          createdAt: '2024-01-01',
          updatedAt: '2024-01-15'
        },
        {
          id: '2',
          title: 'Vacation Fund',
          description: 'Save for a dream vacation to Europe',
          targetAmount: 5000,
          currentAmount: 1200,
          targetDate: '2024-08-15',
          category: 'travel',
          priority: 'medium',
          isCompleted: false,
          createdAt: '2024-01-01',
          updatedAt: '2024-01-15'
        },
        {
          id: '3',
          title: 'New Laptop',
          description: 'Save for a new MacBook Pro for work',
          targetAmount: 2500,
          currentAmount: 2500,
          targetDate: '2024-02-01',
          category: 'purchase',
          priority: 'medium',
          isCompleted: true,
          createdAt: '2024-01-01',
          updatedAt: '2024-01-15'
        },
        {
          id: '4',
          title: 'Investment Fund',
          description: 'Build capital for stock market investments',
          targetAmount: 15000,
          currentAmount: 5000,
          targetDate: '2024-06-30',
          category: 'investment',
          priority: 'high',
          isCompleted: false,
          createdAt: '2024-01-01',
          updatedAt: '2024-01-15'
        }
      ];

      setGoals(mockGoals);
    } catch (error) {
      console.error('Error loading savings data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddGoal = async (goalData) => {
    try {
      const newGoal = {
        ...goalData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setGoals(prev => [newGoal, ...prev]);
      setShowForm(false);
    } catch (error) {
      console.error('Error adding goal:', error);
    }
  };

  const handleEditGoal = async (id, updatedData) => {
    try {
      setGoals(prev => 
        prev.map(goal => 
          goal.id === id 
            ? { ...goal, ...updatedData, updatedAt: new Date().toISOString() }
            : goal
        )
      );
      setEditingGoal(null);
    } catch (error) {
      console.error('Error editing goal:', error);
    }
  };

  const handleDeleteGoal = async (id) => {
    try {
      setGoals(prev => prev.filter(goal => goal.id !== id));
    } catch (error) {
      console.error('Error deleting goal:', error);
    }
  };

  const filteredGoals = goals.filter(goal => {
    if (filter === 'all') return true;
    if (filter === 'active') return !goal.isCompleted;
    if (filter === 'completed') return goal.isCompleted;
    return goal.category === filter;
  });

  const totalTargetAmount = goals.reduce((sum, goal) => sum + goal.targetAmount, 0);
  const totalCurrentAmount = goals.reduce((sum, goal) => sum + goal.currentAmount, 0);
  const totalProgress = totalTargetAmount > 0 ? (totalCurrentAmount / totalTargetAmount) * 100 : 0;
  const activeGoals = goals.filter(goal => !goal.isCompleted).length;
  const completedGoals = goals.filter(goal => goal.isCompleted).length;

  const categories = [
    { value: 'all', label: 'All Goals', icon: '🎯' },
    { value: 'active', label: 'Active', icon: '⏳' },
    { value: 'completed', label: 'Completed', icon: '✅' },
    { value: 'emergency', label: 'Emergency', icon: '🚨' },
    { value: 'travel', label: 'Travel', icon: '✈️' },
    { value: 'purchase', label: 'Purchase', icon: '🛍️' },
    { value: 'investment', label: 'Investment', icon: '📈' },
    { value: 'education', label: 'Education', icon: '🎓' }
  ];

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getCategoryIcon = (category) => {
    const icons = {
      emergency: '🚨',
      travel: '✈️',
      purchase: '🛍️',
      investment: '📈',
      education: '🎓',
      savings: '💰',
      other: '🎯'
    };
    return icons[category] || '🎯';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background-primary flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600 mx-auto mb-4"></div>
          <ThemedText variant="body" className="text-text-secondary">Loading savings data...</ThemedText>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <ThemedText variant="h1" className="text-white mb-2">
                Savings & Goals
              </ThemedText>
              <ThemedText variant="body" className="text-emerald-100">
                Track your savings goals and financial targets
              </ThemedText>
            </div>
            <ThemedButton
              onClick={() => setShowForm(true)}
              variant="outline"
              className="bg-white/20 border-white text-white hover:bg-white hover:text-emerald-600"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Goal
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
                  Total Target
                </ThemedText>
                <ThemedText variant="h3" className="text-emerald-600 font-bold">
                  ${totalTargetAmount.toLocaleString()}
                </ThemedText>
              </div>
              <Target className="w-8 h-8 text-emerald-600" />
            </div>
          </ThemedCard>

          <ThemedCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <ThemedText variant="small" className="text-text-secondary mb-1">
                  Total Saved
                </ThemedText>
                <ThemedText variant="h3" className="text-blue-600 font-bold">
                  ${totalCurrentAmount.toLocaleString()}
                </ThemedText>
              </div>
              <DollarSign className="w-8 h-8 text-blue-600" />
            </div>
          </ThemedCard>

          <ThemedCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <ThemedText variant="small" className="text-text-secondary mb-1">
                  Progress
                </ThemedText>
                <ThemedText variant="h3" className="text-purple-600 font-bold">
                  {totalProgress.toFixed(1)}%
                </ThemedText>
              </div>
              <TrendingUp className="w-8 h-8 text-purple-600" />
            </div>
          </ThemedCard>

          <ThemedCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <ThemedText variant="small" className="text-text-secondary mb-1">
                  Active Goals
                </ThemedText>
                <ThemedText variant="h3" className="text-orange-600 font-bold">
                  {activeGoals}
                </ThemedText>
              </div>
              <Clock className="w-8 h-8 text-orange-600" />
            </div>
          </ThemedCard>
        </div>

        {/* Overall Progress Bar */}
        <ThemedCard className="p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <ThemedText variant="h3">Overall Progress</ThemedText>
            <ThemedText variant="body" className="text-text-secondary">
              {totalCurrentAmount.toLocaleString()} / {totalTargetAmount.toLocaleString()}
            </ThemedText>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div
              className="bg-gradient-to-r from-emerald-500 to-teal-600 h-4 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(totalProgress, 100)}%` }}
            ></div>
          </div>
        </ThemedCard>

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

        {/* Goals Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
          {filteredGoals.map((goal) => {
            const progress = (goal.currentAmount / goal.targetAmount) * 100;
            const daysRemaining = goal.targetDate ? 
              Math.ceil((new Date(goal.targetDate) - new Date()) / (1000 * 60 * 60 * 24)) : null;
            
            return (
              <ThemedCard key={goal.id} className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{getCategoryIcon(goal.category)}</span>
                    <div>
                      <ThemedText variant="h4" className="font-bold">
                        {goal.title}
                      </ThemedText>
                      <ThemedText variant="small" className="text-text-secondary capitalize">
                        {goal.category}
                      </ThemedText>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(goal.priority)}`}>
                      {goal.priority}
                    </span>
                    {goal.isCompleted && (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    )}
                  </div>
                </div>

                <ThemedText variant="body" className="text-text-secondary mb-4">
                  {goal.description}
                </ThemedText>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <ThemedText variant="small" className="text-text-secondary">
                      Progress
                    </ThemedText>
                    <ThemedText variant="small" className="font-medium">
                      {progress.toFixed(1)}%
                    </ThemedText>
                  </div>

                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${
                        goal.isCompleted 
                          ? 'bg-green-500' 
                          : progress >= 100 
                            ? 'bg-red-500' 
                            : 'bg-gradient-to-r from-emerald-500 to-teal-600'
                      }`}
                      style={{ width: `${Math.min(progress, 100)}%` }}
                    ></div>
                  </div>

                  <div className="flex justify-between items-center text-sm">
                    <ThemedText variant="small" className="text-text-secondary">
                      ${goal.currentAmount.toLocaleString()} / ${goal.targetAmount.toLocaleString()}
                    </ThemedText>
                    {daysRemaining !== null && (
                      <ThemedText variant="small" className="text-text-secondary">
                        {daysRemaining > 0 ? `${daysRemaining} days left` : 'Overdue'}
                      </ThemedText>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between mt-4 pt-4 border-t border-border-primary">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setEditingGoal(goal)}
                      className="p-2 hover:bg-background-secondary rounded-lg transition-colors"
                    >
                      <Edit3 className="w-4 h-4 text-text-secondary" />
                    </button>
                    <button
                      onClick={() => handleDeleteGoal(goal.id)}
                      className="p-2 hover:bg-background-secondary rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                  <ThemedButton
                    variant="ghost"
                    size="sm"
                    onClick={() => {/* View goal details */}}
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    View
                  </ThemedButton>
                </div>
              </ThemedCard>
            );
          })}
        </div>

        {/* Goals Management Component */}
        <GoalsManagement
          onAddGoal={handleAddGoal}
          onEditGoal={handleEditGoal}
          onDeleteGoal={handleDeleteGoal}
          goals={filteredGoals}
        />

        {/* Add/Edit Goal Form Modal */}
        <AnimatePresence>
          {(showForm || editingGoal) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-background-primary rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
              >
                <div className="flex items-center justify-between mb-6">
                  <ThemedText variant="h3">
                    {editingGoal ? 'Edit Goal' : 'Add New Goal'}
                  </ThemedText>
                  <button
                    onClick={() => {
                      setShowForm(false);
                      setEditingGoal(null);
                    }}
                    className="p-2 hover:bg-background-secondary rounded-lg transition-colors"
                  >
                    <Eye className="w-5 h-5" />
                  </button>
                </div>
                
                <GoalsManagement
                  onAddGoal={handleAddGoal}
                  onEditGoal={handleEditGoal}
                  onDeleteGoal={handleDeleteGoal}
                  goals={[]}
                  showForm={true}
                  editingGoal={editingGoal}
                  onCancel={() => {
                    setShowForm(false);
                    setEditingGoal(null);
                  }}
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Savings;