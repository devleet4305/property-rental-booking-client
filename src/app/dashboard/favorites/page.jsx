'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, Eye } from 'lucide-react';
import { apiGet, apiDelete } from '@/lib/proxy';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';
import LoadingSpinner from '@/components/ui/loading-spinner';
import Link from 'next/link';
import { useAuth } from '@/providers/AuthProvider';

async function fetchFavorites(email) {
  return apiGet(`/favorites/${email}`);
}

async function deleteFavorite(id) {
  return apiDelete(`/favorites/${id}`);
}

export default function FavoritesPage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data: favorites, isLoading } = useQuery({
    queryKey: ['favorites', user?.email],
    queryFn: () => fetchFavorites(user?.email),
    enabled: !!user?.email,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteFavorite,
    onSuccess: () => {
      toast.success('Removed from favorites');
      queryClient.invalidateQueries(['favorites']);
    },
    onError: () => {
      toast.error('Failed to remove favorite');
    },
  });

  const handleRemove = (id) => {
    if (confirm('Are you sure you want to remove this property from favorites?')) {
      deleteMutation.mutate(id);
    }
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
          <h1 className="text-2xl font-bold">My Favorites</h1>
          <p className="text-muted-foreground">Properties you&apos;ve saved for later</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Saved Properties ({favorites?.length || 0})</CardTitle>
          </CardHeader>
          <CardContent>
            {favorites?.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold mb-2">No favorites yet</h3>
                <p className="text-muted-foreground mb-4">
                  Start browsing and save properties you&apos;re interested in!
                </p>
                <Link
                  href="/all-properties"
                  className="inline-flex items-center justify-center px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
                >
                  Browse Properties
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-4 font-medium">Property</th>
                      <th className="text-left p-4 font-medium">Location</th>
                      <th className="text-left p-4 font-medium">Type</th>
                      <th className="text-left p-4 font-medium">Rent</th>
                      <th className="text-left p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {favorites?.map((fav) => (
                      <tr key={fav._id} className="border-b last:border-0">
                        <td className="p-4">
                          <div className="flex items-center gap-4">
                            <img
                              src={fav.propertyInfo?.image || 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=100'}
                              alt={fav.propertyInfo?.title}
                              className="w-16 h-16 rounded-lg object-cover"
                            />
                            <div>
                              <p className="font-medium">{fav.propertyInfo?.title}</p>
                              <p className="text-sm text-muted-foreground">
                                {fav.propertyInfo?.bedrooms} bed • {fav.propertyInfo?.bathrooms} bath
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-sm">{fav.propertyInfo?.location}</td>
                        <td className="p-4 text-sm">{fav.propertyInfo?.propertyType}</td>
                        <td className="p-4 font-semibold">
                          {formatCurrency(fav.propertyInfo?.rent)}
                          <span className="text-xs text-muted-foreground">/{fav.propertyInfo?.rentType?.toLowerCase()}</span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Button asChild variant="outline" size="sm">
                              <Link href={`/properties/${fav.propertyId}`}>
                                <Eye className="w-4 h-4" />
                              </Link>
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemove(fav._id)}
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
    </ProtectedRoute>
  );
}
