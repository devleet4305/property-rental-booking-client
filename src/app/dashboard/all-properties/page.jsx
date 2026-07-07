'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, X, Trash2, Edit, Eye } from 'lucide-react';
import { apiGet, apiPatch, apiDelete } from '@/lib/proxy';
import { formatCurrency, cn } from '@/lib/utils';
import { toast } from 'sonner';
import LoadingSpinner from '@/components/ui/loading-spinner';
import Link from 'next/link';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

async function fetchProperties() {
  return apiGet('/properties');
}

async function approveProperty(id) {
  return apiPatch(`/properties/approve/${id}`);
}

async function rejectProperty(id, feedback) {
  return apiPatch(`/properties/reject/${id}`, { rejectionFeedback: feedback });
}

async function deleteProperty(id) {
  return apiDelete(`/properties/${id}`);
}

export default function AllPropertiesPage() {
  const queryClient = useQueryClient();
  const [showRejectModal, setShowRejectModal] = useState(null);
  const [rejectFeedback, setRejectFeedback] = useState('');

  const { data: propertiesData, isLoading } = useQuery({
    queryKey: ['admin-all-properties'],
    queryFn: fetchProperties,
  });

  const approveMutation = useMutation({
    mutationFn: approveProperty,
    onSuccess: () => {
      toast.success('Property approved successfully');
      queryClient.invalidateQueries(['admin-all-properties']);
    },
    onError: () => {
      toast.error('Failed to approve property');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, feedback }) => rejectProperty(id, feedback),
    onSuccess: () => {
      toast.success('Property rejected');
      setShowRejectModal(null);
      setRejectFeedback('');
      queryClient.invalidateQueries(['admin-all-properties']);
    },
    onError: () => {
      toast.error('Failed to reject property');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProperty,
    onSuccess: () => {
      toast.success('Property deleted successfully');
      queryClient.invalidateQueries(['admin-all-properties']);
    },
    onError: () => {
      toast.error('Failed to delete property');
    },
  });

  const handleReject = () => {
    if (!rejectFeedback.trim()) {
      toast.error('Please provide rejection feedback');
      return;
    }
    rejectMutation.mutate({ id: showRejectModal, feedback: rejectFeedback });
  };

  const getStatusBadge = (status) => {
    const statusStyles = {
      Pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      Approved: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      Rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    };
    return statusStyles[status] || statusStyles.Pending;
  };

  const properties = propertiesData?.properties || [];

  return (
    <ProtectedRoute allowedRoles={['Admin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">All Properties</h1>
          <p className="text-muted-foreground">Review and manage all property listings</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Property Listings ({properties.length})</CardTitle>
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
                      <th className="text-left p-4 font-medium">Owner</th>
                      <th className="text-left p-4 font-medium">Location</th>
                      <th className="text-left p-4 font-medium">Rent</th>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-left p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {properties.map((property) => (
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
                              <p className="text-sm text-muted-foreground">{property.propertyType}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <img
                              src={property.ownerPhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${property.ownerEmail}`}
                              alt={property.ownerName}
                              className="w-8 h-8 rounded-full"
                            />
                            <div>
                              <p className="text-sm font-medium">{property.ownerName}</p>
                              <p className="text-xs text-muted-foreground">{property.ownerEmail}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-sm">{property.location}</td>
                        <td className="p-4 font-semibold">
                          {formatCurrency(property.rent)}
                          <span className="text-xs text-muted-foreground">/{property.rentType?.toLowerCase()}</span>
                        </td>
                        <td className="p-4">
                          <span className={cn('px-2 py-1 rounded-full text-xs font-medium', getStatusBadge(property.status))}>
                            {property.status}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            {property.status === 'Pending' && (
                              <>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => approveMutation.mutate(property._id)}
                                  disabled={approveMutation.isPending}
                                  className="text-green-600 hover:text-green-700 hover:bg-green-50"
                                >
                                  <Check className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setShowRejectModal(property._id)}
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              </>
                            )}
                            {property.status === 'Rejected' && property.rejectionFeedback && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  toast.info(property.rejectionFeedback);
                                }}
                                title="View rejection feedback"
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                            )}
                            <Button asChild variant="ghost" size="sm">
                              <Link href={`/dashboard/edit-property/${property._id}`}>
                                <Edit className="w-4 h-4" />
                              </Link>
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                if (confirm('Are you sure you want to delete this property?')) {
                                  deleteMutation.mutate(property._id);
                                }
                              }}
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

      {/* Reject Modal */}
      <AnimatePresence>
        {showRejectModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-card rounded-xl shadow-xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Reject Property</h3>
                <textarea
                  rows="4"
                  value={rejectFeedback}
                  onChange={(e) => setRejectFeedback(e.target.value)}
                  placeholder="Provide feedback to the owner about why this property is being rejected..."
                  className="w-full px-4 py-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />
                <div className="flex gap-3 mt-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowRejectModal(null);
                      setRejectFeedback('');
                    }}
                    disabled={rejectMutation.isPending}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleReject}
                    disabled={rejectMutation.isPending}
                    className="flex-1"
                  >
                    {rejectMutation.isPending ? 'Rejecting...' : 'Reject Property'}
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </ProtectedRoute>
  );
}
