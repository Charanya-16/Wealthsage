import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import emailService from '../services/emailService';

const EmailSettings = () => {
  const navigate = useNavigate();
  const [preferences, setPreferences] = useState({
    welcome_emails: true,
    goal_achievements: true,
    budget_alerts: true,
    weekly_summaries: true,
    marketing_emails: false,
    frequency: 'weekly'
  });
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadEmailPreferences();
  }, []);

  const loadEmailPreferences = () => {
    const prefs = emailService.getEmailPreferences();
    setPreferences(prefs);
  };

  const handlePreferenceChange = (key, value) => {
    setPreferences(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setMessage('');

    try {
      const success = emailService.updateEmailPreferences(preferences);
      if (success) {
        setMessage('Email preferences updated successfully!');
      } else {
        setError('Failed to update email preferences');
      }
    } catch (error) {
      setError('Failed to update email preferences');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestEmail = async (type) => {
    setIsLoading(true);
    setError('');
    setMessage('');

    try {
      const user = emailService.getCurrentUser();
      if (!user) {
        setError('User not found');
        return;
      }

      const testData = {
        user_email: user.email,
        user_name: user.display_name || user.first_name || 'User'
      };

      await emailService.sendEmailWithPreferences(type, testData);
      setMessage(`Test ${type} email sent successfully!`);
    } catch (error) {
      setError(`Failed to send test ${type} email: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const emailTemplates = emailService.getEmailTemplates();

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold text-gray-900">Email Settings</h1>
              <button
                onClick={() => navigate('/dashboard')}
                className="text-indigo-600 hover:text-indigo-500"
              >
                ← Back to Dashboard
              </button>
            </div>

            {message && (
              <div className="mb-4 rounded-md bg-green-50 p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-green-800">{message}</p>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="mb-4 rounded-md bg-red-50 p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-red-800">{error}</p>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSavePreferences} className="space-y-8">
              {/* Email Preferences */}
              <div>
                <h2 className="text-lg font-medium text-gray-900 mb-4">Email Preferences</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">Welcome Emails</h3>
                      <p className="text-sm text-gray-500">Receive welcome emails when you sign up</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={preferences.welcome_emails}
                        onChange={(e) => handlePreferenceChange('welcome_emails', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">Goal Achievement Notifications</h3>
                      <p className="text-sm text-gray-500">Get notified when you achieve your financial goals</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={preferences.goal_achievements}
                        onChange={(e) => handlePreferenceChange('goal_achievements', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">Budget Alerts</h3>
                      <p className="text-sm text-gray-500">Receive alerts when you're approaching or exceeding your budget</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={preferences.budget_alerts}
                        onChange={(e) => handlePreferenceChange('budget_alerts', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">Weekly Summaries</h3>
                      <p className="text-sm text-gray-500">Receive weekly financial summaries</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={preferences.weekly_summaries}
                        onChange={(e) => handlePreferenceChange('weekly_summaries', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">Marketing Emails</h3>
                      <p className="text-sm text-gray-500">Receive promotional emails and updates about new features</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={preferences.marketing_emails}
                        onChange={(e) => handlePreferenceChange('marketing_emails', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>
                </div>
              </div>

              {/* Email Frequency */}
              <div>
                <h2 className="text-lg font-medium text-gray-900 mb-4">Email Frequency</h2>
                <div className="space-y-3">
                  {['daily', 'weekly', 'monthly'].map((freq) => (
                    <label key={freq} className="flex items-center">
                      <input
                        type="radio"
                        name="frequency"
                        value={freq}
                        checked={preferences.frequency === freq}
                        onChange={(e) => handlePreferenceChange('frequency', e.target.value)}
                        className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                      />
                      <span className="ml-3 text-sm font-medium text-gray-700 capitalize">{freq}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Email Templates Preview */}
              <div>
                <h2 className="text-lg font-medium text-gray-900 mb-4">Email Templates</h2>
                <div className="space-y-4">
                  {Object.entries(emailTemplates).map(([type, template]) => (
                    <div key={type} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-medium text-gray-900 capitalize">
                            {type.replace('_', ' ')} Email
                          </h3>
                          <p className="text-sm text-gray-500">{template.preview}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleTestEmail(type)}
                          disabled={isLoading}
                          className="px-3 py-1 text-sm bg-indigo-100 text-indigo-700 rounded-md hover:bg-indigo-200 disabled:opacity-50"
                        >
                          Test Email
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Save Button */}
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50"
                >
                  {isLoading ? 'Saving...' : 'Save Preferences'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailSettings;
