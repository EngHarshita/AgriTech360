import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './api/queryClient';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { AgriProvider } from './context/AgriContext';
import { ToastProvider } from './context/ToastContext';
import { UserLayout } from './components/layout/UserLayout';
import { AdminLayout } from './components/layout/AdminLayout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

// Farmer / User Panel views
import { DashboardView } from './components/modules/DashboardView';
import { CropRecommendationView } from './components/modules/CropRecommendationView';
import { WeatherView } from './components/modules/WeatherView';
import { MandiPricesView } from './components/modules/MandiPricesView';
import { SchemesView } from './components/modules/SchemesView';
import { ProfileView } from './components/modules/ProfileView';
import { FarmManagementView } from './components/modules/FarmManagementView';

// Admin Panel views
import { AdminDashboardView } from './components/modules/AdminDashboardView';
import { AdminUsersView } from './components/modules/admin/AdminUsersView';
import { AdminCropsView } from './components/modules/admin/AdminCropsView';
import { AdminMandiView } from './components/modules/admin/AdminMandiView';
import { AdminSchemesView } from './components/modules/admin/AdminSchemesView';
import { AdminAlertsView } from './components/modules/admin/AdminAlertsView';
import { AdminAnalyticsView } from './components/modules/admin/AdminAnalyticsView';

// Auth & System pages
import { LoginPage } from './components/modules/LoginPage';
import { RegisterPage } from './components/modules/RegisterPage';
import { AdminLoginPage } from './components/modules/AdminLoginPage';
import { UnauthorizedPage } from './components/modules/UnauthorizedPage';
import { NotFoundPage } from './components/modules/NotFoundPage';

/**
 * Root URL Route Handler
 * Directs authenticated users to their role-specific panel and guests to /login.
 */
function RootRedirect() {
  const { user, isAuthenticated } = useAuth();

  if (isAuthenticated && user) {
    if (user.role === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <LanguageProvider>
          <AgriProvider>
            <ToastProvider>
              <BrowserRouter>
                <Routes>
                  {/* Root & Public Routes */}
                  <Route path="/" element={<RootRedirect />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/admin/login" element={<AdminLoginPage />} />

                  {/* Farmer / User Panel Routes (Protected for farmer role, UserLayout) */}
                  <Route element={<ProtectedRoute allowedRole="farmer" redirectTo="/login" />}>
                    <Route element={<UserLayout />}>
                      <Route path="/dashboard" element={<DashboardView />} />
                      <Route path="/crops" element={<CropRecommendationView />} />
                      <Route path="/weather" element={<WeatherView />} />
                      <Route path="/mandi-prices" element={<MandiPricesView />} />
                      <Route path="/schemes" element={<SchemesView />} />
                      <Route path="/farm-management" element={<FarmManagementView />} />
                      <Route path="/profile" element={<ProfileView />} />
                    </Route>
                  </Route>

                  {/* Legacy Farmer / Client route aliases */}
                  <Route path="/farmer/dashboard" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/client/*" element={<Navigate to="/dashboard" replace />} />

                  {/* Admin Panel Routes (Protected for admin role, AdminLayout) */}
                  <Route element={<ProtectedRoute allowedRole="admin" redirectTo="/admin/login" />}>
                    <Route element={<AdminLayout />}>
                      <Route path="/admin/dashboard" element={<AdminDashboardView />} />
                      <Route path="/admin/users" element={<AdminUsersView />} />
                      <Route path="/admin/crops" element={<AdminCropsView />} />
                      <Route path="/admin/mandi" element={<AdminMandiView />} />
                      <Route path="/admin/schemes" element={<AdminSchemesView />} />
                      <Route path="/admin/alerts" element={<AdminAlertsView />} />
                      <Route path="/admin/analytics" element={<AdminAnalyticsView />} />
                    </Route>
                  </Route>

                  {/* Error / Access Control Routes */}
                  <Route path="/unauthorized" element={<UnauthorizedPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </BrowserRouter>
            </ToastProvider>
          </AgriProvider>
        </LanguageProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
