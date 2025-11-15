import React, { useState } from 'react';
import { Sparkles, Loader2, CheckCircle, XCircle } from 'lucide-react';
import mlService from '../../services/mlService';

const ExpenseClassifier = ({ onCategorySelected }) => {
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleClassify = async () => {
    if (!description.trim()) {
      setError('Please enter a description');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setResult(null);
      const response = await mlService.classifyExpense(description);
      
      if (response.success && response.prediction) {
        setResult(response.prediction);
        if (onCategorySelected) {
          onCategorySelected(response.prediction.category);
        }
      } else {
        setError(response.error || 'Failed to classify expense');
      }
    } catch (err) {
      setError(err.message || 'Failed to classify expense');
      console.error('Error classifying expense:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !loading) {
      handleClassify();
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Auto-Categorize Expense</h3>
        <Sparkles className="w-5 h-5 text-indigo-600" />
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Expense Description
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="e.g., Grocery shopping at supermarket"
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            disabled={loading}
          />
          <button
            onClick={handleClassify}
            disabled={loading || !description.trim()}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              'Classify'
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center text-red-700">
          <XCircle className="w-5 h-5 mr-2" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {result && (
        <div className="space-y-3">
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Predicted Category</span>
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-lg font-bold text-green-700 capitalize">{result.category}</p>
            <p className="text-sm text-gray-600 mt-1">
              Confidence: {(result.confidence * 100).toFixed(1)}%
            </p>
          </div>

          {result.all_probabilities && Object.keys(result.all_probabilities).length > 1 && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Other Possible Categories</p>
              <div className="space-y-1">
                {Object.entries(result.all_probabilities)
                  .filter(([cat]) => cat !== result.category)
                  .map(([category, prob]) => (
                    <div
                      key={category}
                      className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm"
                    >
                      <span className="capitalize text-gray-700">{category}</span>
                      <span className="text-gray-600">{(prob * 100).toFixed(1)}%</span>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}

      <p className="text-xs text-gray-500 mt-4">
        Enter an expense description and let AI automatically categorize it for you.
      </p>
    </div>
  );
};

export default ExpenseClassifier;

