import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import { ThemedCard, ThemedText } from '../../components/ThemeProvider';
import { useAuth } from '../../context/AuthContext';

const GoogleCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [status, setStatus] = useState('processing'); // processing, success, error
  const [message, setMessage] = useState('Processing Google authentication...');

  useEffect(() => {
    handleGoogleCallback();
  }, []);

  const handleGoogleCallback = async () => {
    try {
      const code = searchParams.get('code');
      const error = searchParams.get('error');

      if (error) {
        setStatus('error');
        setMessage('Google authentication was cancelled or failed.');
        setTimeout(() => navigate('/auth/login'), 3000);
        return;
      }

      if (!code) {
        setStatus('error');
        setMessage('No authorization code received from Google.');
        setTimeout(() => navigate('/auth/login'), 3000);
        return;
      }

      // Send code to backend for verification
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/auth/google/callback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code }),
      });

      if (!response.ok) {
        throw new Error('Failed to verify Google authentication');
      }

      const data = await response.json();

      if (data.success && data.user && data.token) {
        // Store session data
        localStorage.setItem('session_token', data.token);
        localStorage.setItem('user_data', JSON.stringify(data.user));

        setStatus('success');
        setMessage('Successfully signed in with Google!');

        // Navigate to appropriate dashboard based on role
        setTimeout(() => {
          const userRole = data.user.role?.toLowerCase();
          
          // Map roles to dashboard URLs
          const roleMap = {
            'student': '/dashboard/student',
            'professional': '/dashboard/professional',
            'homemaker': '/dashboard/homemaker',
            'elderly': '/dashboard/elderly',
            'elder': '/dashboard/elderly',
            'adult': '/dashboard/adult'
          };
          
          const dashboardUrl = roleMap[userRole] || '/dashboard/student';
          navigate(dashboardUrl);
        }, 2000);
      } else {
        throw new Error(data.message || 'Authentication failed');
      }
    } catch (error) {
      console.error('Google callback error:', error);
      setStatus('error');
      setMessage(error.message || 'Authentication failed. Please try again.');
      setTimeout(() => navigate('/auth/login'), 3000);
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'processing':
        return <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />;
      case 'success':
        return <CheckCircle className="w-8 h-8 text-green-600" />;
      case 'error':
        return <XCircle className="w-8 h-8 text-red-600" />;
      default:
        return <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'processing':
        return 'text-blue-600';
      case 'success':
        return 'text-green-600';
      case 'error':
        return 'text-red-600';
      default:
        return 'text-blue-600';
    }
  };

  return (
    <div className="min-h-screen bg-background-primary flex items-center justify-center p-4">
      <ThemedCard variant="elevated" className="p-8 max-w-md w-full text-center">
        <div className="flex flex-col items-center space-y-4">
          {getStatusIcon()}
          
          <ThemedText variant="h2" className={`text-xl font-semibold ${getStatusColor()}`}>
            {status === 'processing' && 'Processing...'}
            {status === 'success' && 'Success!'}
            {status === 'error' && 'Error'}
          </ThemedText>
          
          <ThemedText variant="body" className="text-text-secondary">
            {message}
          </ThemedText>

          {status === 'processing' && (
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
            </div>
          )}

          {status === 'error' && (
            <button
              onClick={() => navigate('/auth/login')}
              className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              Back to Login
            </button>
          )}
        </div>
      </ThemedCard>
    </div>
  );
};

export default GoogleCallback;

