'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/providers/AuthProvider';
import LoadingSpinner from '@/components/ui/loading-spinner';

export default function DashboardHomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      // Redirect based on role
      switch (user.role) {
        case 'Tenant':
          router.replace('/dashboard/my-bookings');
          break;
        case 'Owner':
          router.replace('/dashboard/owner-home');
          break;
        case 'Admin':
          router.replace('/dashboard/admin-home');
          break;
        default:
          router.replace('/dashboard/my-bookings');
      }
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return null;
}
