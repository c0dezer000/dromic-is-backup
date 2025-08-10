'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  Home,
  BarChart3,
  FileText,
  Users,
  Newspaper,
  Info,
  ChevronDown,
  ChevronRight,
  Search
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface NavigationItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  children?: NavigationItem[];
}

interface MobileNavigationProps {
  className?: string;
}

const navigationItems: NavigationItem[] = [
  {
    label: 'Home',
    href: '/',
    icon: Home
  },
  {
    label: 'News',
    href: '/news',
    icon: Newspaper
  },
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: BarChart3,
    children: [
      { label: 'Overview', href: '/dashboard', icon: BarChart3 },
      { label: 'Incidents', href: '/dashboard/incidents', icon: FileText },
      { label: 'Evacuation Centers', href: '/dashboard/evacuation', icon: Home },
      { label: 'Assistance Distribution', href: '/dashboard/assistance', icon: Users },
      { label: 'Reports', href: '/dashboard/reports', icon: FileText }
    ]
  },
  {
    label: 'Reports',
    href: '/reports',
    icon: FileText
  },
  {
    label: 'Resources',
    href: '/resources',
    icon: FileText
  },
  {
    label: 'About',
    href: '/about',
    icon: Info
  }
];

export function MobileNavigation({ className }: MobileNavigationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const pathname = usePathname();

  // Close menu when route changes
  useEffect(() => {
    setIsOpen(false);
    setExpandedItems([]);
  }, [pathname]);

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const toggleExpanded = (label: string) => {
    setExpandedItems(prev => 
      prev.includes(label) 
        ? prev.filter(item => item !== label)
        : [...prev, label]
    );
  };

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(href);
  };

  const filteredItems = navigationItems.filter(item => 
    item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.children?.some(child => 
      child.label.toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  return (
    <div className={cn("lg:hidden", className)}>
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="relative z-50 p-2"
        aria-label={isOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={isOpen}
        aria-controls="mobile-navigation"
      >
        <div className="relative w-6 h-6">
          <Menu 
            className={cn(
              "absolute inset-0 w-6 h-6 transition-all duration-300 ease-in-out",
              isOpen ? "opacity-0 rotate-180 scale-75" : "opacity-100 rotate-0 scale-100"
            )}
          />
          <X 
            className={cn(
              "absolute inset-0 w-6 h-6 transition-all duration-300 ease-in-out",
              isOpen ? "opacity-100 rotate-0 scale-100" : "opacity-0 rotate-180 scale-75"
            )}
          />
        </div>
      </Button>

      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
      />

      {/* Mobile menu panel */}
      <div
        id="mobile-navigation"
        className={cn(
          "fixed top-0 right-0 h-full w-80 max-w-[85vw] bg-white dark:bg-gray-900 shadow-2xl z-50",
          "transform transition-transform duration-300 ease-in-out",
          "border-l border-gray-200 dark:border-gray-700",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-nav-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 id="mobile-nav-title" className="text-lg font-semibold text-gray-900 dark:text-white">
            Navigation
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsOpen(false)}
            className="p-2"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search navigation..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              aria-label="Search navigation items"
            />
          </div>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 overflow-y-auto p-4" role="navigation">
          <ul className="space-y-2" role="list">
            {filteredItems.map((item) => {
              const Icon = item.icon;
              const hasChildren = item.children && item.children.length > 0;
              const isExpanded = expandedItems.includes(item.label);
              const itemIsActive = isActive(item.href);

              return (
                <li key={item.label} role="listitem">
                  <div className="space-y-1">
                    {/* Main item */}
                    <div className="flex items-center">
                      <Link
                        href={item.href}
                        className={cn(
                          "flex items-center flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                          "hover:bg-gray-100 dark:hover:bg-gray-800",
                          "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
                          itemIsActive
                            ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300"
                            : "text-gray-700 dark:text-gray-300"
                        )}
                        aria-current={itemIsActive ? 'page' : undefined}
                      >
                        <Icon className="w-5 h-5 mr-3 flex-shrink-0" aria-hidden="true" />
                        <span className="flex-1">{item.label}</span>
                      </Link>
                      
                      {hasChildren && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleExpanded(item.label)}
                          className="p-1 ml-1"
                          aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${item.label} submenu`}
                          aria-expanded={isExpanded}
                        >
                          <ChevronDown 
                            className={cn(
                              "w-4 h-4 transition-transform duration-200",
                              isExpanded ? "rotate-180" : "rotate-0"
                            )}
                          />
                        </Button>
                      )}
                    </div>

                    {/* Submenu */}
                    {hasChildren && (
                      <div
                        className={cn(
                          "overflow-hidden transition-all duration-300 ease-in-out",
                          isExpanded ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
                        )}
                      >
                        <ul className="ml-8 mt-1 space-y-1" role="list">
                          {item.children?.map((child) => {
                            const ChildIcon = child.icon;
                            const childIsActive = isActive(child.href);

                            return (
                              <li key={child.label} role="listitem">
                                <Link
                                  href={child.href}
                                  className={cn(
                                    "flex items-center px-3 py-2 rounded-lg text-sm transition-all duration-200",
                                    "hover:bg-gray-100 dark:hover:bg-gray-800",
                                    "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
                                    childIsActive
                                      ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 font-medium"
                                      : "text-gray-600 dark:text-gray-400"
                                  )}
                                  aria-current={childIsActive ? 'page' : undefined}
                                >
                                  <ChildIcon className="w-4 h-4 mr-3 flex-shrink-0" aria-hidden="true" />
                                  <span>{child.label}</span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
            DROMIC-IS &copy; 2025
          </div>
        </div>
      </div>
    </div>
  );
}