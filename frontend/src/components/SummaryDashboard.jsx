import React from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  Bookmark, 
  DollarSign, 
  TrendingUp, 
  Target,
  PieChart,
  Calendar,
  Award
} from 'lucide-react';
import { ThemedCard, ThemedText } from './ThemeProvider';

const SummaryDashboard = ({ 
  totalOpportunities, 
  savedOpportunities, 
  totalIncome, 
  incomeEntries,
  activeFilter 
}) => {
  // Calculate statistics
  const totalSaved = savedOpportunities.size;
  const totalSavings = totalIncome; // For now, savings = income (no expenses)
  const averageIncome = incomeEntries.length > 0 ? totalIncome / incomeEntries.length : 0;
  
  // Income by type breakdown
  const incomeByType = incomeEntries.reduce((acc, entry) => {
    acc[entry.type] = (acc[entry.type] || 0) + entry.amount;
    return acc;
  }, {});

  const dashboardStats = [
    {
      title: 'Total Opportunities',
      value: totalOpportunities,
      subtitle: activeFilter === 'all' ? 'All categories' : `${activeFilter} only`,
      icon: Target,
      color: 'blue',
      gradient: 'from-blue-500 to-blue-600'
    },
    {
      title: 'Saved Opportunities',
      value: totalSaved,
      subtitle: `${totalSaved > 0 ? ((totalSaved / totalOpportunities) * 100).toFixed(1) : 0}% of total`,
      icon: Bookmark,
      color: 'purple',
      gradient: 'from-purple-500 to-purple-600'
    },
    {
      title: 'Total Income',
      value: `₹${totalIncome.toLocaleString()}`,
      subtitle: `${incomeEntries.length} entries`,
      icon: DollarSign,
      color: 'green',
      gradient: 'from-green-500 to-green-600'
    },
    {
      title: 'Total Savings',
      value: `₹${totalSavings.toLocaleString()}`,
      subtitle: 'Income - Expenses (0)',
      icon: TrendingUp,
      color: 'emerald',
      gradient: 'from-emerald-500 to-emerald-600'
    }
  ];

  const incomeTypeStats = Object.entries(incomeByType).map(([type, amount]) => ({
    type: type.charAt(0).toUpperCase() + type.slice(1),
    amount,
    percentage: totalIncome > 0 ? (amount / totalIncome) * 100 : 0,
    icon: getIncomeTypeIcon(type)
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <div className="p-2 bg-primary-100 rounded-xl">
          <BarChart3 className="h-6 w-6 text-primary-600" />
        </div>
        <div>
          <ThemedText variant="h2" className="font-bold text-primary-800">
            📊 Summary Dashboard
          </ThemedText>
          <ThemedText variant="small" className="text-primary-600">
            Your financial and opportunity overview
          </ThemedText>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {dashboardStats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <ThemedCard className="p-4 bg-white border border-gray-200 hover:shadow-lg transition-shadow duration-200">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <div className={`p-2 bg-gradient-to-r ${stat.gradient} rounded-lg`}>
                      <stat.icon className="h-4 w-4 text-white" />
                    </div>
                    <ThemedText variant="small" className="font-medium text-gray-600">
                      {stat.title}
                    </ThemedText>
                  </div>
                  <ThemedText variant="h3" className="font-bold text-gray-900 mb-1">
                    {stat.value}
                  </ThemedText>
                  <ThemedText variant="small" className="text-gray-500">
                    {stat.subtitle}
                  </ThemedText>
                </div>
              </div>
            </ThemedCard>
          </motion.div>
        ))}
      </div>

      {/* Income Breakdown */}
      {incomeEntries.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <ThemedCard className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200">
            <div className="flex items-center space-x-3 mb-4">
              <PieChart className="h-5 w-5 text-gray-600" />
              <ThemedText variant="h4" className="font-bold text-gray-800">
                Income Breakdown
              </ThemedText>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {incomeTypeStats.map((stat, index) => (
                <div key={stat.type} className="flex items-center space-x-3 p-3 bg-white rounded-lg">
                  <div className="text-2xl">{stat.icon}</div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">{stat.type}</span>
                      <span className="text-sm font-bold text-gray-900">
                        ₹{stat.amount.toLocaleString()}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-primary-500 to-secondary-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${stat.percentage}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-gray-500 mt-1">
                      {stat.percentage.toFixed(1)}% of total
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Additional Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-4 border-t border-gray-200">
              <div className="text-center">
                <div className="flex items-center justify-center space-x-2 mb-1">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <span className="text-sm font-medium text-gray-600">Average per Entry</span>
                </div>
                <span className="text-lg font-bold text-gray-900">
                  ₹{averageIncome.toLocaleString()}
                </span>
              </div>
              
              <div className="text-center">
                <div className="flex items-center justify-center space-x-2 mb-1">
                  <Award className="h-4 w-4 text-gray-500" />
                  <span className="text-sm font-medium text-gray-600">Highest Entry</span>
                </div>
                <span className="text-lg font-bold text-gray-900">
                  ₹{Math.max(...incomeEntries.map(e => e.amount), 0).toLocaleString()}
                </span>
              </div>
              
              <div className="text-center">
                <div className="flex items-center justify-center space-x-2 mb-1">
                  <TrendingUp className="h-4 w-4 text-gray-500" />
                  <span className="text-sm font-medium text-gray-600">Savings Rate</span>
                </div>
                <span className="text-lg font-bold text-green-600">100%</span>
                <span className="text-xs text-gray-500 block">(No expenses tracked)</span>
              </div>
            </div>
          </ThemedCard>
        </motion.div>
      )}

      {/* Empty State */}
      {incomeEntries.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <ThemedCard className="p-8 text-center bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <DollarSign className="h-8 w-8 text-blue-600" />
            </div>
            <ThemedText variant="h4" className="font-bold text-blue-800 mb-2">
              Start Tracking Your Income
            </ThemedText>
            <ThemedText variant="body" className="text-blue-600 mb-4">
              Add your first income entry to see detailed analytics and breakdowns
            </ThemedText>
          </ThemedCard>
        </motion.div>
      )}
    </div>
  );
};

// Helper function to get income type icons
function getIncomeTypeIcon(type) {
  const icons = {
    freelancing: '💻',
    scholarship: '🎓',
    hackathon: '🏆',
    'part-time': '👔',
    other: '💰'
  };
  return icons[type] || '💰';
}

export default SummaryDashboard;
