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
    <div className={cn("bg-gradient-to-r from-neutral-50 to-neutral-100 border-b border-neutral-200", className)}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="py-4"
        >
          <ol className="flex items-center space-x-2 text-sm">
            {/* Home icon as first item */}
            <li>
              <Link
                href="/"
                className="group flex items-center text-neutral-500 hover:text-[#1849a9] transition-all duration-200 hover:scale-105"
                aria-label="Home"
              >
                <div className="p-1.5 rounded-lg bg-white shadow-sm group-hover:shadow-md transition-all duration-200 group-hover:bg-[#1849a9] group-hover:text-white">
                  <Home className="h-4 w-4" />
                </div>
              </Link>
            </li>
            
            {breadcrumbItems.map((item, index) => {
              const isLast = index === breadcrumbItems.length - 1;
              
              return (
                <li key={index} className="flex items-center">
                  <div className="mx-2">
                    <ChevronRight className="h-4 w-4 text-neutral-400" aria-hidden="true" />
                  </div>
                  {item.href && !isLast ? (
                    <Link
                      href={item.href}
                      className="px-3 py-1.5 rounded-lg text-neutral-600 hover:text-[#1849a9] hover:bg-white hover:shadow-sm transition-all duration-200 font-medium"
                      aria-current={item.current ? 'page' : undefined}
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span
                      className={cn(
                        "px-3 py-1.5 rounded-lg font-semibold transition-all duration-200",
                        isLast 
                          ? "text-[#1849a9] bg-white shadow-sm border border-[#1849a9]/20" 
                          : "text-neutral-600 hover:bg-white hover:shadow-sm"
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
      </div>
    </div>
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