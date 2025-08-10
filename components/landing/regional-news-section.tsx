'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { NewsCard } from './news-card';
import { NewsFilter } from './news-filter';
import { regionalNews } from '@/lib/data/news-data';
import { ChevronRight, Newspaper, AlertCircle } from 'lucide-react';
import type { Region, DisasterType, IncidentStatus } from '@/lib/constants/regions';

interface RegionalNewsSectionProps {
  showAll?: boolean;
  maxItems?: number;
}

export function RegionalNewsSection({ showAll = false, maxItems = 6 }: RegionalNewsSectionProps) {
  const [filters, setFilters] = useState<{
    region?: Region;
    disasterType?: DisasterType;
    status?: IncidentStatus;
    search?: string;
  }>({});
  const [showFilters, setShowFilters] = useState(false);

  // Filter and search logic
  const filteredNews = useMemo(() => {
    let filtered = [...regionalNews];

    // Apply region filter
    if (filters.region) {
      filtered = filtered.filter(news => news.region === filters.region);
    }

    // Apply disaster type filter
    if (filters.disasterType) {
      filtered = filtered.filter(news => news.disasterType === filters.disasterType);
    }

    // Apply status filter
    if (filters.status) {
      filtered = filtered.filter(news => news.status === filters.status);
    }

    // Apply search filter
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(news => 
        news.location.toLowerCase().includes(searchTerm) ||
        news.description.toLowerCase().includes(searchTerm) ||
        news.disasterType.toLowerCase().includes(searchTerm)
      );
    }

    // Sort by last updated (most recent first)
    filtered.sort((a, b) => b.lastUpdated.getTime() - a.lastUpdated.getTime());

    // Limit results if not showing all
    if (!showAll && maxItems) {
      filtered = filtered.slice(0, maxItems);
    }

    return filtered;
  }, [filters, showAll, maxItems]);

  const handleViewReport = (reportLink: string) => {
    // In a real application, this would navigate to the report
    console.log('Navigating to report:', reportLink);
    // For now, we'll just log it
  };

  const activeIncidentsCount = regionalNews.filter(news => news.status === 'Active').length;
  const monitoringCount = regionalNews.filter(news => news.status === 'Monitoring').length;

  return (
    <section className="py-12 bg-gray-50">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Newspaper className="h-8 w-8 text-blue-600" />
            <h2 className="text-3xl font-bold text-gray-900">
              Regional News &amp; Updates
            </h2>
          </div>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Stay informed with real-time updates on disaster incidents and emergency responses across all Philippine regions.
          </p>
          
          {/* Quick Stats */}
          <div className="flex items-center justify-center gap-6 mt-6">
            <div className="flex items-center gap-2 text-sm">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span className="font-medium">{activeIncidentsCount} Active Incidents</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span className="font-medium">{monitoringCount} Under Monitoring</span>
            </div>
          </div>
        </div>

        {/* Filter Toggle Button */}
        <div className="flex justify-between items-center mb-6">
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="gap-2"
          >
            <AlertCircle className="h-4 w-4" />
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </Button>
          
          {!showAll && (
            <Button variant="ghost" className="gap-2">
              View All News
              <ChevronRight className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="mb-8 p-6 bg-white rounded-lg border">
            <NewsFilter
              onFilterChange={setFilters}
              activeFilters={filters}
            />
          </div>
        )}

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-sm text-gray-600">
            Showing {filteredNews.length} of {regionalNews.length} news items
            {Object.keys(filters).length > 0 && ' (filtered)'}
          </p>
        </div>

        {/* News Grid */}
        {filteredNews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredNews.map((news) => (
              <NewsCard
                key={news.id}
                news={news}
                onViewReport={handleViewReport}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No news items found
            </h3>
            <p className="text-gray-600">
              Try adjusting your filters or search terms to find relevant news.
            </p>
            {Object.keys(filters).length > 0 && (
              <Button
                variant="outline"
                onClick={() => setFilters({})}
                className="mt-4"
              >
                Clear All Filters
              </Button>
            )}
          </div>
        )}

        {/* Load More Button (for pagination) */}
        {!showAll && filteredNews.length >= maxItems && (
          <div className="text-center mt-8">
            <Button size="lg" className="gap-2">
              Load More News
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}

export default RegionalNewsSection;