'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Search, Filter, X } from 'lucide-react';
import { PHILIPPINE_REGIONS, DISASTER_TYPES, INCIDENT_STATUS } from '@/lib/constants/regions';
import type { Region, DisasterType, IncidentStatus } from '@/lib/constants/regions';

interface NewsFilterProps {
  onFilterChange: (filters: {
    region?: Region;
    disasterType?: DisasterType;
    status?: IncidentStatus;
    search?: string;
  }) => void;
  activeFilters: {
    region?: Region;
    disasterType?: DisasterType;
    status?: IncidentStatus;
    search?: string;
  };
}

export function NewsFilter({ onFilterChange, activeFilters }: NewsFilterProps) {
  const [searchTerm, setSearchTerm] = useState(activeFilters.search || '');

  const handleFilterChange = (key: string, value: string | undefined) => {
    const newFilters = { ...activeFilters };
    if (value && value !== 'all') {
      newFilters[key as keyof typeof newFilters] = value as any;
    } else {
      delete newFilters[key as keyof typeof newFilters];
    }
    onFilterChange(newFilters);
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    const newFilters = { ...activeFilters };
    if (value.trim()) {
      newFilters.search = value.trim();
    } else {
      delete newFilters.search;
    }
    onFilterChange(newFilters);
  };

  const clearAllFilters = () => {
    setSearchTerm('');
    onFilterChange({});
  };

  const hasActiveFilters = Object.keys(activeFilters).length > 0;

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search news..."
          value={searchTerm}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Filter Controls */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium text-muted-foreground">Filters:</span>
        </div>

        {/* Region Filter */}
        <Select
          value={activeFilters.region || 'all'}
          onValueChange={(value) => handleFilterChange('region', value)}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Regions" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Regions</SelectItem>
            {PHILIPPINE_REGIONS.map((region) => (
              <SelectItem key={region} value={region}>
                {region}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Disaster Type Filter */}
        <Select
          value={activeFilters.disasterType || 'all'}
          onValueChange={(value) => handleFilterChange('disasterType', value)}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Disasters" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Disasters</SelectItem>
            {DISASTER_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Status Filter */}
        <Select
          value={activeFilters.status || 'all'}
          onValueChange={(value) => handleFilterChange('status', value)}
        >
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {INCIDENT_STATUS.map((status) => (
              <SelectItem key={status} value={status}>
                {status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Clear Filters Button */}
        {hasActiveFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={clearAllFilters}
            className="h-9"
          >
            <X className="h-3 w-3 mr-1" />
            Clear All
          </Button>
        )}
      </div>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2">
          {activeFilters.region && (
            <Badge variant="secondary" className="gap-1">
              Region: {activeFilters.region}
              <button
                onClick={() => handleFilterChange('region', undefined)}
                className="ml-1 hover:bg-secondary-foreground/20 rounded-full p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          {activeFilters.disasterType && (
            <Badge variant="secondary" className="gap-1">
              Type: {activeFilters.disasterType}
              <button
                onClick={() => handleFilterChange('disasterType', undefined)}
                className="ml-1 hover:bg-secondary-foreground/20 rounded-full p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          {activeFilters.status && (
            <Badge variant="secondary" className="gap-1">
              Status: {activeFilters.status}
              <button
                onClick={() => handleFilterChange('status', undefined)}
                className="ml-1 hover:bg-secondary-foreground/20 rounded-full p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          {activeFilters.search && (
            <Badge variant="secondary" className="gap-1">
              Search: "{activeFilters.search}"
              <button
                onClick={() => handleSearchChange('')}
                className="ml-1 hover:bg-secondary-foreground/20 rounded-full p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
        </div>
      )}
    </div>
  );
}

export default NewsFilter;