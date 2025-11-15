import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, Sparkles, GraduationCap, Briefcase, Home, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ThemedCard, ThemedButton, ThemedInput, ThemedText } from '../../components/ThemeProvider';

const Signup = () => {
  const { signup, error, setError, getUserRole } = useAuth();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: '',
    agreeToTerms: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const roles = [
    { id: 'Student', label: 'Student', icon: GraduationCap, description: 'Access income opportunities, budgeting tools, and financial education' },
    { id: 'Professional', label: 'Professional', icon: Briefcase, description: 'Advanced investment tracking and career-focused financial planning' },
    { id: 'Homemaker', label: 'Homemaker', icon: Home, description: 'Family budgeting, savings goals, and household financial management' },
    { id: 'Elderly', label: 'Elderly', icon: Users, description: 'Retirement planning, healthcare budgeting, and legacy planning' }
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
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

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }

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

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.role) {
      newErrors.role = 'Please select your role';
    }

    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = 'You must agree to the terms and conditions';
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
      await signup(
        formData.email,
        formData.password,
        formData.firstName,
        formData.lastName,
        formData.role
      );

      // Navigate based on role
      // Map roles to dashboard URLs
      const roleMap = {
        'Student': '/dashboard/student',
        'Professional': '/dashboard/professional',
        'Homemaker': '/dashboard/homemaker',
        'Elderly': '/dashboard/elderly',
        'Elder': '/dashboard/elderly',
        'Adult': '/dashboard/adult'
      };
      
      const dashboardUrl = roleMap[formData.role] || '/dashboard/student';
      navigate(dashboardUrl);
    } catch (error) {
      console.error('Signup error:', error);
      // Error is handled by AuthContext
    } finally {
      setIsLoading(false);
    }
  };

  // Google Sign-In removed - using simple email/password only

  return (
    <div className="min-h-screen bg-background-primary flex items-center justify-center p-4">
      {/* Professional Background Pattern */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-200/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary-200/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="relative w-full max-w-lg">
        {/* Logo and Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 wealth-gradient-primary rounded-3xl mb-6 shadow-xl">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <ThemedText variant="h1" className="text-3xl font-bold mb-2">
            <span className="bg-gradient-to-r from-primary-600 via-secondary-600 to-primary-700 bg-clip-text text-transparent">
              Join WealthSage
            </span>
          </ThemedText>
          <ThemedText variant="body" className="text-text-secondary">Start your financial journey today</ThemedText>
        </div>

        {/* Signup Form */}
        <ThemedCard variant="elevated" className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Role Selection - Required for both methods */}
            <div>
              <ThemedText variant="small" className="block font-medium text-text-primary mb-3">
                Choose Your Role *
              </ThemedText>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {roles.map((role) => {
                  const IconComponent = role.icon;
                  return (
                    <div
                      key={role.id}
                      className={`
                        relative cursor-pointer rounded-xl border-2 p-4 transition-all duration-200
                        ${formData.role === role.id
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-primary-200 hover:border-primary-300 bg-background-secondary'
                        }
                      `}
                      onClick={() => setFormData(prev => ({ ...prev, role: role.id }))}
                    >
                      <div className="flex items-start space-x-3">
                        <div className={`
                          p-2 rounded-lg
                          ${formData.role === role.id ? 'bg-primary-100' : 'bg-primary-50'}
                        `}>
                          <IconComponent className={`
                            h-5 w-5
                            ${formData.role === role.id ? 'text-primary-600' : 'text-text-tertiary'}
                          `} />
                        </div>
                        <div className="flex-1">
                          <ThemedText variant="small" className={`
                            font-medium
                            ${formData.role === role.id ? 'text-primary-900' : 'text-text-primary'}
                          `}>
                            {role.label}
                          </ThemedText>
                          <ThemedText variant="caption" className={`
                            mt-1
                            ${formData.role === role.id ? 'text-primary-700' : 'text-text-secondary'}
                          `}>
                            {role.description}
                          </ThemedText>
                        </div>
                      </div>
                      {formData.role === role.id && (
                        <div className="absolute top-2 right-2">
                          <div className="w-4 h-4 bg-primary-500 rounded-full flex items-center justify-center">
                            <span className="text-white text-xs">✓</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {errors.role && (
                <ThemedText variant="caption" className="mt-2 text-red-600">{errors.role}</ThemedText>
              )}
            </div>

            {/* Google Sign-In removed - using simple email/password authentication only */}

            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <ThemedText variant="small" className="block font-medium text-text-primary mb-2">
                  First Name
                </ThemedText>
                <ThemedInput
                  id="firstName"
                  name="firstName"
                  type="text"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  placeholder="John"
                  icon={User}
                  error={errors.firstName}
                />
                {errors.firstName && (
                  <ThemedText variant="caption" className="mt-1 text-red-600">{errors.firstName}</ThemedText>
                )}
              </div>

              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">
                  Last Name
                </label>
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  className={`
                    block w-full px-3 py-3 border rounded-xl shadow-sm placeholder-gray-400
                    focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500
                    transition-all duration-200
                    ${errors.lastName ? 'border-red-300 bg-red-50' : 'border-gray-300 bg-white'}
                  `}
                  placeholder="Doe"
                />
                {errors.lastName && (
                  <p className="mt-1 text-xs text-red-600">{errors.lastName}</p>
                )}
              </div>
            </div>

            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`
                    block w-full pl-10 pr-3 py-3 border rounded-xl shadow-sm placeholder-gray-400
                    focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500
                    transition-all duration-200
                    ${errors.email ? 'border-red-300 bg-red-50' : 'border-gray-300 bg-white'}
                  `}
                  placeholder="john@university.edu"
                />
              </div>
              {errors.email && (
                <p className="mt-2 text-sm text-red-600">{errors.email}</p>
              )}
            </div>

            {/* Password Fields */}
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleInputChange}
                    className={`
                      block w-full pl-10 pr-10 py-3 border rounded-xl shadow-sm placeholder-gray-400
                      focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500
                      transition-all duration-200
                      ${errors.password ? 'border-red-300 bg-red-50' : 'border-gray-300 bg-white'}
                    `}
                    placeholder="Create a strong password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-2 text-sm text-red-600">{errors.password}</p>
                )}
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className={`
                      block w-full pl-10 pr-10 py-3 border rounded-xl shadow-sm placeholder-gray-400
                      focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500
                      transition-all duration-200
                      ${errors.confirmPassword ? 'border-red-300 bg-red-50' : 'border-gray-300 bg-white'}
                    `}
                    placeholder="Confirm your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-2 text-sm text-red-600">{errors.confirmPassword}</p>
                )}
              </div>
            </div>

            {/* Terms Agreement */}
            <div>
              <div className="flex items-start">
                <input
                  id="agreeToTerms"
                  name="agreeToTerms"
                  type="checkbox"
                  checked={formData.agreeToTerms}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-primary-300 rounded mt-1"
                />
                <label htmlFor="agreeToTerms" className="ml-3 block text-sm text-gray-700">
                  I agree to the{' '}
                  <Link to="/terms" className="text-primary-600 hover:text-primary-700 font-medium">
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link to="/privacy" className="text-primary-600 hover:text-primary-700 font-medium">
                    Privacy Policy
                  </Link>
                </label>
              </div>
              {errors.agreeToTerms && (
                <p className="mt-2 text-sm text-red-600">{errors.agreeToTerms}</p>
              )}
            </div>

            {/* Submit Error */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <ThemedButton
              type="submit"
              disabled={isLoading}
              variant="primary"
              size="lg"
              className="w-full py-4 text-base font-semibold shadow-xl hover:shadow-2xl transform hover:scale-105"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-3"></div>
                  Creating account...
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  Create Account
                  <ArrowRight className="ml-2 h-5 w-5" />
                </div>
              )}
            </ThemedButton>
          </form>

          {/* Sign In Link */}
          <div className="mt-8 text-center">
            <ThemedText variant="small" className="text-text-secondary">
              Already have an account?{' '}
              <Link
                to="/auth/login"
                className="font-semibold text-primary-600 hover:text-primary-700 transition-colors"
              >
                Sign in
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
            Want to explore first? Use these demo accounts to see different user experiences
          </ThemedText>
          
          <div className="grid grid-cols-1 gap-3">
            {/* Student Demo */}
            <Link to="/auth/login">
              <ThemedButton
                type="button"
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
                    <div className="text-xs text-gray-500">Sarah Chen - Try student features</div>
                  </div>
                </div>
              </ThemedButton>
            </Link>

            {/* Professional Demo */}
            <Link to="/auth/login">
              <ThemedButton
                type="button"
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
                    <div className="text-xs text-gray-500">Michael Rodriguez - Full features</div>
                  </div>
                </div>
              </ThemedButton>
            </Link>

            {/* Homemaker Demo */}
            <Link to="/auth/login">
              <ThemedButton
                type="button"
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
                    <div className="text-xs text-gray-500">Jennifer Williams - Family focus</div>
                  </div>
                </div>
              </ThemedButton>
            </Link>

            {/* Elderly Demo */}
            <Link to="/auth/login">
              <ThemedButton
                type="button"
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
                    <div className="text-xs text-gray-500">Robert Johnson - Retirement focus</div>
                  </div>
                </div>
              </ThemedButton>
            </Link>
          </div>

          <div className="mt-4 pt-4 border-t border-primary-200">
            <ThemedText variant="caption" className="text-primary-600 text-center">
              💡 Each demo account showcases different financial scenarios and user interfaces
            </ThemedText>
          </div>
        </ThemedCard>
      </div>
    </div>
  );
};

export default Signup;
