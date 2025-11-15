import React, { useState, useEffect } from 'react';
import { AlertTriangle, X, Info } from 'lucide-react';
import mlService from '../../services/mlService';

const AnomalyAlerts = () => {
  const [anomalies, setAnomalies] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadAnomalies();
  }, []);

  const loadAnomalies = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await mlService.getExpenseAnomalies();
      setAnomalies(result);
    } catch (err) {
      setError(err.message);
      console.error('Error loading anomalies:', err);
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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-20 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center text-red-600">
          <AlertTriangle className="w-5 h-5 mr-2" />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  if (!anomalies || !anomalies.success) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Anomaly Detection</h3>
          <AlertTriangle className="w-5 h-5 text-yellow-600" />
        </div>
        <div className="flex items-center text-gray-600">
          <Info className="w-4 h-4 mr-2" />
          <p className="text-sm">
            {anomalies?.message || 'No anomalies detected. All expenses look normal.'}
          </p>
        </div>
      </div>
    );
  }

  const anomalyList = anomalies.anomalies || [];

  if (anomalyList.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Anomaly Detection</h3>
          <AlertTriangle className="w-5 h-5 text-green-600" />
        </div>
        <div className="flex items-center text-green-600">
          <Info className="w-4 h-4 mr-2" />
          <p className="text-sm">No anomalies detected. All expenses look normal.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Anomaly Detection</h3>
        <div className="flex items-center">
          <AlertTriangle className="w-5 h-5 text-yellow-600 mr-2" />
          <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded">
            {anomalyList.length} {anomalyList.length === 1 ? 'Anomaly' : 'Anomalies'}
          </span>
        </div>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {anomalyList.map((anomaly, idx) => (
          <div
            key={idx}
            className="border-l-4 border-yellow-400 bg-yellow-50 p-4 rounded-r"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center mb-2">
                  <span className="text-sm font-medium text-gray-900">
                    {formatCurrency(anomaly.amount)}
                  </span>
                  <span className="ml-2 text-xs text-gray-500">
                    {anomaly.category}
                  </span>
                </div>
                <p className="text-sm text-gray-700 mb-1">{anomaly.description || 'No description'}</p>
                <p className="text-xs text-gray-600 mb-2">{formatDate(anomaly.date)}</p>
                <p className="text-xs text-yellow-800 bg-yellow-100 px-2 py-1 rounded inline-block">
                  {anomaly.reason}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AnomalyAlerts;

