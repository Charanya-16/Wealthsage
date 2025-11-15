import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ThemedCard, ThemedButton, ThemedInput, ThemedText } from '../../components/ThemeProvider';

const Login = () => {
  const { login, resetPassword, error, setError, getUserRole } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [connectionStatus, setConnectionStatus] = useState('checking');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState('');
  const [forgotPasswordMessage, setForgotPasswordMessage] = useState('');
  const navigate = useNavigate();

  // Clear any existing errors on component mount
  useEffect(() => {
    setError('');
  }, [setError]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);
    setError('');

    try {
      const result = await login(formData.email, formData.password);

      console.log(result)
      // Navigate based on role
      const userRole = result.user.role;
      
      // Map roles to dashboard URLs
      const roleMap = {
        'Student': '/dashboard/student',
        'Professional': '/dashboard/professional',
        'Homemaker': '/dashboard/homemaker',
        'Elderly': '/dashboard/elderly',
        'Elder': '/dashboard/elderly',
        'Adult': '/dashboard/adult'
      };
      console.log(result)
      // Convert role to lowercase for matching
      // const roleLower = (userRole || '').toLowerCase();
      const dashboardUrl = roleMap[userRole] || '/dashboard/student';
      
      navigate(dashboardUrl);
    } catch (error) {
      console.error('Login error:', error);
      // Error is handled by AuthContext
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Google Sign-In
  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      setError('');

      // Get Google OAuth URL from backend
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/auth/google/url`);
      if (!response.ok) {
        throw new Error('Failed to get Google auth URL');
      }

      const data = await response.json();
      if (data.success && data.auth_url) {
        // Redirect to Google OAuth
        window.location.href = data.auth_url;
      } else {
        throw new Error('Failed to get Google auth URL');
      }
    } catch (error) {
      console.error('Google Sign-In error:', error);
      setError('Google Sign-In failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Forgot Password
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    
    console.log('Forgot password triggered with email:', forgotPasswordEmail);
    
    if (!forgotPasswordEmail) {
      setForgotPasswordMessage('Please enter your email address');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(forgotPasswordEmail)) {
      setForgotPasswordMessage('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    setForgotPasswordMessage('');

    try {
      console.log('Calling resetPassword function...');
      const result = await resetPassword(forgotPasswordEmail);
      console.log('Reset password result:', result);
      setForgotPasswordMessage('Password reset email sent successfully!');
      setForgotPasswordEmail(''); // Clear the input
      
      // Hide the forgot password form after 3 seconds
      setTimeout(() => {
        setShowForgotPassword(false);
        setForgotPasswordMessage('');
      }, 3000);
      
    } catch (error) {
      console.error('Forgot password error:', error);
      setForgotPasswordMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background-primary flex items-center justify-center p-4">
      {/* Professional Background Pattern */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-200/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary-200/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="relative w-full max-w-md wealth-animate-fade-in">
        {/* Logo and Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 wealth-gradient-primary rounded-3xl mb-6 shadow-xl">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <ThemedText variant="h2" className="text-3xl font-bold mb-3">
            <span className="bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
              Welcome Back
            </span>
          </ThemedText>
          <ThemedText variant="body" className="text-text-secondary">
            Sign in to your WealthSage account
          </ThemedText>
        </div>

        {/* Login Form */}
        <ThemedCard variant="elevated" className="p-8 backdrop-blur-sm">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Email Field */}
            <div className="wealth-form-group">
              <label htmlFor="email" className="wealth-label">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-text-tertiary" />
                </div>
                <ThemedInput
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  error={!!errors.email}
                  className="pl-12"
                  placeholder="Enter your email"
                />
              </div>
              {errors.email && (
                <ThemedText variant="small" className="mt-2 text-red-600">{errors.email}</ThemedText>
              )}
            </div>

            {/* Password Field */}
            <div className="wealth-form-group">
              <label htmlFor="password" className="wealth-label">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-text-tertiary" />
                </div>
                <ThemedInput
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleInputChange}
                  error={!!errors.password}
                  className="pl-12 pr-12"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-text-tertiary hover:text-text-secondary transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
              {errors.password && (
                <ThemedText variant="small" className="mt-2 text-red-600">{errors.password}</ThemedText>
              )}
            </div>

            {/* Forgot Password Link */}
            <div className="flex items-center justify-between">
              <ThemedButton
                type="button"
                onClick={() => setShowForgotPassword(!showForgotPassword)}
                variant="ghost"
                size="sm"
                className="text-sm font-medium"
              >
                Forgot password?
              </ThemedButton>
            </div>

            {/* Forgot Password Form */}
            {showForgotPassword && (
              <ThemedCard variant="accent" className="p-4 space-y-3">
                <ThemedText variant="small" className="font-medium text-primary-900">Reset Password</ThemedText>
                <ThemedText variant="caption" className="text-primary-700">
                  Enter your email address and we'll send you a link to reset your password.
                </ThemedText>
                <div className="flex space-x-2">
                  <ThemedInput
                    type="email"
                    value={forgotPasswordEmail}
                    onChange={(e) => setForgotPasswordEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="flex-1"
                    size="sm"
                  />
                  <ThemedButton
                    type="button"
                    onClick={handleForgotPassword}
                    disabled={isLoading}
                    variant="primary"
                    size="sm"
                    className="px-4 py-2"
                  >
                    {isLoading ? 'Sending...' : 'Send'}
                  </ThemedButton>
                </div>
                {forgotPasswordMessage && (
                  <p className={`text-xs ${forgotPasswordMessage.includes('successfully') ? 'text-green-600' : 'text-red-600'}`}>
                    {forgotPasswordMessage}
                  </p>
                )}
              </ThemedCard>
            )}

            {/* Submit Error */}
            {error && (
              <ThemedCard variant="subtle" className="p-4 bg-red-50 border-red-200">
                <ThemedText variant="small" className="text-red-600">{error}</ThemedText>
              </ThemedCard>
            )}

            {/* Submit Button */}
            <ThemedButton
              type="submit"
              disabled={isLoading}
              variant="primary"
              size="lg"
              className="w-full py-4 text-base font-semibold shadow-lg"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-3"></div>
                  Signing in...
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  Sign In
                  <ArrowRight className="ml-2 h-5 w-5" />
                </div>
              )}
            </ThemedButton>
          </form>

          {/* Google Sign-In */}
          {/* <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or continue with</span>
              </div>
            </div>

            <ThemedButton
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              variant="outline"
              size="lg"
              className="w-full mt-4 py-3 border-gray-300 hover:bg-gray-50"
            >
              <div className="flex items-center justify-center">
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Continue with Google
              </div>
            </ThemedButton>
          </div> */}

          {/* Sign Up Link */}
          <div className="mt-8 text-center">
            <ThemedText variant="small" className="text-text-secondary">
              Don't have an account?{' '}
              <Link
                to="/auth/signup"
                className="font-semibold text-primary-600 hover:text-primary-700 transition-colors"
              >
                Sign up for free
              </Link>
            </ThemedText>
          </div>
        </ThemedCard>

        {/* Demo Credentials */}
        <ThemedCard variant="accent" className="mt-8 p-6">
          <ThemedText variant="small" className="text-primary-800 font-semibold mb-4 text-center">
            🚀 Try Demo Accounts
          </ThemedText>
          <ThemedText variant="caption" className="text-primary-700 mb-4 text-center">
            Click any button below to automatically fill in demo credentials
          </ThemedText>
          
          <div className="grid grid-cols-1 gap-3">
            {/* Student Demo */}
            <ThemedButton
              type="button"
              onClick={() => {
                setFormData({
                  email: 'student.demo@wealthsage.com',
                  password: 'StudentPass123!'
                });
                setErrors({});
              }}
              variant="outline"
              size="sm"
              className="w-full justify-start text-left"
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 text-sm font-bold">S</span>
                </div>
                <div>
                  <div className="font-medium text-sm">Student Demo</div>
                  <div className="text-xs text-gray-500">Sumanth Kumar</div>
                </div>
              </div>
            </ThemedButton>

            {/* Professional Demo */}
            <ThemedButton
              type="button"
              onClick={() => {
                setFormData({
                  email: 'professional.demo@wealthsage.com',
                  password: 'ProfessionalPass123!'
                });
                setErrors({});
              }}
              variant="outline"
              size="sm"
              className="w-full justify-start text-left"
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 text-sm font-bold">P</span>
                </div>
                <div>
                  <div className="font-medium text-sm">Professional Demo</div>
                  <div className="text-xs text-gray-500">Navya Sharma</div>
                </div>
              </div>
            </ThemedButton>

            {/* Homemaker Demo */}
            <ThemedButton
              type="button"
              onClick={() => {
                setFormData({
                  email: 'homemaker.demo@wealthsage.com',
                  password: 'HomemakerPass123!'
                });
                setErrors({});
              }}
              variant="outline"
              size="sm"
              className="w-full justify-start text-left"
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-purple-600 text-sm font-bold">H</span>
                </div>
                <div>
                  <div className="font-medium text-sm">Homemaker Demo</div>
                  <div className="text-xs text-gray-500">Lakshmi Kumari</div>
                </div>
              </div>
            </ThemedButton>

            {/* Elderly Demo */}
            <ThemedButton
              type="button"
              onClick={() => {
                setFormData({
                  email: 'elderly.demo@wealthsage.com',
                  password: 'ElderlyPass123!'
                });
                setErrors({});
              }}
              variant="outline"
              size="sm"
              className="w-full justify-start text-left"
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                  <span className="text-orange-600 text-sm font-bold">E</span>
                </div>
                <div>
                  <div className="font-medium text-sm">Elderly Demo</div>
                  <div className="text-xs text-gray-500">Ramesh Patel</div>
                </div>
              </div>
            </ThemedButton>
          </div>

          <div className="mt-4 pt-4 border-t border-primary-200">
            <ThemedText variant="caption" className="text-primary-600 text-center">
              💡 Each demo account has different financial data and goals to showcase various user experiences
            </ThemedText>
          </div>
        </ThemedCard>
      </div>
    </div>
  );
};

export default Login;
