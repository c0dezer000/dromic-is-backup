'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Search, X, Clock, TrendingUp, FileText, Users, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

interface SearchResult {
  id: string;
  title: string;
  description: string;
  href: string;
  category: 'page' | 'feature' | 'report' | 'news';
  icon: React.ComponentType<{ className?: string }>;
}

interface SearchNavigationProps {
  className?: string;
}

// Mock search data - in real implementation, this would come from API
const searchData: SearchResult[] = [
  {
    id: '1',
    title: 'Dashboard Overview',
    description: 'View real-time statistics and incident monitoring',
    href: '/dashboard',
    category: 'page',
    icon: BarChart3
  },
  {
    id: '2',
    title: 'Incident Management',
    description: 'Create and manage disaster incidents',
    href: '/dashboard/incidents',
    category: 'feature',
    icon: FileText
  },
  {
    id: '3',
    title: 'Evacuation Centers',
    description: 'Monitor evacuation center capacity and status',
    href: '/dashboard/evacuation',
    category: 'feature',
    icon: Users
  },
  {
    id: '4',
    title: 'Situation Reports',
    description: 'Access historical and current situation reports',
    href: '/reports',
    category: 'page',
    icon: FileText
  },
  {
    id: '5',
    title: 'Responder Registry',
    description: 'Manage emergency response personnel database',
    href: '/registry',
    category: 'page',
    icon: Users
  },
  {
    id: '6',
    title: 'Regional News Updates',
    description: 'Latest disaster-related news and updates',
    href: '/news',
    category: 'news',
    icon: FileText
  }
];

const recentSearches = [
  'Typhoon reports',
  'Evacuation centers',
  'Relief distribution',
  'Emergency contacts'
];

const trendingSearches = [
  'Active incidents',
  'Regional updates',
  'Response teams',
  'Situation reports'
];

export function SearchNavigation({ className }: SearchNavigationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Handle search functionality
  useEffect(() => {
    if (query.trim()) {
      const filtered = searchData.filter(item =>
        item.title.toLowerCase().includes(query.toLowerCase()) ||
        item.description.toLowerCase().includes(query.toLowerCase())
      );
      setResults(filtered);
      setSelectedIndex(-1);
    } else {
      setResults([]);
      setSelectedIndex(-1);
    }
  }, [query]);

  // Handle click outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < results.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && results[selectedIndex]) {
          window.location.href = results[selectedIndex].href;
          setIsOpen(false);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        inputRef.current?.blur();
        break;
    }
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setSelectedIndex(-1);
    inputRef.current?.focus();
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'page': return BarChart3;
      case 'feature': return FileText;
      case 'report': return FileText;
      case 'news': return FileText;
      default: return FileText;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'page': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300';
      case 'feature': return 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-300';
      case 'report': return 'bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-300';
      case 'news': return 'bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-300';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-300';
    }
  };

  return (
    <div ref={searchRef} className={cn("relative", className)}>
      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          ref={inputRef}
          type="text"
          placeholder="Search DROMIC-IS..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          className={cn(
            "pl-10 pr-10 w-full md:w-80 transition-all duration-200",
            isOpen && "ring-2 ring-blue-500 ring-offset-2"
          )}
          aria-label="Search DROMIC-IS"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          role="combobox"
          aria-autocomplete="list"
        />
        {query && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 h-6 w-6"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Search Results Dropdown */}
      {isOpen && (
        <Card className={cn(
          "absolute top-full right-0 mt-2 z-50 max-h-96 overflow-y-auto w-96 max-w-[90vw]",
          "border border-gray-200 dark:border-gray-700 shadow-lg",
          "animate-in fade-in-0 zoom-in-95 duration-200"
        )}>
          <div className="p-4">
            {query && results.length > 0 && (
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                  Search Results
                </h3>
                <ul role="listbox" className="space-y-1">
                  {results.map((result, index) => {
                    const Icon = result.icon;
                    const isSelected = index === selectedIndex;
                    
                    return (
                      <li key={result.id} role="option" aria-selected={isSelected}>
                        <Link
                          href={result.href}
                          onClick={() => setIsOpen(false)}
                          className={cn(
                            "flex items-start p-3 rounded-lg transition-colors duration-150",
                            "hover:bg-gray-50 dark:hover:bg-gray-800",
                            "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
                            isSelected && "bg-gray-50 dark:bg-gray-800"
                          )}
                        >
                          <Icon className="w-5 h-5 mt-0.5 mr-3 text-gray-400 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-gray-900 dark:text-white truncate">
                                {result.title}
                              </span>
                              <span className={cn(
                                "px-2 py-0.5 text-xs font-medium rounded-full flex-shrink-0",
                                getCategoryColor(result.category)
                              )}>
                                {result.category}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                              {result.description}
                            </p>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {query && results.length === 0 && (
              <div className="text-center py-6">
                <Search className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  No results found for "{query}"
                </p>
              </div>
            )}

            {!query && (
              <div className="space-y-4">
                {/* Recent Searches */}
                <div>
                  <h3 className="flex items-center text-sm font-medium text-gray-900 dark:text-white mb-2">
                    <Clock className="w-4 h-4 mr-2" />
                    Recent Searches
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((search) => (
                      <button
                        key={search}
                        onClick={() => setQuery(search)}
                        className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                      >
                        {search}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Trending Searches */}
                <div>
                  <h3 className="flex items-center text-sm font-medium text-gray-900 dark:text-white mb-2">
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Trending
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {trendingSearches.map((search) => (
                      <button
                        key={search}
                        onClick={() => setQuery(search)}
                        className="px-3 py-1 text-sm bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                      >
                        {search}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}