"use client";

import { useState } from 'react';
import { LucideIcon } from 'lucide-react';
import * as Icons from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { StatCard, formatStatValue, getTrendIcon, getTrendColor } from '@/lib/data/stats-data';
import { cn } from '@/lib/utils';

interface QuickStatsCardProps {
  stat: StatCard;
  className?: string;
  showDescription?: boolean;
  animated?: boolean;
}

export function QuickStatsCard({ 
  stat, 
  className, 
  showDescription = true,
  animated = true 
}: QuickStatsCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  // Get the icon component dynamically
  const IconComponent = (Icons as any)[stat.icon] as LucideIcon;
  const TrendIconComponent = (Icons as any)[getTrendIcon(stat.trend)] as LucideIcon;

  const formattedValue = formatStatValue(stat.value);
  const trendColorClass = getTrendColor(stat.trend);

  return (
    <Card 
      className={cn(
        "relative overflow-hidden transition-all duration-300 hover:shadow-lg border-0 bg-white",
        animated && "hover:scale-105 hover:-translate-y-1",
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <CardContent className="p-6">
        {/* Header with Icon and Trend */}
        <div className="flex items-start justify-between mb-4">
          <div className={cn(
            "p-3 rounded-lg transition-colors duration-300",
            isHovered ? "bg-blue-100" : "bg-gray-100"
          )}>
            {IconComponent && (
              <IconComponent className={cn(
                "h-6 w-6 transition-colors duration-300",
                isHovered ? "text-blue-600" : "text-gray-600"
              )} />
            )}
          </div>
          
          {stat.trend && TrendIconComponent && (
            <div className="flex items-center space-x-1">
              <TrendIconComponent className={cn("h-4 w-4", trendColorClass)} />
              <span className={cn("text-sm font-medium", trendColorClass)}>
                {stat.trend === 'up' ? '↗' : stat.trend === 'down' ? '↘' : '→'}
              </span>
            </div>
          )}
        </div>

        {/* Main Statistics */}
        <div className="space-y-2">
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-bold text-gray-900">
              {formattedValue}
            </span>
            <span className="text-sm font-medium text-gray-500 uppercase tracking-wide">
              {stat.unit}
            </span>
          </div>
          
          <h3 className="text-sm font-semibold text-gray-700 leading-tight">
            {stat.title}
          </h3>
        </div>

        {/* Description */}
        {showDescription && stat.description && (
          <p className="text-xs text-gray-500 mt-3 leading-relaxed">
            {stat.description}
          </p>
        )}

        {/* Last Updated */}
        {stat.lastUpdated && (
          <div className="mt-4 pt-3 border-t border-gray-100">
            <p className="text-xs text-gray-400">
              Last updated: {stat.lastUpdated.toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
        )}

        {/* Hover Effect Overlay */}
        <div className={cn(
          "absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5 transition-opacity duration-300",
          isHovered ? "opacity-100" : "opacity-0"
        )} />
      </CardContent>
    </Card>
  );
}

// Loading skeleton component
export function QuickStatsCardSkeleton({ className }: { className?: string }) {
  return (
    <Card className={cn("border-0 bg-white", className)}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="p-3 rounded-lg bg-gray-200 animate-pulse">
            <div className="h-6 w-6 bg-gray-300 rounded" />
          </div>
          <div className="flex items-center space-x-1">
            <div className="h-4 w-4 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 w-4 bg-gray-200 rounded animate-pulse" />
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex items-baseline space-x-2">
            <div className="h-8 w-20 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 w-16 bg-gray-200 rounded animate-pulse" />
          </div>
          <div className="h-4 w-32 bg-gray-200 rounded animate-pulse" />
        </div>
        
        <div className="mt-3">
          <div className="h-3 w-full bg-gray-200 rounded animate-pulse" />
          <div className="h-3 w-3/4 bg-gray-200 rounded animate-pulse mt-1" />
        </div>
        
        <div className="mt-4 pt-3 border-t border-gray-100">
          <div className="h-3 w-24 bg-gray-200 rounded animate-pulse" />
        </div>
      </CardContent>
    </Card>
  );
}