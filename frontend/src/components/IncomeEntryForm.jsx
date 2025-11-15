import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { DollarSign, Plus, Calendar, Tag, Save } from 'lucide-react';
import { ThemedCard, ThemedButton, ThemedText } from './ThemeProvider';

const IncomeEntryForm = ({ onAddIncome, totalIncome, incomeEntries }) => {
  const [formData, setFormData] = useState({
    amount: '',
    source: '',
    type: 'freelancing',
    date: new Date().toISOString().split('T')[0],
    description: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const incomeTypes = [
    { value: 'freelancing', label: 'Freelancing', icon: '💻' },
    { value: 'scholarship', label: 'Scholarship', icon: '🎓' },
    { value: 'hackathon', label: 'Hackathon Prize', icon: '🏆' },
    { value: 'part-time', label: 'Part-time Job', icon: '👔' },
    { value: 'other', label: 'Other', icon: '💰' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.amount || !formData.source) return;

    setIsSubmitting(true);
    
    const incomeEntry = {
      id: Date.now().toString(),
      amount: parseFloat(formData.amount),
      source: formData.source,
      type: formData.type,
      date: formData.date,
      description: formData.description,
      timestamp: new Date().toISOString()
    };

    try {
      await onAddIncome(incomeEntry);
      
      // Reset form
      setFormData({
        amount: '',
        source: '',
        type: 'freelancing',
        date: new Date().toISOString().split('T')[0],
        description: ''
      });
    } catch (error) {
      console.error('Error adding income:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <ThemedCard className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2 bg-green-100 rounded-xl">
          <DollarSign className="h-6 w-6 text-green-600" />
        </div>
        <div>
          <ThemedText variant="h3" className="font-bold text-green-800">
            Add Income Entry
          </ThemedText>
          <ThemedText variant="small" className="text-green-600">
            Track your earnings from various sources
          </ThemedText>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Amount and Source Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount (₹)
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
              Income Source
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
        <div className="flex items-center justify-between pt-4">
          <div className="text-sm text-gray-600">
            <span className="font-medium">{incomeEntries.length}</span> entries • 
            <span className="font-medium text-green-600 ml-1">
              ₹{totalIncome.toLocaleString()}
            </span> total
          </div>
          
          <ThemedButton
            type="submit"
            disabled={isSubmitting || !formData.amount || !formData.source}
            className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                <span>Adding...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Add Income</span>
              </>
            )}
          </ThemedButton>
        </div>
      </form>
    </ThemedCard>
  );
};

export default IncomeEntryForm;
