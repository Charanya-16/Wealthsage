import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  DollarSign, 
  Plus, 
  TrendingUp, 
  Calendar, 
  Target,
  Edit3,
  Trash2,
  Eye,
  Filter,
  Download,
  Upload
} from 'lucide-react';
import { ThemedCard, ThemedButton, ThemedText } from '../components/ThemeProvider';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import IncomeManagement from '../components/IncomeManagement';
import IncomeEntryForm from '../components/IncomeEntryForm';

const Income = () => {
  const { currentUser } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('overview');
  const [showForm, setShowForm] = useState(false);
  const [editingIncome, setEditingIncome] = useState(null);
  const [incomeData, setIncomeData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadIncomeData();
  }, []);

  const loadIncomeData = async () => {
    try {
      setLoading(true);
      // Mock data for now - replace with actual API call
      const mockData = [
        {
          id: '1',
          amount: 2500,
          description: 'Part-time Job - Web Development',
          category: 'employment',
          date: '2024-01-15',
          isRecurring: true,
          recurringFrequency: 'monthly',
          notes: 'Remote work for tech startup'
        },
        {
          id: '2',
          amount: 500,
          description: 'Freelance Project - Logo Design',
          category: 'freelance',
          date: '2024-01-10',
          isRecurring: false,
          notes: 'One-time project for local business'
        },
        {
          id: '3',
          amount: 300,
          description: 'Tutoring - Math and Science',
          category: 'tutoring',
          date: '2024-01-08',
          isRecurring: true,
          recurringFrequency: 'weekly',
          notes: 'High school students'
        }
      ];
      setIncomeData(mockData);
    } catch (error) {
      console.error('Error loading income data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddIncome = async (incomeData) => {
    try {
      // Add new income entry
      const newIncome = {
        ...incomeData,
        id: Date.now().toString(),
        timestamp: new Date().toISOString()
      };
      setIncomeData(prev => [newIncome, ...prev]);
      setShowForm(false);
    } catch (error) {
      console.error('Error adding income:', error);
    }
  };

  const handleEditIncome = async (id, updatedData) => {
    try {
      setIncomeData(prev => 
        prev.map(income => 
          income.id === id 
            ? { ...income, ...updatedData, updatedAt: new Date().toISOString() }
            : income
        )
      );
      setEditingIncome(null);
    } catch (error) {
      console.error('Error editing income:', error);
    }
  };

  const handleDeleteIncome = async (id) => {
    try {
      setIncomeData(prev => prev.filter(income => income.id !== id));
    } catch (error) {
      console.error('Error deleting income:', error);
    }
  };

  const filteredData = incomeData.filter(income => {
    if (filter === 'all') return true;
    return income.category === filter;
  });

  const totalIncome = incomeData.reduce((sum, income) => sum + income.amount, 0);
  const monthlyIncome = incomeData
    .filter(income => income.isRecurring && income.recurringFrequency === 'monthly')
    .reduce((sum, income) => sum + income.amount, 0);

  const categories = [
    { value: 'all', label: 'All Income', icon: '💰' },
    { value: 'employment', label: 'Employment', icon: '💼' },
    { value: 'freelance', label: 'Freelance', icon: '🖥️' },
    { value: 'tutoring', label: 'Tutoring', icon: '📚' },
    { value: 'investment', label: 'Investment', icon: '📈' },
    { value: 'other', label: 'Other', icon: '💵' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-background-primary flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600 mx-auto mb-4"></div>
          <ThemedText variant="body" className="text-text-secondary">Loading income data...</ThemedText>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <ThemedText variant="h1" className="text-white mb-2">
                Income Management
              </ThemedText>
              <ThemedText variant="body" className="text-green-100">
                Track and manage your income sources
              </ThemedText>
            </div>
            <ThemedButton
              onClick={() => setShowForm(true)}
              variant="outline"
              className="bg-white/20 border-white text-white hover:bg-white hover:text-green-600"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Income
            </ThemedButton>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <ThemedCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <ThemedText variant="small" className="text-text-secondary mb-1">
                  Total Income
                </ThemedText>
                <ThemedText variant="h3" className="text-green-600 font-bold">
                  ${totalIncome.toLocaleString()}
                </ThemedText>
              </div>
              <DollarSign className="w-8 h-8 text-green-600" />
            </div>
          </ThemedCard>

          <ThemedCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <ThemedText variant="small" className="text-text-secondary mb-1">
                  Monthly Recurring
                </ThemedText>
                <ThemedText variant="h3" className="text-blue-600 font-bold">
                  ${monthlyIncome.toLocaleString()}
                </ThemedText>
              </div>
              <Calendar className="w-8 h-8 text-blue-600" />
            </div>
          </ThemedCard>

          <ThemedCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <ThemedText variant="small" className="text-text-secondary mb-1">
                  Income Sources
                </ThemedText>
                <ThemedText variant="h3" className="text-purple-600 font-bold">
                  {incomeData.length}
                </ThemedText>
              </div>
              <TrendingUp className="w-8 h-8 text-purple-600" />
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

        {/* Income Management Component */}
        <IncomeManagement
          onAddIncome={handleAddIncome}
          onEditIncome={handleEditIncome}
          onDeleteIncome={handleDeleteIncome}
          income={filteredData}
        />

        {/* Income Entry Form Modal */}
        <AnimatePresence>
          {showForm && (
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
                  <ThemedText variant="h3">Add Income Source</ThemedText>
                  <button
                    onClick={() => setShowForm(false)}
                    className="p-2 hover:bg-background-secondary rounded-lg transition-colors"
                  >
                    <Eye className="w-5 h-5" />
                  </button>
                </div>
                
                <IncomeEntryForm
                  onSubmit={handleAddIncome}
                  onCancel={() => setShowForm(false)}
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Edit Income Modal */}
        <AnimatePresence>
          {editingIncome && (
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
                  <ThemedText variant="h3">Edit Income Source</ThemedText>
                  <button
                    onClick={() => setEditingIncome(null)}
                    className="p-2 hover:bg-background-secondary rounded-lg transition-colors"
                  >
                    <Eye className="w-5 h-5" />
                  </button>
                </div>
                
                <IncomeEntryForm
                  initialData={editingIncome}
                  onSubmit={(data) => handleEditIncome(editingIncome.id, data)}
                  onCancel={() => setEditingIncome(null)}
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Income;