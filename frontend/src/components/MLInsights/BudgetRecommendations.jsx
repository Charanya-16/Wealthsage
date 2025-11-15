import React, { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, Target, AlertCircle } from 'lucide-react';
import mlService from '../../services/mlService';

const BudgetRecommendations = () => {
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadRecommendations();
  }, []);

  const loadRecommendations = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await mlService.getBudgetRecommendations();
      setRecommendations(result);
    } catch (err) {
      setError(err.message);
      console.error('Error loading recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatPercentage = (value) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center text-red-600">
          <AlertCircle className="w-5 h-5 mr-2" />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  if (!recommendations || !recommendations.success) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Budget Recommendations</h3>
          <Target className="w-5 h-5 text-indigo-600" />
        </div>
        <p className="text-gray-600 text-sm">
          {recommendations?.error || 'Unable to generate recommendations. Please add income and expense data.'}
        </p>
      </div>
    );
  }

  const rec = recommendations.recommendations;
  const budgets = rec.recommended_budgets || {};

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Budget Recommendations</h3>
        <Target className="w-5 h-5 text-indigo-600" />
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4">
        <div className="bg-indigo-50 rounded-lg p-4">
          <p className="text-sm text-gray-600 mb-1">Monthly Income</p>
          <p className="text-xl font-bold text-indigo-600">{formatCurrency(rec.monthly_income || 0)}</p>
        </div>
        <div className="bg-green-50 rounded-lg p-4">
          <p className="text-sm text-gray-600 mb-1">Recommended Savings Rate</p>
          <p className="text-xl font-bold text-green-600">{formatPercentage(rec.recommended_savings_rate || 0)}</p>
        </div>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {Object.entries(budgets).map(([category, data]) => (
          <div key={category} className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-gray-900 capitalize">{category}</h4>
              <span className="text-lg font-bold text-indigo-600">
                {formatCurrency(data.recommended || 0)}
              </span>
            </div>
            {data.current_avg > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Current Average:</span>
                <span className="text-gray-700">{formatCurrency(data.current_avg)}</span>
              </div>
            )}
            {data.transaction_count > 0 && (
              <div className="flex items-center justify-between text-sm mt-1">
                <span className="text-gray-600">Transactions:</span>
                <span className="text-gray-700">{data.transaction_count}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {rec.recommended_savings_amount > 0 && (
        <div className="mt-4 p-4 bg-green-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Recommended Monthly Savings</p>
              <p className="text-xl font-bold text-green-600">
                {formatCurrency(rec.recommended_savings_amount)}
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-600" />
          </div>
        </div>
      )}
    </div>
  );
};

export default BudgetRecommendations;

