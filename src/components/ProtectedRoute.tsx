'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import * as roleHelpers from '@/lib/roles';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: string | string[];
  requireAuth?: boolean;
}

export default function ProtectedRoute({
  children,
  requiredRole,
  requireAuth = true,
}: ProtectedRouteProps) {
  const { currentUser, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      // If auth is required and user is not logged in, redirect to login
      if (requireAuth && !currentUser) {
        router.push('/login');
        return;
      }

      // If specific roles are required, check them
      if (requiredRole && currentUser) {
        let hasPermission = false;
        
        if (typeof requiredRole === 'string') {
          hasPermission = roleHelpers.hasRole(currentUser, requiredRole);
        } else if (Array.isArray(requiredRole)) {
          hasPermission = roleHelpers.hasAnyRole(currentUser, requiredRole);
        }

        if (!hasPermission) {
          // Redirect to appropriate page based on user role or to login
          if (currentUser) {
            // User is logged in but doesn't have permission
            router.push('/unauthorized');
          } else {
            // User is not logged in
            router.push('/login');
          }
          return;
        }
      }
    }
  }, [currentUser, loading, requiredRole, requireAuth, router]);

  // Show loading state while checking auth
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  // If we've passed all checks, render children
  return <>{children}</>;
}