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
  X,
  Check,
  TrendingUp,
  Clock,
  Star,
  Tag
} from 'lucide-react';
import { ThemedCard, ThemedButton, ThemedText } from './ThemeProvider';
import GoalPredictions from './MLInsights/GoalPredictions';

const GoalsManagement = ({ 
  onAddGoal, 
  onEditGoal, 
  onDeleteGoal, 
  goals = [] 
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [viewingGoal, setViewingGoal] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    targetAmount: '',
    currentAmount: '0',
    targetDate: '',
    category: 'savings',
    priority: 'medium'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const goalCategories = [
    { value: 'savings', label: 'Savings', icon: '💰', color: 'blue' },
    { value: 'education', label: 'Education', icon: '🎓', color: 'green' },
    { value: 'emergency', label: 'Emergency Fund', icon: '🚨', color: 'red' },
    { value: 'investment', label: 'Investment', icon: '📈', color: 'purple' },
    { value: 'purchase', label: 'Purchase', icon: '🛍️', color: 'orange' },
    { value: 'travel', label: 'Travel', icon: '✈️', color: 'teal' },
    { value: 'other', label: 'Other', icon: '🎯', color: 'gray' }
  ];

  const priorityLevels = [
    { value: 'low', label: 'Low', color: 'green' },
    { value: 'medium', label: 'Medium', color: 'yellow' },
    { value: 'high', label: 'High', color: 'red' }
  ];

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      targetAmount: '',
      currentAmount: '0',
      targetDate: '',
      category: 'savings',
      priority: 'medium'
    });
    setEditingGoal(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.targetAmount) return;

    setIsSubmitting(true);
    
    const goal = {
      id: editingGoal?.id || Date.now().toString(),
      title: formData.title,
      description: formData.description,
      targetAmount: parseFloat(formData.targetAmount),
      currentAmount: parseFloat(formData.currentAmount) || 0,
      targetDate: formData.targetDate,
      category: formData.category,
      priority: formData.priority,
      createdAt: editingGoal?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    try {
      if (editingGoal) {
        await onEditGoal(editingGoal.id, goal);
      } else {
        await onAddGoal(goal);
      }
      resetForm();
    } catch (error) {
      console.error('Error saving goal:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (goal) => {
    setFormData({
      title: goal.title,
      description: goal.description || '',
      targetAmount: goal.targetAmount.toString(),
      currentAmount: goal.currentAmount.toString(),
      targetDate: goal.targetDate || '',
      category: goal.category,
      priority: goal.priority
    });
    setEditingGoal(goal);
    setShowForm(true);
  };

  const handleDelete = async (goalId) => {
    if (window.confirm('Are you sure you want to delete this goal?')) {
      await onDeleteGoal(goalId);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const getCategoryInfo = (category) => {
    return goalCategories.find(c => c.value === category) || goalCategories[6];
  };

  const getPriorityInfo = (priority) => {
    return priorityLevels.find(p => p.value === priority) || priorityLevels[1];
  };

  const calculateProgress = (current, target) => {
    if (target === 0) return 0;
    return Math.min((current / target) * 100, 100);
  };

  const getProgressColor = (progress) => {
    if (progress >= 100) return 'green';
    if (progress >= 75) return 'blue';
    if (progress >= 50) return 'yellow';
    return 'red';
  };

  const getDaysRemaining = (targetDate) => {
    if (!targetDate) return null;
    const today = new Date();
    const target = new Date(targetDate);
    const diffTime = target - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const isOverdue = (targetDate) => {
    const daysRemaining = getDaysRemaining(targetDate);
    return daysRemaining !== null && daysRemaining < 0;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 rounded-xl">
            <Target className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <ThemedText variant="h2" className="font-bold text-blue-800">
              🎯 Financial Goals
            </ThemedText>
            <ThemedText variant="small" className="text-blue-600">
              Set and track your financial objectives
            </ThemedText>
          </div>
        </div>
        
        <ThemedButton
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>{showForm ? 'Cancel' : 'Add Goal'}</span>
        </ThemedButton>
      </div>

      {/* Goals Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <ThemedCard className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200">
              <div className="flex items-center justify-between mb-4">
                <ThemedText variant="h4" className="font-bold text-blue-800">
                  {editingGoal ? 'Edit Goal' : 'Add New Goal'}
                </ThemedText>
                <button
                  onClick={resetForm}
                  className="p-1 hover:bg-blue-100 rounded-full transition-colors"
                >
                  <X className="h-4 w-4 text-blue-600" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Title and Category Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Goal Title *
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => handleInputChange('title', e.target.value)}
                      placeholder="e.g., Emergency Fund"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category
                    </label>
                    <div className="relative">
                      <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <select
                        value={formData.category}
                        onChange={(e) => handleInputChange('category', e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none"
                      >
                        {goalCategories.map(category => (
                          <option key={category.value} value={category.value}>
                            {category.icon} {category.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Target Amount and Current Amount Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Target Amount (₹) *
                    </label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={formData.targetAmount}
                        onChange={(e) => handleInputChange('targetAmount', e.target.value)}
                        placeholder="0.00"
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Current Amount (₹)
                    </label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={formData.currentAmount}
                        onChange={(e) => handleInputChange('currentAmount', e.target.value)}
                        placeholder="0.00"
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Target Date and Priority Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Target Date
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="date"
                        value={formData.targetDate}
                        onChange={(e) => handleInputChange('targetDate', e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Priority
                    </label>
                    <div className="relative">
                      <Star className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <select
                        value={formData.priority}
                        onChange={(e) => handleInputChange('priority', e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none"
                      >
                        {priorityLevels.map(priority => (
                          <option key={priority.value} value={priority.value}>
                            {priority.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description (Optional)
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Additional details about this goal..."
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  />
                </div>

                {/* Submit Button */}
                <div className="flex items-center justify-end pt-4">
                  <ThemedButton
                    type="submit"
                    disabled={isSubmitting || !formData.title || !formData.targetAmount}
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                        <span>{editingGoal ? 'Updating...' : 'Adding...'}</span>
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        <span>{editingGoal ? 'Update Goal' : 'Add Goal'}</span>
                      </>
                    )}
                  </ThemedButton>
                </div>
              </form>
            </ThemedCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Goals List */}
      {goals.length > 0 && (
        <div className="space-y-4">
          {goals.map((goal, index) => {
            const categoryInfo = getCategoryInfo(goal.category);
            const priorityInfo = getPriorityInfo(goal.priority);
            const progress = calculateProgress(goal.currentAmount, goal.targetAmount);
            const progressColor = getProgressColor(progress);
            const daysRemaining = getDaysRemaining(goal.targetDate);
            const overdue = isOverdue(goal.targetDate);

            return (
              <motion.div
                key={goal.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-4 flex-1">
                    <div className="text-3xl">{categoryInfo.icon}</div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <ThemedText variant="h4" className="font-bold text-gray-900">
                          {goal.title}
                        </ThemedText>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          categoryInfo.color === 'blue' ? 'bg-blue-100 text-blue-800' :
                          categoryInfo.color === 'green' ? 'bg-green-100 text-green-800' :
                          categoryInfo.color === 'red' ? 'bg-red-100 text-red-800' :
                          categoryInfo.color === 'purple' ? 'bg-purple-100 text-purple-800' :
                          categoryInfo.color === 'orange' ? 'bg-orange-100 text-orange-800' :
                          categoryInfo.color === 'teal' ? 'bg-teal-100 text-teal-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {categoryInfo.label}
                        </span>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          priorityInfo.color === 'green' ? 'bg-green-100 text-green-800' :
                          priorityInfo.color === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {priorityInfo.label} Priority
                        </span>
                      </div>
                      {goal.description && (
                        <ThemedText variant="body" className="text-gray-600 mb-3">
                          {goal.description}
                        </ThemedText>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setViewingGoal(goal)}
                      className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                      title="View Details"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleEdit(goal)}
                      className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                      title="Edit Goal"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(goal.id)}
                      className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                      title="Delete Goal"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Progress Section */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div>
                        <ThemedText variant="small" className="text-gray-600">Current</ThemedText>
                        <ThemedText variant="h5" className="font-bold text-green-600">
                          ₹{goal.currentAmount.toLocaleString()}
                        </ThemedText>
                      </div>
                      <div className="text-gray-400">/</div>
                      <div>
                        <ThemedText variant="small" className="text-gray-600">Target</ThemedText>
                        <ThemedText variant="h5" className="font-bold text-gray-900">
                          ₹{goal.targetAmount.toLocaleString()}
                        </ThemedText>
                      </div>
                    </div>
                    <div className="text-right">
                      <ThemedText variant="h4" className={`font-bold ${
                        progressColor === 'green' ? 'text-green-600' :
                        progressColor === 'blue' ? 'text-blue-600' :
                        progressColor === 'yellow' ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        {progress.toFixed(1)}%
                      </ThemedText>
                      <ThemedText variant="small" className="text-gray-600">Complete</ThemedText>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className={`h-3 rounded-full transition-all duration-500 ${
                        progressColor === 'green' ? 'bg-green-500' :
                        progressColor === 'blue' ? 'bg-blue-500' :
                        progressColor === 'yellow' ? 'bg-yellow-500' :
                        'bg-red-500'
                      }`}
                      style={{ width: `${Math.min(progress, 100)}%` }}
                    ></div>
                  </div>

                  {/* Additional Info */}
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <div className="flex items-center space-x-4">
                      {goal.targetDate && (
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-4 w-4" />
                          <span>
                            {overdue ? 'Overdue' : 
                             daysRemaining === 0 ? 'Due today' :
                             daysRemaining > 0 ? `${daysRemaining} days left` :
                             'No deadline'}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center space-x-1">
                        <TrendingUp className="h-4 w-4" />
                        <span>₹{(goal.targetAmount - goal.currentAmount).toLocaleString()} to go</span>
                      </div>
                    </div>
                    {progress >= 100 && (
                      <div className="flex items-center space-x-1 text-green-600 font-medium">
                        <Check className="h-4 w-4" />
                        <span>Completed!</span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Empty State */}
      {goals.length === 0 && !showForm && (
        <ThemedCard className="p-8 text-center bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Target className="h-8 w-8 text-blue-600" />
          </div>
          <ThemedText variant="h4" className="font-bold text-blue-800 mb-2">
            No Goals Set Yet
          </ThemedText>
          <ThemedText variant="body" className="text-blue-600 mb-4">
            Start your financial journey by setting your first goal
          </ThemedText>
          <ThemedButton
            onClick={() => setShowForm(true)}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg"
          >
            Set Your First Goal
          </ThemedButton>
        </ThemedCard>
      )}

      {/* View Goal Modal */}
      <AnimatePresence>
        {viewingGoal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            onClick={() => setViewingGoal(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <ThemedText variant="h4" className="font-bold text-gray-800">
                  Goal Details
                </ThemedText>
                <button
                  onClick={() => setViewingGoal(null)}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="h-4 w-4 text-gray-600" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="text-4xl">{getCategoryInfo(viewingGoal.category).icon}</div>
                  <div>
                    <ThemedText variant="h5" className="font-semibold text-gray-900">
                      {viewingGoal.title}
                    </ThemedText>
                    <ThemedText variant="small" className="text-gray-600">
                      {getCategoryInfo(viewingGoal.category).label}
                    </ThemedText>
                  </div>
                </div>

                {viewingGoal.description && (
                  <div>
                    <ThemedText variant="small" className="text-gray-600 mb-1">Description</ThemedText>
                    <ThemedText variant="body" className="text-gray-900">
                      {viewingGoal.description}
                    </ThemedText>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <ThemedText variant="small" className="text-gray-600 mb-1">Current Amount</ThemedText>
                    <ThemedText variant="h5" className="font-bold text-green-600">
                      ₹{viewingGoal.currentAmount.toLocaleString()}
                    </ThemedText>
                  </div>
                  <div>
                    <ThemedText variant="small" className="text-gray-600 mb-1">Target Amount</ThemedText>
                    <ThemedText variant="h5" className="font-bold text-gray-900">
                      ₹{viewingGoal.targetAmount.toLocaleString()}
                    </ThemedText>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <ThemedText variant="small" className="text-gray-600 mb-1">Progress</ThemedText>
                    <ThemedText variant="h5" className="font-bold text-blue-600">
                      {calculateProgress(viewingGoal.currentAmount, viewingGoal.targetAmount).toFixed(1)}%
                    </ThemedText>
                  </div>
                  <div>
                    <ThemedText variant="small" className="text-gray-600 mb-1">Priority</ThemedText>
                    <ThemedText variant="body" className="text-gray-900">
                      {getPriorityInfo(viewingGoal.priority).label}
                    </ThemedText>
                  </div>
                </div>

                {viewingGoal.targetDate && (
                  <div>
                    <ThemedText variant="small" className="text-gray-600 mb-1">Target Date</ThemedText>
                    <ThemedText variant="body" className="text-gray-900">
                      {new Date(viewingGoal.targetDate).toLocaleDateString()}
                    </ThemedText>
                  </div>
                )}

                <div>
                  <ThemedText variant="small" className="text-gray-600 mb-1">Created</ThemedText>
                  <ThemedText variant="small" className="text-gray-500">
                    {(() => {
                      const createdDate = viewingGoal.createdAt || viewingGoal.created_at || viewingGoal.timestamp;
                      if (!createdDate) return 'N/A';
                      try {
                        const date = new Date(createdDate);
                        return isNaN(date.getTime()) ? 'N/A' : date.toLocaleString();
                      } catch {
                        return 'N/A';
                      }
                    })()}
                  </ThemedText>
                </div>

                {/* ML Goal Prediction */}
                {viewingGoal.id && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <GoalPredictions 
                      goalId={parseInt(viewingGoal.id)} 
                      goal={viewingGoal}
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center space-x-3 mt-6">
                <ThemedButton
                  onClick={() => {
                    setViewingGoal(null);
                    handleEdit(viewingGoal);
                  }}
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg flex items-center justify-center space-x-2"
                >
                  <Edit3 className="h-4 w-4" />
                  <span>Edit</span>
                </ThemedButton>
                <ThemedButton
                  onClick={() => {
                    setViewingGoal(null);
                    handleDelete(viewingGoal.id);
                  }}
                  className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg flex items-center justify-center space-x-2"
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

export default GoalsManagement;
