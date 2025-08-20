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

      // Navigate based on role
      const userRole = getUserRole();
      if (userRole === 'Student') {
        navigate('/dashboard/student');
      } else {
        navigate('/dashboard/other');
      }
    } catch (error) {
      console.error('Login error:', error);
      // Error is handled by AuthContext
    } finally {
      setIsLoading(false);
    }
  };

  // Google Sign-In removed - using simple email/password only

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

          {/* Google Sign-In removed - using simple email/password authentication only */}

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
          <ThemedText variant="small" className="text-primary-800 font-semibold mb-3">Demo Credentials:</ThemedText>
          <ThemedText variant="caption" className="text-primary-700 leading-relaxed">
            Email: demo@wealthsage.com<br />
            Password: demo123
          </ThemedText>
        </ThemedCard>
      </div>
    </div>
  );
};

export default Login;
