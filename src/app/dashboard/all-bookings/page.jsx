'use client';

import { useQuery } from '@tanstack/react-query';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from 'lucide-react';
import { apiGet } from '@/lib/proxy';
import { formatCurrency, formatDate, cn } from '@/lib/utils';
import LoadingSpinner from '@/components/ui/loading-spinner';

async function fetchAllBookings() {
  return apiGet('/bookings/all');
}

export default function AllBookingsPage() {
  const { data: bookings, isLoading } = useQuery({
    queryKey: ['all-bookings'],
    queryFn: fetchAllBookings,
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

  return (
    <ProtectedRoute allowedRoles={['Admin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">All Bookings</h1>
          <p className="text-muted-foreground">View all booking transactions across the platform</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              <Calendar className="w-5 h-5 inline mr-2" />
              Booking History ({bookings?.length || 0})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-12">
                <LoadingSpinner size="lg" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-4 font-medium">Property</th>
                      <th className="text-left p-4 font-medium">Tenant</th>
                      <th className="text-left p-4 font-medium">Owner</th>
                      <th className="text-left p-4 font-medium">Amount</th>
                      <th className="text-left p-4 font-medium">Booking Status</th>
                      <th className="text-left p-4 font-medium">Payment Status</th>
                      <th className="text-left p-4 font-medium">Date</th>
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
                        <td className="p-4">
                          <div>
                            <p className="font-medium">{booking.tenantName}</p>
                            <p className="text-sm text-muted-foreground">{booking.tenantEmail}</p>
                          </div>
                        </td>
                        <td className="p-4">
                          <p className="text-sm">{booking.ownerEmail}</p>
                        </td>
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
                        <td className="p-4 text-sm">{formatDate(booking.createdAt)}</td>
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
