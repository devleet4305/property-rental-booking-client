'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Bed, Bath, Square, MapPin } from 'lucide-react';
import { getPropertyTypeIcon, formatCurrency } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/providers/AuthProvider';
import { motion } from 'framer-motion';

const PropertyCard = ({ property }) => {
  const { isAuthenticated } = useAuth();
  const {
    _id,
    title,
    location,
    propertyType,
    rent,
    rentType,
    bedrooms,
    bathrooms,
    propertySize,
    images,
  } = property;

  const mainImage = images?.[0] || 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800';

  const handleViewDetails = (e) => {
    if (!isAuthenticated) {
      e.preventDefault();
      window.location.href = '/login';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="group bg-card rounded-xl overflow-hidden border border-border hover:shadow-lg transition-shadow duration-300"
    >
      <div className="relative h-56 overflow-hidden">
        <Image
          src={mainImage}
          alt={title}
          fill
          className="object-cover group-hover:scale-110 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3">
          <span className="bg-white/90 backdrop-blur-sm text-xs font-medium px-2.5 py-1 rounded-full">
            {getPropertyTypeIcon(propertyType)} {propertyType}
          </span>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div>
          <h3 className="font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors">
            {title}
          </h3>
          <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
            <MapPin className="w-3.5 h-3.5" />
            {location}
          </p>
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Bed className="w-4 h-4" />
            <span>{bedrooms}</span>
          </div>
          <div className="flex items-center gap-1">
            <Bath className="w-4 h-4" />
            <span>{bathrooms}</span>
          </div>
          <div className="flex items-center gap-1">
            <Square className="w-4 h-4" />
            <span>{propertySize} sqft</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t">
          <div>
            <span className="text-xl font-bold text-primary">
              {formatCurrency(rent)}
            </span>
            <span className="text-sm text-muted-foreground">/{rentType.toLowerCase()}</span>
          </div>
          <Button asChild size="sm">
            <Link
              href={`/properties/${_id}`}
              onClick={handleViewDetails}
            >
              View Details
            </Link>
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default PropertyCard;
