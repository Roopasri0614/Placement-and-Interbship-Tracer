import { Navigate, useLocation } from "react-router";
import { ReactNode } from "react";
import { useAuth } from "../context/AuthContext";

interface ProtectedRouteProps {
  children: ReactNode;
}

// Routes accessible by each role
const roleRoutes: Record<string, string[]> = {
  student: ['/', '/applications', '/analytics', '/community', '/jobs', '/profile', '/career-timeline', '/negotiation'],
  recruiter: ['/recruiter', '/recruiter/post-job', '/recruiter/manage-jobs', '/recruiter/applications', '/recruiter/candidates', '/recruiter/analytics'],
  admin: ['/admin', '/admin/students', '/admin/companies', '/admin/applications', '/admin/jobs', '/admin/reports', '/admin/settings'],
};

// Where each role lands by default
const roleHome: Record<string, string> = {
  student: '/',
  recruiter: '/recruiter',
  admin: '/admin',
};

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="min-h-screen bg-slate-950" />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Role-based route guard: if user navigates to a route not in their role, redirect home
  const role = user?.role || 'student';
  const allowed = roleRoutes[role] || roleRoutes.student;
  const currentPath = location.pathname;

  // Check if current path is allowed for this role
  const isAllowed = allowed.some(route => {
    if (route === currentPath) return true;
    // Also allow exact match for nested routes
    return currentPath === route;
  });

  if (!isAllowed && currentPath !== '/login') {
    return <Navigate to={roleHome[role] || '/'} replace />;
  }

  return <>{children}</>;
}
