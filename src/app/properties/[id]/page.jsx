'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import BookingModal from '@/components/booking/BookingModal';
import { Button } from '@/components/ui/button';
import LoadingSpinner from '@/components/ui/loading-spinner';
import {
  MapPin,
  Bed,
  Bath,
  Square,
  Share2,
  Heart,
  Star,
  Check,
  X
} from 'lucide-react';
import { apiGet, apiPost } from '@/lib/proxy';
import { formatCurrency, formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import Image from 'next/image';

async function fetchProperty(id) {
  return apiGet(`/properties/${id}`);
}

async function fetchReviews(propertyId) {
  return apiGet(`/reviews/property/${propertyId}`);
}

async function addFavorite(propertyId) {
  return apiPost('/favorites', { propertyId });
}

export default function PropertyDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const { data: property, isLoading } = useQuery({
    queryKey: ['property', params.id],
    queryFn: () => fetchProperty(params.id),
    enabled: !!params.id,
  });

  const { data: reviews, isLoading: reviewsLoading } = useQuery({
    queryKey: ['reviews', params.id],
    queryFn: () => fetchReviews(params.id),
    enabled: !!params.id,
  });

  const favoriteMutation = useMutation({
    mutationFn: addFavorite,
    onSuccess: () => {
      toast.success('Added to favorites');
      queryClient.invalidateQueries(['favorites']);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to add to favorites');
    },
  });

  const reviewMutation = useMutation({
    mutationFn: (data) => apiPost('/reviews', data),
    onSuccess: () => {
      toast.success('Review submitted successfully');
      setShowReviewForm(false);
      setReviewData({ rating: 5, comment: '' });
      queryClient.invalidateQueries(['reviews', params.id]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    },
  });

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: property?.title,
          text: `Check out this property: ${property?.title}`,
          url: window.location.href,
        });
      } catch {
        console.log('Share canceled');
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard');
    }
  };

  const handleFavorite = () => {
    favoriteMutation.mutate(params.id);
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    reviewMutation.mutate({
      propertyId: params.id,
      rating: reviewData.rating,
      comment: reviewData.comment,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Property Not Found</h2>
          <Button onClick={() => router.push('/all-properties')}>Back to Properties</Button>
        </div>
      </div>
    );
  }

  const images = property.images?.length ? property.images : ['https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800'];

  return (
    <ProtectedRoute>
      <div className="min-h-screen py-8">
        <div className="container mx-auto px-4">
          {/* Image Gallery */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
            <div className="relative h-96 lg:h-[500px] rounded-xl overflow-hidden">
              <Image
                src={images[currentImageIndex]}
                alt={property.title}
                fill
                className="object-cover"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              {images.slice(0, 4).map((img, idx) => (
                <div
                  key={idx}
                  className={`relative h-48 rounded-xl overflow-hidden cursor-pointer ${
                    idx === currentImageIndex ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => setCurrentImageIndex(idx)}
                >
                  <Image src={img} alt={`${property.title} ${idx + 1}`} fill className="object-cover" />
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Header */}
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h1 className="text-3xl font-bold mb-2">{property.title}</h1>
                    <p className="text-muted-foreground flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      {property.location}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="icon" onClick={handleShare}>
                      <Share2 className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="icon" onClick={handleFavorite} disabled={favoriteMutation.isPending}>
                      <Heart className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-center gap-4 mt-4">
                  <span className="text-3xl font-bold text-primary">
                    {formatCurrency(property.rent)}
                  </span>
                  <span className="text-muted-foreground">/{property.rentType.toLowerCase()}</span>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-4 p-6 bg-card rounded-xl border">
                <div className="text-center">
                  <Bed className="w-6 h-6 mx-auto mb-2 text-primary" />
                  <p className="font-semibold">{property.bedrooms}</p>
                  <p className="text-sm text-muted-foreground">Bedrooms</p>
                </div>
                <div className="text-center">
                  <Bath className="w-6 h-6 mx-auto mb-2 text-primary" />
                  <p className="font-semibold">{property.bathrooms}</p>
                  <p className="text-sm text-muted-foreground">Bathrooms</p>
                </div>
                <div className="text-center">
                  <Square className="w-6 h-6 mx-auto mb-2 text-primary" />
                  <p className="font-semibold">{property.propertySize}</p>
                  <p className="text-sm text-muted-foreground">Sqft</p>
                </div>
              </div>

              {/* Description */}
              <div>
                <h2 className="text-xl font-semibold mb-4">Description</h2>
                <p className="text-muted-foreground leading-relaxed">{property.description}</p>
              </div>

              {/* Amenities */}
              <div>
                <h2 className="text-xl font-semibold mb-4">Amenities</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {property.amenities?.map((amenity, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4 text-primary" />
                      {amenity}
                    </div>
                  ))}
                </div>
              </div>

              {/* Extra Features */}
              {property.extraFeatures?.length > 0 && (
                <div>
                  <h2 className="text-xl font-semibold mb-4">Additional Features</h2>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {property.extraFeatures.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm">
                        <Check className="w-4 h-4 text-primary" />
                        {feature}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Reviews Section */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold">Reviews</h2>
                  {user?.role === 'Tenant' && (
                    <Button variant="outline" size="sm" onClick={() => setShowReviewForm(!showReviewForm)}>
                      {showReviewForm ? <X className="w-4 h-4" /> : <Star className="w-4 h-4" />}
                      {showReviewForm ? 'Cancel' : 'Write Review'}
                    </Button>
                  )}
                </div>

                {showReviewForm && (
                  <form onSubmit={handleReviewSubmit} className="mb-6 p-4 bg-card rounded-xl border space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Rating</label>
                      <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewData({ ...reviewData, rating: star })}
                        className="text-2xl"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= reviewData.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Your Review</label>
                      <textarea
                        required
                        rows="3"
                        value={reviewData.comment}
                        onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                        placeholder="Share your experience..."
                        className="w-full px-4 py-2 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                      />
                    </div>
                    <Button type="submit" disabled={reviewMutation.isPending}>
                      {reviewMutation.isPending ? <LoadingSpinner size="sm" /> : 'Submit Review'}
                    </Button>
                  </form>
                )}

                {reviewsLoading ? (
                  <LoadingSpinner size="md" />
                ) : reviews?.length > 0 ? (
                  <div className="space-y-4">
                    {reviews.map((review) => (
                      <div key={review._id} className="p-4 bg-card rounded-xl border space-y-2">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{review.tenantName}</p>
                            <p className="text-xs text-muted-foreground">{review.tenantEmail}</p>
                            <p className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">No reviews yet. Be the first to review!</p>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Owner Card */}
              <div className="bg-card p-6 rounded-xl border space-y-4">
                <h3 className="font-semibold">Property Owner</h3>
                <div className="flex items-center gap-4">
                  <img
                    src={property.ownerPhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${property.ownerEmail}`}
                    alt={property.ownerName}
                    className="w-16 h-16 rounded-full"
                  />
                  <div>
                    <p className="font-medium">{property.ownerName}</p>
                    <p className="text-sm text-muted-foreground">{property.ownerEmail}</p>
                    <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">Owner</span>
                  </div>
                </div>
              </div>

              {/* Booking Card */}
              {user?.role === 'Tenant' && property.status === 'Approved' && (
                <div className="bg-card p-6 rounded-xl border space-y-4">
                  <h3 className="font-semibold">Book This Property</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Rent</span>
                      <span className="font-semibold">{formatCurrency(property.rent)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Type</span>
                      <span>{property.rentType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status</span>
                      <span className="text-green-600">Available</span>
                    </div>
                  </div>
                  <Button className="w-full" onClick={() => setShowBookingModal(true)}>
                    Book Now
                  </Button>
                </div>
              )}

              {/* Property Info */}
              <div className="bg-card p-6 rounded-xl border space-y-3">
                <h3 className="font-semibold">Property Details</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Property Type</span>
                    <span>{property.propertyType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Property ID</span>
                    <span className="text-xs">#{property._id.slice(-6)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Listed Date</span>
                    <span>{formatDate(property.createdAt)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Booking Modal */}
        <BookingModal
          property={property}
          isOpen={showBookingModal}
          onClose={() => setShowBookingModal(false)}
        />
      </div>
    </ProtectedRoute>
  );
}
