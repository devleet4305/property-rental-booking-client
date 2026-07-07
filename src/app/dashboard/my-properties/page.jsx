'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Edit,
  Trash2,
  Plus,
  EyeOff
} from 'lucide-react';
import { apiGet, apiDelete } from '@/lib/proxy';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import LoadingSpinner from '@/components/ui/loading-spinner';
import Link from 'next/link';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/providers/AuthProvider';

async function fetchProperties(email) {
  return apiGet(`/properties/owner/${email}`);
}

async function deleteProperty(id) {
  return apiDelete(`/properties/${id}`);
}

export default function MyPropertiesPage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [showRejectionModal, setShowRejectionModal] = useState(null);

  const { data: properties, isLoading } = useQuery({
    queryKey: ['owner-properties', user?.email],
    queryFn: () => fetchProperties(user?.email),
    enabled: !!user?.email,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProperty,
    onSuccess: () => {
      toast.success('Property deleted successfully');
      queryClient.invalidateQueries(['owner-properties']);
    },
    onError: () => {
      toast.error('Failed to delete property');
    },
  });

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this property? This action cannot be undone.')) {
      deleteMutation.mutate(id);
    }
  };

  const getStatusBadge = (status) => {
    const statusStyles = {
      Pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      Approved: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      Rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    };
    return statusStyles[status] || statusStyles.Pending;
  };

  return (
    <ProtectedRoute allowedRoles={['Owner', 'Admin']}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">My Properties</h1>
            <p className="text-muted-foreground">Manage your listed properties</p>
          </div>
          <Button asChild>
            <Link href="/dashboard/add-property">
              <Plus className="w-4 h-4 mr-2" />
              Add Property
            </Link>
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Property Listings</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-12">
                <LoadingSpinner size="lg" />
              </div>
            ) : properties?.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold mb-2">No properties listed</h3>
                <p className="text-muted-foreground mb-4">
                  Start listing your properties to reach potential tenants.
                </p>
                <Button asChild>
                  <Link href="/dashboard/add-property">Add Your First Property</Link>
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-4 font-medium">Property</th>
                      <th className="text-left p-4 font-medium">Location</th>
                      <th className="text-left p-4 font-medium">Rent</th>
                      <th className="text-left p-4 font-medium">Type</th>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-left p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {properties?.map((property) => (
                      <tr key={property._id} className="border-b last:border-0">
                        <td className="p-4">
                          <div className="flex items-center gap-4">
                            <img
                              src={property.images?.[0] || 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=100'}
                              alt={property.title}
                              className="w-16 h-16 rounded-lg object-cover"
                            />
                            <div>
                              <p className="font-medium">{property.title}</p>
                              <p className="text-sm text-muted-foreground">
                                {property.bedrooms} bed • {property.bathrooms} bath
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-sm">{property.location}</td>
                        <td className="p-4 font-semibold">
                          {formatCurrency(property.rent)}
                          <span className="text-xs text-muted-foreground">/{property.rentType?.toLowerCase()}</span>
                        </td>
                        <td className="p-4 text-sm">{property.propertyType}</td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <span className={cn('px-2 py-1 rounded-full text-xs font-medium', getStatusBadge(property.status))}>
                              {property.status}
                            </span>
                            {property.status === 'Rejected' && property.rejectionFeedback && (
                              <button
                                onClick={() => setShowRejectionModal(property._id)}
                                className="p-1 hover:bg-accent rounded"
                                title="View rejection feedback"
                              >
                                <EyeOff className="w-4 h-4 text-destructive" />
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Button asChild variant="outline" size="sm">
                              <Link href={`/dashboard/edit-property/${property._id}`}>
                                <Edit className="w-4 h-4" />
                              </Link>
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(property._id)}
                              disabled={deleteMutation.isPending}
                            >
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </div>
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

      {/* Rejection Feedback Modal */}
      <AnimatePresence>
        {showRejectionModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-card rounded-xl shadow-xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Rejection Feedback</h3>
                <div className="p-4 bg-destructive/10 rounded-lg mb-4">
                  <p className="text-sm text-destructive">
                    {properties?.find(p => p._id === showRejectionModal)?.rejectionFeedback || 'No feedback provided'}
                  </p>
                </div>
                <Button onClick={() => setShowRejectionModal(null)} className="w-full">
                  Close
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </ProtectedRoute>
  );
}
