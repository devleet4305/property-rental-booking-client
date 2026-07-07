'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { apiGet, apiPatch } from '@/lib/proxy';
import { toast } from 'sonner';
import LoadingSpinner from '@/components/ui/loading-spinner';
import {
  MapPin,
  DollarSign,
  Bed,
  Bath,
  Square,
  Plus,
  X,
  ArrowLeft
} from 'lucide-react';
import Link from 'next/link';

const propertyTypes = ['Apartment', 'House', 'Condo', 'Studio', 'Villa', 'Townhouse', 'Office', 'Other'];
const rentTypes = ['Monthly', 'Weekly', 'Daily'];
const amenitiesList = [
  'WiFi', 'Parking', 'Gym', 'Pool', 'Air Conditioning', 'Dishwasher',
  'Washer/Dryer', 'Backyard', 'Balcony', 'Doorman', 'Elevator',
  'Fireplace', 'Storage', 'Security System', 'Central Heating'
];

async function fetchProperty(id) {
  return apiGet(`/properties/${id}`);
}

async function updateProperty({ id, data }) {
  return apiPatch(`/properties/${id}`, data);
}

export default function EditPropertyPage() {
  const router = useRouter();
  const params = useParams();
  const queryClient = useQueryClient();
  const propertyId = params.id;

  const { data: property, isLoading: isLoadingProperty } = useQuery({
    queryKey: ['property', propertyId],
    queryFn: () => fetchProperty(propertyId),
    enabled: !!propertyId,
  });

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    propertyType: 'Apartment',
    rent: '',
    rentType: 'Monthly',
    bedrooms: 1,
    bathrooms: 1,
    propertySize: '',
    amenities: [],
    images: [''],
    extraFeatures: [''],
  });

  useEffect(() => {
    if (property) {
      setFormData({
        title: property.title || '',
        description: property.description || '',
        location: property.location || '',
        propertyType: property.propertyType || 'Apartment',
        rent: property.rent || '',
        rentType: property.rentType || 'Monthly',
        bedrooms: property.bedrooms || 1,
        bathrooms: property.bathrooms || 1,
        propertySize: property.propertySize || '',
        amenities: property.amenities || [],
        images: property.images?.length > 0 ? property.images : [''],
        extraFeatures: property.extraFeatures?.length > 0 ? property.extraFeatures : [''],
      });
    }
  }, [property]);

  const mutation = useMutation({
    mutationFn: updateProperty,
    onSuccess: () => {
      toast.success('Property updated successfully!');
      queryClient.invalidateQueries(['owner-properties']);
      queryClient.invalidateQueries(['property', propertyId]);
      router.push('/dashboard/my-properties');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update property');
    },
  });

  const handleAddField = (field) => {
    if (field === 'images') {
      setFormData({ ...formData, images: [...formData.images, ''] });
    } else {
      setFormData({ ...formData, extraFeatures: [...formData.extraFeatures, ''] });
    }
  };

  const handleRemoveField = (field, index) => {
    if (field === 'images') {
      setFormData({
        ...formData,
        images: formData.images.filter((_, i) => i !== index)
      });
    } else {
      setFormData({
        ...formData,
        extraFeatures: formData.extraFeatures.filter((_, i) => i !== index)
      });
    }
  };

  const handleFieldChange = (field, index, value) => {
    if (field === 'images') {
      const newImages = [...formData.images];
      newImages[index] = value;
      setFormData({ ...formData, images: newImages });
    } else {
      const newFeatures = [...formData.extraFeatures];
      newFeatures[index] = value;
      setFormData({ ...formData, extraFeatures: newFeatures });
    }
  };

  const toggleAmenity = (amenity) => {
    setFormData({
      ...formData,
      amenities: formData.amenities.includes(amenity)
        ? formData.amenities.filter((a) => a !== amenity)
        : [...formData.amenities, amenity]
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Filter out empty image URLs and extra features
    const data = {
      ...formData,
      images: formData.images.filter((img) => img.trim() !== ''),
      extraFeatures: formData.extraFeatures.filter((f) => f.trim() !== ''),
      rent: Number(formData.rent),
      propertySize: Number(formData.propertySize),
    };

    mutation.mutate({ id: propertyId, data });
  };

  if (isLoadingProperty) {
    return (
      <ProtectedRoute allowedRoles={['Owner', 'Admin']}>
        <div className="flex justify-center items-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['Owner', 'Admin']}>
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Button asChild variant="ghost" className="mb-4">
            <Link href="/dashboard/my-properties">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to My Properties
            </Link>
          </Button>
          <h1 className="text-2xl font-bold">Edit Property</h1>
          <p className="text-muted-foreground">Update your property details</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Property Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Luxury Apartment in Downtown"
                  className="w-full px-4 py-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Description *</label>
                <textarea
                  required
                  rows="4"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe your property..."
                  className="w-full px-4 py-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Location *</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="123 Main St, City, State"
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Property Details */}
          <Card>
            <CardHeader>
              <CardTitle>Property Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Property Type *</label>
                  <select
                    value={formData.propertyType}
                    onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {propertyTypes.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Rent Type *</label>
                  <select
                    value={formData.rentType}
                    onChange={(e) => setFormData({ ...formData, rentType: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {rentTypes.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Rent Amount *</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.rent}
                      onChange={(e) => setFormData({ ...formData, rent: e.target.value })}
                      placeholder="2500"
                      className="w-full pl-10 pr-4 py-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Bedrooms *</label>
                  <div className="relative">
                    <Bed className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.bedrooms}
                      onChange={(e) => setFormData({ ...formData, bedrooms: parseInt(e.target.value) || 0 })}
                      className="w-full pl-10 pr-4 py-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Bathrooms *</label>
                  <div className="relative">
                    <Bath className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.bathrooms}
                      onChange={(e) => setFormData({ ...formData, bathrooms: parseInt(e.target.value) || 0 })}
                      className="w-full pl-10 pr-4 py-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Property Size (sqft) *</label>
                <div className="relative">
                  <Square className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.propertySize}
                    onChange={(e) => setFormData({ ...formData, propertySize: e.target.value })}
                    placeholder="1200"
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Amenities */}
          <Card>
            <CardHeader>
              <CardTitle>Amenities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {amenitiesList.map((amenity) => (
                  <label
                    key={amenity}
                    className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors ${
                      formData.amenities.includes(amenity)
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'hover:bg-accent'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={formData.amenities.includes(amenity)}
                      onChange={() => toggleAmenity(amenity)}
                      className="sr-only"
                    />
                    <span className="text-sm">{amenity}</span>
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Images */}
          <Card>
            <CardHeader>
              <CardTitle>Property Images</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {formData.images.map((img, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="url"
                    value={img}
                    onChange={(e) => handleFieldChange('images', index, e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    className="flex-1 px-4 py-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  {formData.images.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveField('images', index)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleAddField('images')}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Another Image
              </Button>
            </CardContent>
          </Card>

          {/* Extra Features */}
          <Card>
            <CardHeader>
              <CardTitle>Additional Features</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {formData.extraFeatures.map((feature, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={feature}
                    onChange={(e) => handleFieldChange('extraFeatures', index, e.target.value)}
                    placeholder="e.g., Private balcony, City view"
                    className="flex-1 px-4 py-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  {formData.extraFeatures.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveField('extraFeatures', index)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleAddField('extraFeatures')}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Feature
              </Button>
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="flex gap-4">
            <Button type="submit" disabled={mutation.isPending} className="flex-1">
              {mutation.isPending ? <LoadingSpinner size="sm" /> : 'Update Property'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={mutation.isPending}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </ProtectedRoute>
  );
}
