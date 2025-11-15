import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  DollarSign, 
  Plus, 
  Calendar, 
  Tag, 
  Save, 
  Edit3, 
  Trash2, 
  Eye,
  X,
  Check
} from 'lucide-react';
import { ThemedCard, ThemedButton, ThemedText } from './ThemeProvider';

const IncomeManagement = ({ 
  onAddIncome, 
  onEditIncome, 
  onDeleteIncome, 
  totalIncome, 
  incomeEntries 
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [viewingEntry, setViewingEntry] = useState(null);
  const [formData, setFormData] = useState({
    amount: '',
    source: '',
    type: 'freelancing',
    date: new Date().toISOString().split('T')[0],
    description: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const incomeTypes = [
    { value: 'freelancing', label: 'Freelancing', icon: '💻' },
    { value: 'scholarship', label: 'Scholarship', icon: '🎓' },
    { value: 'hackathon', label: 'Hackathon Prize', icon: '🏆' },
    { value: 'part-time', label: 'Part-time Job', icon: '👔' },
    { value: 'other', label: 'Other', icon: '💰' }
  ];

  const resetForm = () => {
    setFormData({
      amount: '',
      source: '',
      type: 'freelancing',
      date: new Date().toISOString().split('T')[0],
      description: ''
    });
    setEditingEntry(null);
    setShowForm(false);
    setError('');
    setSuccessMessage('');
  };

  const showSuccess = (message) => {
    setSuccessMessage(message);
    setError('');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const showError = (message) => {
    setError(message);
    setSuccessMessage('');
    setTimeout(() => setError(''), 5000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.amount || !formData.source) {
      showError('Please fill in all required fields (Amount and Source)');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setSuccessMessage('');
    
    const incomeEntry = {
      id: editingEntry?.id || Date.now().toString(),
      amount: parseFloat(formData.amount),
      source: formData.source,
      type: formData.type,
      date: formData.date,
      description: formData.description,
      timestamp: editingEntry?.timestamp || new Date().toISOString()
    };

    try {
      if (editingEntry) {
        await onEditIncome(editingEntry.id, incomeEntry);
        showSuccess('Income entry updated successfully!');
      } else {
        await onAddIncome(incomeEntry);
        showSuccess('Income entry added successfully!');
      }
      resetForm();
    } catch (error) {
      console.error('Error saving income:', error);
      const errorMessage = error.message || 
        (error.response?.data?.detail) || 
        (editingEntry ? 'Failed to update income entry. Please try again.' : 'Failed to add income entry. Please try again.');
      showError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (entry) => {
    setFormData({
      amount: entry.amount.toString(),
      source: entry.source,
      type: entry.type,
      date: entry.date,
      description: entry.description || ''
    });
    setEditingEntry(entry);
    setShowForm(true);
  };

  const handleDelete = async (entryId) => {
    if (window.confirm('Are you sure you want to delete this income entry?')) {
      try {
        setError('');
        await onDeleteIncome(entryId);
        showSuccess('Income entry deleted successfully!');
      } catch (error) {
        console.error('Error deleting income:', error);
        const errorMessage = error.message || 
          error.response?.data?.detail || 
          'Failed to delete income entry. Please try again.';
        showError(errorMessage);
      }
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const getTypeInfo = (type) => {
    return incomeTypes.find(t => t.value === type) || incomeTypes[4];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-green-100 rounded-xl">
            <DollarSign className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <ThemedText variant="h2" className="font-bold text-green-800">
              💰 Income Management
            </ThemedText>
            <ThemedText variant="small" className="text-green-600">
              Track and manage your income sources
            </ThemedText>
          </div>
        </div>
        
        <ThemedButton
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>{showForm ? 'Cancel' : 'Add Income'}</span>
        </ThemedButton>
      </div>

      {/* Error and Success Messages */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-red-50 border border-red-200 rounded-lg p-4"
          >
            <div className="flex items-center space-x-2">
              <X className="h-5 w-5 text-red-600" />
              <ThemedText variant="body" className="text-red-800">{error}</ThemedText>
            </div>
          </motion.div>
        )}
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-green-50 border border-green-200 rounded-lg p-4"
          >
            <div className="flex items-center space-x-2">
              <Check className="h-5 w-5 text-green-600" />
              <ThemedText variant="body" className="text-green-800">{successMessage}</ThemedText>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Income Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <ThemedCard className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200">
              <div className="flex items-center justify-between mb-4">
                <ThemedText variant="h4" className="font-bold text-green-800">
                  {editingEntry ? 'Edit Income Entry' : 'Add New Income Entry'}
                </ThemedText>
                <button
                  onClick={resetForm}
                  className="p-1 hover:bg-green-100 rounded-full transition-colors"
                >
                  <X className="h-4 w-4 text-green-600" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Amount and Source Row */}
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
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Income Source *
                    </label>
                    <input
                      type="text"
                      value={formData.source}
                      onChange={(e) => handleInputChange('source', e.target.value)}
                      placeholder="e.g., Web Development Project"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      required
                    />
                  </div>
                </div>

                {/* Type and Date Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Income Type
                    </label>
                    <div className="relative">
                      <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <select
                        value={formData.type}
                        onChange={(e) => handleInputChange('type', e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 appearance-none"
                      >
                        {incomeTypes.map(type => (
                          <option key={type.value} value={type.value}>
                            {type.icon} {type.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date Received
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="date"
                        value={formData.date}
                        onChange={(e) => handleInputChange('date', e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      />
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
                    placeholder="Additional details about this income..."
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 resize-none"
                  />
                </div>

                {/* Submit Button */}
                <div className="flex items-center justify-end pt-4">
                  <ThemedButton
                    type="submit"
                    disabled={isSubmitting || !formData.amount || !formData.source}
                    className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                        <span>{editingEntry ? 'Updating...' : 'Adding...'}</span>
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        <span>{editingEntry ? 'Update Income' : 'Add Income'}</span>
                      </>
                    )}
                  </ThemedButton>
                </div>
              </form>
            </ThemedCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Income Entries List */}
      {incomeEntries.length > 0 && (
        <ThemedCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <ThemedText variant="h4" className="font-bold text-gray-800">
              Income Entries ({incomeEntries.length})
            </ThemedText>
            <div className="text-right">
              <ThemedText variant="small" className="text-gray-600">Total Income</ThemedText>
              <ThemedText variant="h4" className="font-bold text-green-600">
                ₹{totalIncome.toLocaleString()}
              </ThemedText>
            </div>
          </div>

          <div className="space-y-3">
            {incomeEntries.map((entry, index) => {
              const typeInfo = getTypeInfo(entry.type);
              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center space-x-4 flex-1">
                    <div className="text-2xl">{typeInfo.icon}</div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <ThemedText variant="body" className="font-semibold text-gray-900">
                          {entry.source}
                        </ThemedText>
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                          {typeInfo.label}
                        </span>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span>₹{entry.amount.toLocaleString()}</span>
                        <span>•</span>
                        <span>{new Date(entry.date).toLocaleDateString()}</span>
                        {entry.description && (
                          <>
                            <span>•</span>
                            <span className="truncate max-w-xs">{entry.description}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setViewingEntry(entry)}
                      className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                      title="View Details"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleEdit(entry)}
                      className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                      title="Edit Entry"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(entry.id)}
                      className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                      title="Delete Entry"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </ThemedCard>
      )}

      {/* Empty State */}
      {incomeEntries.length === 0 && !showForm && (
        <ThemedCard className="p-8 text-center bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <DollarSign className="h-8 w-8 text-blue-600" />
          </div>
          <ThemedText variant="h4" className="font-bold text-blue-800 mb-2">
            No Income Entries Yet
          </ThemedText>
          <ThemedText variant="body" className="text-blue-600 mb-4">
            Start tracking your income by adding your first entry
          </ThemedText>
          <ThemedButton
            onClick={() => setShowForm(true)}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg"
          >
            Add First Income Entry
          </ThemedButton>
        </ThemedCard>
      )}

      {/* View Entry Modal */}
      <AnimatePresence>
        {viewingEntry && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            onClick={() => setViewingEntry(null)}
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
                  Income Entry Details
                </ThemedText>
                <button
                  onClick={() => setViewingEntry(null)}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="h-4 w-4 text-gray-600" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="text-3xl">{getTypeInfo(viewingEntry.type).icon}</div>
                  <div>
                    <ThemedText variant="h5" className="font-semibold text-gray-900">
                      {viewingEntry.source}
                    </ThemedText>
                    <ThemedText variant="small" className="text-gray-600">
                      {getTypeInfo(viewingEntry.type).label}
                    </ThemedText>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <ThemedText variant="small" className="text-gray-600 mb-1">Amount</ThemedText>
                    <ThemedText variant="h5" className="font-bold text-green-600">
                      ₹{viewingEntry.amount.toLocaleString()}
                    </ThemedText>
                  </div>
                  <div>
                    <ThemedText variant="small" className="text-gray-600 mb-1">Date</ThemedText>
                    <ThemedText variant="body" className="text-gray-900">
                      {new Date(viewingEntry.date).toLocaleDateString()}
                    </ThemedText>
                  </div>
                </div>

                {viewingEntry.description && (
                  <div>
                    <ThemedText variant="small" className="text-gray-600 mb-1">Description</ThemedText>
                    <ThemedText variant="body" className="text-gray-900">
                      {viewingEntry.description}
                    </ThemedText>
                  </div>
                )}

                <div>
                  <ThemedText variant="small" className="text-gray-600 mb-1">Added</ThemedText>
                  <ThemedText variant="small" className="text-gray-500">
                    {new Date(viewingEntry.timestamp).toLocaleString()}
                  </ThemedText>
                </div>
              </div>

              <div className="flex items-center space-x-3 mt-6">
                <ThemedButton
                  onClick={() => {
                    setViewingEntry(null);
                    handleEdit(viewingEntry);
                  }}
                  className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg flex items-center justify-center space-x-2"
                >
                  <Edit3 className="h-4 w-4" />
                  <span>Edit</span>
                </ThemedButton>
                <ThemedButton
                  onClick={() => {
                    setViewingEntry(null);
                    handleDelete(viewingEntry.id);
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

export default IncomeManagement;
