"use client";

import { useState, useEffect } from 'react';
import { QuickStatsCard, QuickStatsCardSkeleton } from './quick-stats-card';
import { getStatCards, StatCard } from '@/lib/data/stats-data';
import { cn } from '@/lib/utils';

interface StatsDashboardProps {
  className?: string;
  showDescriptions?: boolean;
  animated?: boolean;
  title?: string;
  subtitle?: string;
}

export function StatsDashboard({ 
  className,
  showDescriptions = true,
  animated = true,
  title = "Real-time Statistics",
  subtitle = "Live data from disaster response operations nationwide"
}: StatsDashboardProps) {
  const [stats, setStats] = useState<StatCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefreshTime, setLastRefreshTime] = useState<string>('');

  useEffect(() => {
    // Simulate loading delay for realistic experience
    const loadStats = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const statsData = getStatCards();
        setStats(statsData);
        setLastRefreshTime(new Date().toLocaleTimeString());
      } catch (err) {
        setError('Failed to load statistics. Please try again.');
        console.error('Error loading stats:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadStats();
  }, []);

  const handleRefresh = () => {
    setIsLoading(true);
    // Simulate refresh
    setTimeout(() => {
      const statsData = getStatCards();
      setStats(statsData);
      setLastRefreshTime(new Date().toLocaleTimeString());
      setIsLoading(false);
    }, 500);
  };

  if (error) {
    return (
      <section className={cn("py-12 bg-gray-50", className)}>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
              <div className="text-red-600 mb-2">
                <svg className="h-8 w-8 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-red-800 mb-2">Error Loading Statistics</h3>
              <p className="text-red-600 text-sm mb-4">{error}</p>
              <button
                onClick={handleRefresh}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={cn("py-12 bg-gray-50", className)}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            {title}
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            {subtitle}
          </p>
          
          {/* Refresh Button */}
          <div className="mt-6">
            <button
              onClick={handleRefresh}
              disabled={isLoading}
              className={cn(
                "inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium transition-colors",
                isLoading 
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
                  : "bg-white text-gray-700 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <svg 
                className={cn(
                  "h-4 w-4 mr-2",
                  isLoading && "animate-spin"
                )} 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              {isLoading ? 'Refreshing...' : 'Refresh Data'}
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading ? (
            // Loading skeletons
            Array.from({ length: 4 }).map((_, index) => (
              <QuickStatsCardSkeleton 
                key={`skeleton-${index}`}
                className={animated ? "animate-pulse" : ""}
              />
            ))
          ) : (
            // Actual stats cards
            stats.map((stat, index) => (
              <QuickStatsCard
                key={`${stat.title}-${index}`}
                stat={stat}
                showDescription={showDescriptions}
                animated={animated}
                className={cn(
                  "transition-all duration-300",
                  animated && "hover:shadow-xl"
                )}
              />
            ))
          )}
        </div>

        {/* Additional Info */}
        <div className="mt-10 text-center">
          <p className="text-sm text-gray-500">
            Data is updated every 5 minutes.{lastRefreshTime && ` Last refresh: ${lastRefreshTime}`}
          </p>
          <div className="mt-4 flex justify-center space-x-6 text-xs text-gray-400">
            <div className="flex items-center">
              <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
              System Online
            </div>
            <div className="flex items-center">
              <div className="w-2 h-2 bg-blue-400 rounded-full mr-2"></div>
              Real-time Data
            </div>
            <div className="flex items-center">
              <div className="w-2 h-2 bg-yellow-400 rounded-full mr-2"></div>
              Auto-refresh Enabled
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// Compact version for smaller spaces
export function CompactStatsDashboard({ 
  className,
  animated = true 
}: { 
  className?: string;
  animated?: boolean;
}) {
  const stats = getStatCards();

  return (
    <div className={cn("grid grid-cols-2 lg:grid-cols-4 gap-4", className)}>
      {stats.map((stat, index) => (
        <QuickStatsCard
          key={`compact-${stat.title}-${index}`}
          stat={stat}
          showDescription={false}
          animated={animated}
          className="bg-white/80 backdrop-blur-sm"
        />
      ))}
    </div>
  );
}

export default StatsDashboard;