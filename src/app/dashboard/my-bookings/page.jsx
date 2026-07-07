'use client';

import { useQuery } from '@tanstack/react-query';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import SummaryCard from '@/components/dashboard/SummaryCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, DollarSign, Clock } from 'lucide-react';
import { apiGet } from '@/lib/proxy';
import { formatCurrency, formatDate, cn } from '@/lib/utils';
import LoadingSpinner from '@/components/ui/loading-spinner';
import { useAuth } from '@/providers/AuthProvider';

async function fetchBookings(email) {
  return apiGet(`/bookings/tenant/${email}`);
}

async function fetchAnalytics(email) {
  return apiGet(`/analytics/tenant/${email}`);
}

export default function MyBookingsPage() {
  const { user } = useAuth();

  const { data: bookings, isLoading } = useQuery({
    queryKey: ['my-bookings', user?.email],
    queryFn: () => fetchBookings(user?.email),
    enabled: !!user?.email,
  });

  const { data: analytics } = useQuery({
    queryKey: ['tenant-analytics', user?.email],
    queryFn: () => fetchAnalytics(user?.email),
    enabled: !!user?.email,
  });

  const getStatusBadge = (status) => {
    const statusStyles = {
      Pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      Approved: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      Rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    };
    return statusStyles[status] || statusStyles.Pending;
  };

  const getPaymentStatusBadge = (status) => {
    const statusStyles = {
      Paid: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      Pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      Failed: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    };
    return statusStyles[status] || statusStyles.Pending;
  };

  if (isLoading) {
    return (
      <ProtectedRoute>
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['Tenant', 'Admin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">My Bookings</h1>
          <p className="text-muted-foreground">View your property bookings and payment history</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <SummaryCard
            title="Total Bookings"
            value={analytics?.totalBookings || 0}
            icon={Calendar}
          />
          <SummaryCard
            title="Total Favorites"
            value={analytics?.totalFavorites || 0}
            icon={Clock}
          />
          <SummaryCard
            title="Total Spent"
            value={formatCurrency(analytics?.totalSpent || 0)}
            icon={DollarSign}
          />
        </div>

        {/* Bookings Table */}
        <Card>
          <CardHeader>
            <CardTitle>Booking History</CardTitle>
          </CardHeader>
          <CardContent>
            {bookings?.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No bookings yet</h3>
                <p className="text-muted-foreground mb-4">
                  Start exploring properties and book your first rental!
                </p>
                <a
                  href="/all-properties"
                  className="inline-flex items-center justify-center px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
                >
                  Browse Properties
                </a>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-4 font-medium">Property</th>
                      <th className="text-left p-4 font-medium">Booking Date</th>
                      <th className="text-left p-4 font-medium">Amount</th>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-left p-4 font-medium">Payment</th>
                      <th className="text-left p-4 font-medium">Transaction ID</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings?.map((booking) => (
                      <tr key={booking._id} className="border-b last:border-0">
                        <td className="p-4">
                          <div>
                            <p className="font-medium">{booking.propertyTitle}</p>
                            <p className="text-sm text-muted-foreground">{booking.propertyLocation}</p>
                          </div>
                        </td>
                        <td className="p-4">{formatDate(booking.createdAt)}</td>
                        <td className="p-4 font-semibold">{formatCurrency(booking.amount)}</td>
                        <td className="p-4">
                          <span className={cn('px-2 py-1 rounded-full text-xs font-medium', getStatusBadge(booking.bookingStatus))}>
                            {booking.bookingStatus}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={cn('px-2 py-1 rounded-full text-xs font-medium', getPaymentStatusBadge(booking.paymentStatus))}>
                            {booking.paymentStatus}
                          </span>
                        </td>
                        <td className="p-4 text-xs text-muted-foreground font-mono">
                          {booking.transactionId || 'N/A'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
