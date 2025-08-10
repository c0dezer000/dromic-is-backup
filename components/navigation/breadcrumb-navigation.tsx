'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

interface BreadcrumbItem {
  label: string;
  href?: string;
  current?: boolean;
}

interface BreadcrumbNavigationProps {
  items?: BreadcrumbItem[];
  className?: string;
}

export function BreadcrumbNavigation({ items, className }: BreadcrumbNavigationProps) {
  const pathname = usePathname();
  const dynamicItems = useBreadcrumbs(pathname);
  const breadcrumbItems = items || dynamicItems;
  
  if (!breadcrumbItems || breadcrumbItems.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn(
        "flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400",
        className
      )}
    >
      <ol className="flex items-center space-x-1">
        {/* Home icon as first item */}
        <li>
          <Link
            href="/"
            className="flex items-center hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            aria-label="Home"
          >
            <Home className="h-4 w-4" />
          </Link>
        </li>
        
        {breadcrumbItems.map((item, index) => {
          const isLast = index === breadcrumbItems.length - 1;
          
          return (
            <li key={index} className="flex items-center">
              <ChevronRight className="h-4 w-4 mx-1 text-gray-400" aria-hidden="true" />
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  aria-current={item.current ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className={cn(
                    "font-medium",
                    isLast ? "text-gray-900 dark:text-gray-100" : "text-gray-600 dark:text-gray-400"
                  )}
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// Hook for generating breadcrumbs based on pathname
export function useBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const segments = pathname.split('/').filter(Boolean);
  
  const breadcrumbs: BreadcrumbItem[] = segments.map((segment, index) => {
    const href = '/' + segments.slice(0, index + 1).join('/');
    const isLast = index === segments.length - 1;
    
    // Convert segment to readable label
    const label = segment
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
    
    return {
      label,
      href: isLast ? undefined : href,
      current: isLast
    };
  });
  
  return breadcrumbs;
}

// Predefined breadcrumb configurations for common pages
export const BREADCRUMB_CONFIGS: Record<string, BreadcrumbItem[]> = {
  '/dashboard': [
    { label: 'Dashboard', current: true }
  ],
  '/dashboard/incidents': [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Incidents', current: true }
  ],
  '/dashboard/evacuation': [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Evacuation Centers', current: true }
  ],
  '/dashboard/assistance': [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Assistance Distribution', current: true }
  ],
  '/dashboard/reports': [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Reports', current: true }
  ],
  '/dashboard/profile': [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Profile', current: true }
  ],
  '/news': [
    { label: 'News & Updates', current: true }
  ],
  '/reports': [
    { label: 'Situation Reports', current: true }
  ],
  '/registry': [
    { label: 'Responder Registry', current: true }
  ],
  '/about': [
    { label: 'About Us', current: true }
  ]
};