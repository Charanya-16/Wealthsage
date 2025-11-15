import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './components/ThemeProvider';
import ProtectedRoute from './components/ProtectedRoute';
import RoleBasedRedirect from './components/RoleBasedRedirect';
import './style.css';

// Lazy load pages for better performance
const LandingPage = lazy(() => import('./pages/LandingPage'));
const StudentDashboard = lazy(() => import('./pages/StudentDashboard'));
const ProfessionalDashboard = lazy(() => import('./pages/ProfessionalDashboard'));
const HomemakerDashboard = lazy(() => import('./pages/HomemakerDashboard'));
const ElderlyDashboard = lazy(() => import('./pages/ElderlyDashboard'));
const OtherRolesDashboard = lazy(() => import('./pages/OtherRolesDashboard'));

// Auth pages
const Login = lazy(() => import('./pages/auth/Login'));
const Signup = lazy(() => import('./pages/auth/Signup'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'));
const GoogleCallback = lazy(() => import('./pages/auth/GoogleCallback'));
const TestAuth = lazy(() => import('./pages/TestAuth'));
const AdminPanel = lazy(() => import('./pages/AdminPanel'));
const TestPage = lazy(() => import('./pages/TestPage'));

// Main pages
const Income = lazy(() => import('./pages/Income'));
const Budget = lazy(() => import('./pages/Budget'));
const Investments = lazy(() => import('./pages/Investments'));
const Savings = lazy(() => import('./pages/Savings'));
const Rewards = lazy(() => import('./pages/Rewards'));
const Profile = lazy(() => import('./pages/Profile'));
const Notifications = lazy(() => import('./pages/Notifications'));

// Professional Loading component
const PageLoader = () => (
  <div className="min-h-screen bg-background-primary flex items-center justify-center">
    <div className="text-center wealth-animate-fade-in">
      <div className="w-20 h-20 wealth-gradient-primary rounded-3xl flex items-center justify-center mb-6 mx-auto shadow-xl animate-pulse">
        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      </div>
      <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-200 border-t-primary-600 mx-auto mb-6"></div>
      <h3 className="text-text-primary font-secondary font-semibold text-xl mb-2">Loading WealthSage</h3>
      <p className="text-text-secondary font-medium">Preparing your financial journey</p>
    </div>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <Router>
          <ThemeProvider>
            <div className="min-h-screen">
              <Suspense fallback={<PageLoader />}>
              <Routes>
              {/* Public Routes */}
              <Route path="/" element={
                <RoleBasedRedirect>
                  <LandingPage />
                </RoleBasedRedirect>
              } />
              <Route path="/auth/login" element={<Login />} />
              <Route path="/auth/signup" element={<Signup />} />
              <Route path="/auth/forgot-password" element={<ForgotPassword />} />
              {/* Reset Password routes (support both paths) */}
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/auth/reset-password" element={<ResetPassword />} />
              <Route path="/auth/callback" element={<GoogleCallback />} />
              <Route path="/test-auth" element={<TestAuth />} />
              <Route path="/admin" element={<AdminPanel />} />

              {/* Demo Routes - No Authentication Required */}
              <Route path="/demo/student" element={<StudentDashboard />} />
              <Route path="/demo/professional" element={<ProfessionalDashboard />} />
              <Route path="/demo/homemaker" element={<HomemakerDashboard />} />
              <Route path="/demo/elderly" element={<ElderlyDashboard />} />
              <Route path="/demo/other" element={<OtherRolesDashboard />} />

              {/* Protected Routes - Role-Based Dashboards */}
              <Route path="/dashboard/student" element={
                <ProtectedRoute>
                  <StudentDashboard />
                </ProtectedRoute>
              } />

              <Route path="/dashboard/professional" element={
                <ProtectedRoute>
                  <ProfessionalDashboard />
                </ProtectedRoute>
              } />

              <Route path="/dashboard/homemaker" element={
                <ProtectedRoute>
                  <HomemakerDashboard />
                </ProtectedRoute>
              } />

              <Route path="/dashboard/elderly" element={
                <ProtectedRoute>
                  <ElderlyDashboard />
                </ProtectedRoute>
              } />

              <Route path="/dashboard/elder" element={
                <ProtectedRoute>
                  <ElderlyDashboard />
                </ProtectedRoute>
              } />

              <Route path="/dashboard/adult" element={
                <ProtectedRoute>
                  <ProfessionalDashboard />
                </ProtectedRoute>
              } />

              {/* Fallback for other roles */}
              <Route path="/dashboard/other" element={
                <ProtectedRoute>
                  <OtherRolesDashboard />
                </ProtectedRoute>
              } />

              {/* Test page */}
              <Route path="/test" element={<TestPage />} />

              {/* Main Pages */}
              <Route path="/income" element={
                <ProtectedRoute>
                  <Income />
                </ProtectedRoute>
              } />
              <Route path="/budget" element={
                <ProtectedRoute>
                  <Budget />
                </ProtectedRoute>
              } />
              <Route path="/investments" element={
                <ProtectedRoute>
                  <Investments />
                </ProtectedRoute>
              } />
              <Route path="/savings" element={
                <ProtectedRoute>
                  <Savings />
                </ProtectedRoute>
              } />
              <Route path="/rewards" element={
                <ProtectedRoute>
                  <Rewards />
                </ProtectedRoute>
              } />
              <Route path="/profile" element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } />
              <Route path="/notifications" element={
                <ProtectedRoute>
                  <Notifications />
                </ProtectedRoute>
              } />

              {/* Legacy redirect */}
              <Route path="/dashboard" element={<Navigate to="/dashboard/student" replace />} />

              {/* Catch all - redirect to landing */}
              <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              </Suspense>
            </div>
          </ThemeProvider>
        </Router>
      </LanguageProvider>
    </AuthProvider>
  );
}

export default App;
