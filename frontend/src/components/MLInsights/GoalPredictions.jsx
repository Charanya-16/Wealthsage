import React, { useState, useEffect } from 'react';
import { Target, TrendingUp, TrendingDown, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import mlService from '../../services/mlService';

const GoalPredictions = ({ goalId, goal }) => {
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (goalId) {
      loadPrediction();
    }
  }, [goalId]);

  const loadPrediction = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('Loading prediction for goalId:', goalId, 'goal:', goal);
      const result = await mlService.predictGoalAchievement(goalId);
      console.log('Prediction result:', result);
      setPrediction(result);
    } catch (err) {
      setError(err.message);
      console.error('Error loading prediction:', err);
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

  const getProbabilityColor = (probability) => {
    if (probability >= 0.7) return 'text-green-600';
    if (probability >= 0.5) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getProbabilityBgColor = (probability) => {
    if (probability >= 0.7) return 'bg-green-100';
    if (probability >= 0.5) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  if (loading) {
    return (
      <div>
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-3"></div>
          <div className="h-16 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <div className="flex items-center text-red-600 text-xs">
          <AlertCircle className="w-4 h-4 mr-2" />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  if (!prediction || !prediction.success) {
    return (
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-base font-semibold text-gray-900">AI Prediction</h3>
          <Target className="w-4 h-4 text-indigo-600" />
        </div>
        <p className="text-gray-600 text-xs">
          {prediction?.error || 'Unable to generate prediction. Please check your goal details.'}
        </p>
        {prediction && !prediction.success && (
          <p className="text-red-600 text-xs mt-2">
            Error: {JSON.stringify(prediction)}
          </p>
        )}
      </div>
    );
  }

  const pred = prediction.prediction;
  if (!pred) {
    return (
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-base font-semibold text-gray-900">AI Prediction</h3>
          <Target className="w-4 h-4 text-indigo-600" />
        </div>
        <p className="text-gray-600 text-xs">
          No prediction data available. Check console for details.
        </p>
      </div>
    );
  }
  
  let probability = typeof pred.probability === 'number' ? pred.probability : 0;
  const isAchievable = pred.achievable ?? false;
  
  // Ensure probability is never 0.0 unless explicitly set (e.g., goal already passed)
  if (probability === 0 && !pred.reason && !pred.error) {
    probability = 0.15; // Default minimum
    console.warn('Probability was 0.0, setting to minimum 0.15', pred);
  }
  
  console.log('Goal prediction data:', { pred, probability, isAchievable, rawProbability: pred.probability });

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-semibold text-gray-900">
          AI Prediction
        </h3>
        {isAchievable ? (
          <CheckCircle className="w-4 h-4 text-green-600" />
        ) : (
          <XCircle className="w-4 h-4 text-red-600" />
        )}
      </div>

      <div className={`rounded-lg p-3 mb-3 ${getProbabilityBgColor(probability)}`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-600 mb-1">Achievement Probability</p>
            <p className={`text-2xl font-bold ${getProbabilityColor(probability)}`}>
              {formatPercentage(probability)}
            </p>
            {pred.reason && (
              <p className="text-xs text-red-600 mt-1 font-medium">{pred.reason}</p>
            )}
            {probability < 0.2 && !pred.reason && (
              <p className="text-xs text-yellow-600 mt-1">Low probability - consider adjusting your goal</p>
            )}
          </div>
          {isAchievable ? (
            <TrendingUp className="w-6 h-6 text-green-600" />
          ) : (
            <TrendingDown className="w-6 h-6 text-red-600" />
          )}
        </div>
      </div>

      <div className="space-y-2 mb-3">
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
            <span className="text-gray-600">Target</span>
            <span className="font-medium text-xs">{formatCurrency(pred.target_amount || 0)}</span>
          </div>
          <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
            <span className="text-gray-600">Current</span>
            <span className="font-medium text-xs">{formatCurrency(pred.current_amount || 0)}</span>
          </div>
          <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
            <span className="text-gray-600">Needed</span>
            <span className="font-medium text-xs">{formatCurrency(pred.amount_needed || 0)}</span>
          </div>
          <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
            <span className="text-gray-600">Days Left</span>
            <span className={`font-medium text-xs ${(pred.days_remaining || 0) < 0 ? 'text-red-600' : ''}`}>
              {pred.days_remaining || 0}
            </span>
          </div>
        </div>
        {pred.days_remaining > 0 && (
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-gray-600">Required/Month</span>
              <span className="font-medium text-xs">
                {pred.required_monthly_savings && pred.required_monthly_savings < 999999999 
                  ? formatCurrency(pred.required_monthly_savings) 
                  : 'N/A'}
              </span>
            </div>
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-gray-600">Current/Month</span>
              <span className="font-medium text-xs">{formatCurrency(pred.current_monthly_savings || 0)}</span>
            </div>
          </div>
        )}
        {pred.shortfall > 0 && pred.shortfall < 999999999 && (
          <div className="flex items-center justify-between p-2 bg-red-50 rounded">
            <span className="text-xs text-red-600">Shortfall</span>
            <span className="font-medium text-xs text-red-600">{formatCurrency(pred.shortfall)}</span>
          </div>
        )}
      </div>

      {pred.recommendations && pred.recommendations.length > 0 && (
        <div className="mt-3">
          <h4 className="text-xs font-medium text-gray-900 mb-1">Recommendations</h4>
          <ul className="space-y-1">
            {pred.recommendations.map((rec, idx) => (
              <li key={idx} className="flex items-start text-xs text-gray-700">
                <span className="text-indigo-600 mr-1">•</span>
                <span className="flex-1">{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default GoalPredictions;

