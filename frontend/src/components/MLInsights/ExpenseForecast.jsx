import React, { useState, useEffect } from 'react';
import { TrendingUp, Calendar, AlertCircle } from 'lucide-react';
import mlService from '../../services/mlService';

const ExpenseForecast = ({ daysAhead = 30 }) => {
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadForecast();
  }, [daysAhead]);

  const loadForecast = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('Loading expense forecast for', daysAhead, 'days');
      const result = await mlService.forecastExpenses(daysAhead);
      console.log('Forecast result:', result);
      setForecast(result);
      
      // Check if we got valid predictions
      if (result && result.success && result.predictions) {
        console.log('Number of predictions:', result.predictions.length);
        if (result.predictions.length > 0) {
          console.log('First prediction:', result.predictions[0]);
        }
      }
    } catch (err) {
      setError(err.message);
      console.error('Error loading forecast:', err);
      // Set forecast to null on error so we show the error message
      setForecast(null);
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

  const calculateTotal = () => {
    if (!forecast?.predictions) return 0;
    return forecast.predictions.reduce((sum, pred) => sum + pred.predicted_amount, 0);
  };

  const calculateAverage = () => {
    if (!forecast?.predictions || forecast.predictions.length === 0) return 0;
    return calculateTotal() / forecast.predictions.length;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-8 bg-gray-200 rounded w-1/2 mb-4"></div>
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

  if (!forecast || !forecast.success) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Expense Forecast</h3>
          <TrendingUp className="w-5 h-5 text-indigo-600" />
        </div>
        <p className="text-gray-600 text-sm">
          {forecast?.message || 'Insufficient data for forecasting. Add more expense records to enable predictions.'}
        </p>
        {forecast?.error && (
          <p className="text-red-600 text-xs mt-2">{forecast.error}</p>
        )}
      </div>
    );
  }

  // Check if predictions array is empty or all zeros
  if (!forecast.predictions || forecast.predictions.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Expense Forecast</h3>
          <TrendingUp className="w-5 h-5 text-indigo-600" />
        </div>
        <p className="text-gray-600 text-sm">
          No predictions available. The model may need more training data or there was an issue generating forecasts.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Expense Forecast</h3>
        <TrendingUp className="w-5 h-5 text-indigo-600" />
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-indigo-50 rounded-lg p-4">
          <p className="text-sm text-gray-600 mb-1">Total Forecast</p>
          <p className="text-xl font-bold text-indigo-600">{formatCurrency(calculateTotal())}</p>
        </div>
        <div className="bg-green-50 rounded-lg p-4">
          <p className="text-sm text-gray-600 mb-1">Daily Average</p>
          <p className="text-xl font-bold text-green-600">{formatCurrency(calculateAverage())}</p>
        </div>
        <div className="bg-blue-50 rounded-lg p-4">
          <p className="text-sm text-gray-600 mb-1">Days Forecasted</p>
          <p className="text-xl font-bold text-blue-600">{forecast.total_predictions || 0}</p>
        </div>
      </div>

      <div className="space-y-2 max-h-64 overflow-y-auto">
        {forecast.predictions?.slice(0, 10).map((pred, idx) => (
          <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded">
            <div className="flex items-center">
              <Calendar className="w-4 h-4 text-gray-400 mr-2" />
              <span className="text-sm text-gray-700">{pred.date}</span>
            </div>
            <span className="text-sm font-medium text-gray-900">
              {formatCurrency(pred.predicted_amount)}
            </span>
          </div>
        ))}
        {forecast.predictions?.length > 10 && (
          <p className="text-xs text-gray-500 text-center mt-2">
            Showing first 10 of {forecast.predictions.length} predictions
          </p>
        )}
      </div>
    </div>
  );
};

export default ExpenseForecast;

