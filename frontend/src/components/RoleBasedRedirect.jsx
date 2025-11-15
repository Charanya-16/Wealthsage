import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ThemedText } from './ThemeProvider';
import { Sparkles } from 'lucide-react';
import { getFullGreetingMessage } from '../utils/greetings';

// Utility function to get dashboard URL based on role
const getDashboardUrl = (role) => {
  if (!role) return '/dashboard/student'; // default fallback

  // Convert role to lowercase for URL mapping
  const roleLower = role.toLowerCase();

  // Map roles to dashboard URLs
  const roleMap = {
    'student': '/dashboard/student',
    'professional': '/dashboard/professional',
    'homemaker': '/dashboard/homemaker',
    'elderly': '/dashboard/elderly',
    'elder': '/dashboard/elderly',
    'adult': '/dashboard/adult'
  };

  return roleMap[roleLower] || '/dashboard/student';
};

const RoleBasedRedirect = ({ children }) => {
  const { currentUser, userProfile, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Only redirect if user is logged in, profile is loaded, and not currently loading
    if (currentUser && userProfile && !loading) {
      const currentPath = window.location.pathname;

      // Check if user is already on their correct dashboard
      const correctDashboardUrl = getDashboardUrl(userProfile.role);

      // If user is not on their correct dashboard, redirect them
      if (currentPath !== correctDashboardUrl && !currentPath.startsWith('/dashboard/')) {
        navigate(correctDashboardUrl, { replace: true });
      }
    }
  }, [currentUser, userProfile, loading, navigate]);

  // Show loading while checking authentication and profile
  if (loading) {
    return (
      <div className="min-h-screen bg-background-primary flex items-center justify-center">
        <div className="text-center wealth-animate-fade-in">
          <div className="w-24 h-24 wealth-gradient-primary rounded-3xl flex items-center justify-center mb-8 mx-auto shadow-2xl animate-pulse">
            <Sparkles className="w-12 h-12 text-white" />
          </div>
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600 mx-auto mb-6"></div>
          <ThemedText variant="body" className="text-text-secondary font-medium">
            {userProfile ? `Loading your dashboard, ${userProfile.firstName || userProfile.first_name || 'there'}...` : 'Loading your dashboard...'}
          </ThemedText>
        </div>
      </div>
    );
  }

  return children;
};

export default RoleBasedRedirect; 