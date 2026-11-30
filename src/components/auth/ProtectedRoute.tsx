import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types';

interface ProtectedRouteProps {
  children?: React.ReactNode;
  allowedRole?: UserRole | UserRole[];
  redirectTo?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRole,
  redirectTo,
}) => {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    const justLoggedOut = sessionStorage.getItem('agritech_just_logged_out') === '1';
    const loginDestination =
      redirectTo || (allowedRole === 'admin' ? '/admin/login' : '/login');
    return (
      <Navigate
        to={loginDestination}
        state={justLoggedOut ? undefined : { from: location }}
        replace
      />
    );
  }

  if (allowedRole) {
    const allowedRoles = Array.isArray(allowedRole) ? allowedRole : [allowedRole];
    const userRole = (user.role || 'farmer') as UserRole;
    const hasAccess = allowedRoles.includes(userRole);

    if (!hasAccess) {
      return (
        <Navigate
          to="/unauthorized"
          state={{
            from: location,
            requiredRole: Array.isArray(allowedRole)
              ? allowedRole.join('/')
              : allowedRole,
            currentRole: userRole,
          }}
          replace
        />
      );
    }
  }

  return children ? <>{children}</> : <Outlet />;
};
