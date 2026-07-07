'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, X, Calendar } from 'lucide-react';
import { apiGet, apiPatch } from '@/lib/proxy';
import { formatCurrency, cn } from '@/lib/utils';
import { toast } from 'sonner';
import LoadingSpinner from '@/components/ui/loading-spinner';
import { useAuth } from '@/providers/AuthProvider';

async function fetchBookings(email) {
  return apiGet(`/bookings/owner/${email}`);
}

async function approveBooking(id) {
  return apiPatch(`/bookings/approve/${id}`);
}

async function rejectBooking(id) {
  return apiPatch(`/bookings/reject/${id}`);
}

export default function BookingRequestsPage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data: bookings, isLoading } = useQuery({
    queryKey: ['owner-bookings', user?.email],
    queryFn: () => fetchBookings(user?.email),
    enabled: !!user?.email,
  });

  const approveMutation = useMutation({
    mutationFn: approveBooking,
    onSuccess: () => {
      toast.success('Booking approved successfully');
      queryClient.invalidateQueries(['owner-bookings']);
    },
    onError: () => {
      toast.error('Failed to approve booking');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: rejectBooking,
    onSuccess: () => {
      toast.success('Booking rejected');
      queryClient.invalidateQueries(['owner-bookings']);
    },
    onError: () => {
      toast.error('Failed to reject booking');
    },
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
    <ProtectedRoute allowedRoles={['Owner', 'Admin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Booking Requests</h1>
          <p className="text-muted-foreground">Manage booking requests for your properties</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              <Calendar className="w-5 h-5 inline mr-2" />
              Incoming Requests ({bookings?.length || 0})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {bookings?.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No booking requests yet</h3>
                <p className="text-muted-foreground">
                  You&apos;ll see booking requests here when tenants book your properties.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-4 font-medium">Tenant</th>
                      <th className="text-left p-4 font-medium">Property</th>
                      <th className="text-left p-4 font-medium">Amount</th>
                      <th className="text-left p-4 font-medium">Move-in Date</th>
                      <th className="text-left p-4 font-medium">Booking Status</th>
                      <th className="text-left p-4 font-medium">Payment</th>
                      <th className="text-left p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings?.map((booking) => (
                      <tr key={booking._id} className="border-b last:border-0">
                        <td className="p-4">
                          <div>
                            <p className="font-medium">{booking.tenantName}</p>
                            <p className="text-sm text-muted-foreground">{booking.tenantEmail}</p>
                            <p className="text-xs text-muted-foreground">{booking.contactNumber}</p>
                          </div>
                        </td>
                        <td className="p-4">
                          <div>
                            <p className="font-medium">{booking.propertyTitle}</p>
                            <p className="text-sm text-muted-foreground">{booking.propertyLocation}</p>
                          </div>
                        </td>
                        <td className="p-4 font-semibold">{formatCurrency(booking.amount)}</td>
                        <td className="p-4 text-sm">{booking.moveInDate}</td>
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
                        <td className="p-4">
                          {booking.bookingStatus === 'Pending' && (
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => approveMutation.mutate(booking._id)}
                                disabled={approveMutation.isPending}
                                className="text-green-600 hover:text-green-700 hover:bg-green-50"
                              >
                                <Check className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  if (confirm('Are you sure you want to reject this booking?')) {
                                    rejectMutation.mutate(booking._id);
                                  }
                                }}
                                disabled={rejectMutation.isPending}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          )}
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
