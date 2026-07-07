'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import PropertyCard from '@/components/properties/PropertyCard';
import SectionTitle from '@/components/ui/section-title';
import { Button } from '@/components/ui/button';
import LoadingSpinner from '@/components/ui/loading-spinner';
import { apiGet } from '@/lib/proxy';
import {
  Home,
  SlidersHorizontal,
  ChevronDown
} from 'lucide-react';

const propertyTypes = ['All', 'Apartment', 'House', 'Condo', 'Studio', 'Villa', 'Townhouse', 'Office'];
const sortOptions = [
  { value: 'createdAt-desc', label: 'Newest First' },
  { value: 'createdAt-asc', label: 'Oldest First' },
  { value: 'rent-asc', label: 'Price: Low to High' },
  { value: 'rent-desc', label: 'Price: High to Low' },
];

async function fetchProperties(params) {
  const queryString = new URLSearchParams(params).toString();
  return apiGet(`/properties${queryString ? `?${queryString}` : ''}`);
}

export default function AllPropertiesPage() {
  const searchParams = useSearchParams();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    propertyType: searchParams.get('propertyType') || 'All',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sortBy: 'createdAt-desc',
  });
  const [showFilters, setShowFilters] = useState(false);

  // Parse sortBy
  const [sortField, sortOrder] = filters.sortBy.split('-');

  const queryParams = {
    search: filters.search,
    propertyType: filters.propertyType === 'All' ? '' : filters.propertyType,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    sortBy: sortField,
    order: sortOrder,
    page,
    limit: 9,
  };

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['properties', queryParams],
    queryFn: () => fetchProperties(queryParams),
  });

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    refetch();
  };

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
    setPage(1);
  };

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        <SectionTitle
          title="All Properties"
          subtitle="Find your perfect rental from our extensive listings"
          center
        />

        {/* Search and Filters */}
        <div className="mt-10 space-y-4">
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex gap-4">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Search by location or property name..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="w-full px-4 py-3 pl-12 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <Home className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            </div>
            <Button type="submit" size="lg">
              Search
            </Button>
          </form>

          {/* Filter and Sort Controls */}
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="md:hidden"
            >
              <SlidersHorizontal className="w-4 h-4 mr-2" />
              Filters
            </Button>

            <div
              className={`${
                showFilters ? 'flex' : 'hidden'
              } md:flex flex-col md:flex-row gap-4 flex-1`}
            >
              {/* Property Type Filter */}
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium whitespace-nowrap">Type:</label>
                <div className="relative">
                  <select
                    value={filters.propertyType}
                    onChange={(e) => handleFilterChange('propertyType', e.target.value)}
                    className="px-4 py-2 pr-8 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary appearance-none"
                  >
                    {propertyTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" />
                </div>
              </div>

              {/* Sort */}
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium whitespace-nowrap">Sort by:</label>
                <div className="relative">
                  <select
                    value={filters.sortBy}
                    onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                    className="px-4 py-2 pr-8 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary appearance-none"
                  >
                    {sortOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Results Count */}
            <div className="text-sm text-muted-foreground">
              {data?.pagination?.total || 0} properties found
            </div>
          </div>
        </div>

        {/* Properties Grid */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <LoadingSpinner size="lg" />
          </div>
        ) : data?.properties?.length === 0 ? (
          <div className="text-center py-20">
            <Home className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No properties found</h3>
            <p className="text-muted-foreground">
              Try adjusting your search or filters to find what you&apos;re looking for.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
              {data?.properties?.map((property) => (
                <PropertyCard key={property._id} property={property} />
              ))}
            </div>

            {/* Pagination */}
            {data?.pagination && data.pagination.pages > 1 && (
              <div className="flex justify-center gap-2 mt-12">
                <Button
                  variant="outline"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                {Array.from({ length: data.pagination.pages }, (_, i) => i + 1)
                  .filter(
                    (pageNum) =>
                      pageNum === 1 ||
                      pageNum === data.pagination.pages ||
                      (pageNum >= page - 1 && pageNum <= page + 1)
                  )
                  .map((pageNum, idx, arr) => {
                    const prevPage = arr[idx - 1];
                    const showDots = prevPage && pageNum - prevPage > 1;

                    return (
                      <div key={pageNum} className="flex items-center">
                        {showDots && (
                          <span className="px-2 text-muted-foreground">...</span>
                        )}
                        <Button
                          variant={page === pageNum ? 'default' : 'outline'}
                          onClick={() => setPage(pageNum)}
                          size="icon"
                        >
                          {pageNum}
                        </Button>
                      </div>
                    );
                  })}
                <Button
                  variant="outline"
                  onClick={() => setPage((p) => Math.min(data.pagination.pages, p + 1))}
                  disabled={page === data.pagination.pages}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
