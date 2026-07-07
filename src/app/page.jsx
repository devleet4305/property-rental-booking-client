'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import Link from 'next/link';
import SearchBar from '@/components/search/SearchBar';
import PropertyCard from '@/components/properties/PropertyCard';
import SectionTitle from '@/components/ui/section-title';
import { Button } from '@/components/ui/button';
import {
  Shield,
  Users,
  TrendingUp,
  MapPin,
  Star,
  Award,
  Clock
} from 'lucide-react';
import { apiGet } from '@/lib/proxy';
import LoadingSpinner from '@/components/ui/loading-spinner';
import { useAuth } from '@/providers/AuthProvider';

async function fetchProperties() {
  return apiGet('/properties/featured');
}

async function fetchReviews() {
  return apiGet('/reviews?limit=4');
}

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  const { data: properties, isLoading: propertiesLoading } = useQuery({
    queryKey: ['featured-properties'],
    queryFn: fetchProperties,
  });

  const { data: reviews, isLoading: reviewsLoading } = useQuery({
    queryKey: ['home-reviews'],
    queryFn: fetchReviews,
  });

  const locations = [
    { name: 'New York', count: 1240, image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=400' },
    { name: 'Los Angeles', count: 890, image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400' },
    { name: 'Miami', count: 654, image: 'https://images.unsplash.com/photo-1514214246283-d427a95c5d2f?w=400' },
    { name: 'Chicago', count: 532, image: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=400' },
  ];

  const benefits = [
    {
      icon: <Shield className="w-8 h-8" />,
      title: 'Verified Properties',
      description: 'All properties are verified by our team to ensure quality and safety.',
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: 'Trusted Owners',
      description: 'Connect with verified property owners directly for a seamless experience.',
    },
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: 'Best Prices',
      description: 'Compare prices and find the best deals that fit your budget.',
    },
    {
      icon: <Clock className="w-8 h-8" />,
      title: '24/7 Support',
      description: 'Our support team is available round the clock to assist you.',
    },
  ];

  const stats = [
    { value: '50K+', label: 'Active Users' },
    { value: '10K+', label: 'Properties Listed' },
    { value: '25K+', label: 'Successful Bookings' },
    { value: '98%', label: 'Satisfaction Rate' },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/10 via-background to-secondary/10 py-20 md:py-32">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1920')] bg-cover bg-center opacity-10"></div>
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center space-y-6"
          >
            <h1 className="text-4xl md:text-6xl font-bold">
              Find Your Perfect{' '}
              <span className="text-primary">Rental Property</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              Discover thousands of verified properties from trusted owners. Your dream home is just a search away.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="max-w-4xl mx-auto mt-10"
          >
            <SearchBar />
          </motion.div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <SectionTitle
            title="Featured Properties"
            subtitle="Handpicked properties for you"
            center
          />

          {propertiesLoading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
              {properties?.map((property) => (
                <PropertyCard key={property._id} property={property} />
              ))}
            </div>
          )}

          <div className="flex justify-center mt-10">
            <Button asChild size="lg">
              <Link href="/all-properties">View All Properties</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <SectionTitle
            title="Why Choose PropertyHub?"
            subtitle="The smart way to find your next home"
            center
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mt-10">
            {benefits.map((benefit, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-card p-6 rounded-xl border text-center space-y-4"
              >
                <div className="inline-flex p-3 bg-primary/10 rounded-lg text-primary">
                  {benefit.icon}
                </div>
                <h3 className="font-semibold text-lg">{benefit.title}</h3>
                <p className="text-sm text-muted-foreground">{benefit.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <SectionTitle
            title="What Our Users Say"
            subtitle="Real reviews from real users"
            center
          />

          {reviewsLoading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
              {reviews?.map((review, index) => (
                <motion.div
                  key={review._id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-card p-6 rounded-xl border space-y-4"
                >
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
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    &quot;{review.comment}&quot;
                  </p>
                  <div>
                    <p className="font-medium text-sm">{review.tenantName}</p>
                    <p className="text-xs text-muted-foreground">{review.tenantEmail}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Top Locations */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <SectionTitle
            title="Explore Top Locations"
            subtitle="Find properties in popular areas"
            center
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
            {locations.map((location, index) => (
              <motion.div
                key={location.name}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative h-64 rounded-xl overflow-hidden group cursor-pointer"
              >
                <img
                  src={location.image}
                  alt={location.name}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <div className="flex items-center gap-2 mb-1">
                    <MapPin className="w-4 h-4" />
                    <h3 className="font-semibold text-lg">{location.name}</h3>
                  </div>
                  <p className="text-sm opacity-90">{location.count} Properties</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center space-y-2"
              >
                <div className="flex items-center justify-center gap-2">
                  <Award className="w-8 h-8 text-primary" />
                  <span className="text-4xl font-bold text-primary">{stat.value}</span>
                </div>
                <p className="text-muted-foreground">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24 bg-primary">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-2xl mx-auto text-center space-y-6 text-primary-foreground"
          >
            <h2 className="text-3xl md:text-4xl font-bold">
              Ready to Find Your Dream Home?
            </h2>
            <p className="text-lg opacity-90">
              Join thousands of happy users who found their perfect rental with PropertyHub.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" variant="secondary">
                <Link href={isAuthenticated ? '/all-properties' : '/register'}>
                  {isAuthenticated ? 'Browse Properties' : 'Get Started'}
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary">
                <Link href="/all-properties">Explore Listings</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
