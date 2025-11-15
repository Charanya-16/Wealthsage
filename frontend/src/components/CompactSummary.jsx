import React from 'react';
import { motion } from 'framer-motion';
import {
  DollarSign,
  BarChart3,
  Plus,
  CreditCard,
  TrendingUp
} from 'lucide-react';
import { ThemedCard, ThemedText } from './ThemeProvider';

const CompactSummary = ({
  totalOpportunities,
  savedOpportunities,
  totalIncome,
  incomeEntries,
  onAddIncomeClick,
  totalExpenses = 0,
  stockHoldingsCount = 0
}) => {
  const stats = [
    {
      icon: DollarSign,
      value: `₹${totalIncome.toLocaleString()}`,
      label: 'Income',
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      icon: CreditCard,
      value: `₹${totalExpenses.toLocaleString()}`,
      label: 'Expenses',
      color: 'text-red-600',
      bgColor: 'bg-red-100'
    }
  ];

  // Only add Stock Holdings if count is greater than 0
  if (stockHoldingsCount > 0) {
    stats.push({
      icon: TrendingUp,
      value: stockHoldingsCount,
      label: 'Stock Holdings',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6 }}
      className="w-full max-w-sm"
    >
      <ThemedCard className="p-4 bg-white/90 backdrop-blur-sm border border-gray-200 shadow-lg">
        {/* Header */}
        <div className="flex items-center space-x-2 mb-4">
          <div className="p-1.5 bg-primary-100 rounded-lg">
            <BarChart3 className="h-4 w-4 text-primary-600" />
          </div>
          <ThemedText variant="h5" className="font-bold text-gray-800">
            Quick Summary
          </ThemedText>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-3">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="text-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200"
            >
              <div className={`inline-flex items-center justify-center w-8 h-8 ${stat.bgColor} rounded-lg mb-2`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
              <div className="space-y-1">
                <ThemedText variant="h6" className="font-bold text-gray-900 text-sm">
                  {stat.value}
                </ThemedText>
                <ThemedText variant="small" className="text-gray-600 text-xs">
                  {stat.label}
                </ThemedText>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Quick Add Income Button */}
        <div className="mt-4 pt-3 border-t border-gray-200">
          <button
            onClick={onAddIncomeClick}
            className="w-full flex items-center justify-center space-x-2 py-2 px-3 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors duration-200"
          >
            <Plus className="h-4 w-4" />
            <span>Add Income</span>
          </button>

          <div className="flex items-center justify-between text-xs text-gray-600 mt-2">
            <span>{incomeEntries.length} entries</span>
          </div>
        </div>
      </ThemedCard>
    </motion.div>
  );
};

export default CompactSummary;
