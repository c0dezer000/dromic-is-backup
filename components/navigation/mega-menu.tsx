'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ChevronDown,
  BarChart3,
  FileText,
  Users,
  Home,
  Package,
  AlertTriangle,
  MapPin,
  TrendingUp,
  Download,
  Settings,
  HelpCircle,
  Phone,
  Mail,
  ExternalLink
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface MegaMenuSection {
  title: string;
  items: MegaMenuItem[];
}

interface MegaMenuItem {
  label: string;
  href: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  external?: boolean;
}

interface MegaMenuConfig {
  label: string;
  href: string;
  sections: MegaMenuSection[];
  featured?: {
    title: string;
    description: string;
    href: string;
    image?: string;
  };
}

interface MegaMenuProps {
  className?: string;
}

const megaMenuConfig: Record<string, MegaMenuConfig> = {
  dashboard: {
    label: 'Dashboard',
    href: '/dashboard',
    sections: [
      {
        title: 'Overview',
        items: [
          {
            label: 'Dashboard Home',
            href: '/dashboard',
            description: 'Real-time statistics and monitoring',
            icon: BarChart3
          },
          {
            label: 'Analytics',
            href: '/dashboard/analytics',
            description: 'Data insights and trends',
            icon: TrendingUp
          },
          {
            label: 'Quick Actions',
            href: '/dashboard/quick-actions',
            description: 'Frequently used operations',
            icon: Settings
          }
        ]
      },
      {
        title: 'Incident Management',
        items: [
          {
            label: 'Active Incidents',
            href: '/dashboard/incidents',
            description: 'Current disaster events',
            icon: AlertTriangle,
            badge: 'Live'
          },
          {
            label: 'Create Incident',
            href: '/dashboard/incidents/create',
            description: 'Report new disaster event',
            icon: FileText
          },
          {
            label: 'Incident History',
            href: '/dashboard/incidents/history',
            description: 'Past incident records',
            icon: FileText
          }
        ]
      },
      {
        title: 'Operations',
        items: [
          {
            label: 'Evacuation Centers',
            href: '/dashboard/evacuation',
            description: 'Monitor shelter capacity',
            icon: Home
          },
          {
            label: 'Assistance Distribution',
            href: '/dashboard/assistance',
            description: 'Track relief goods',
            icon: Package
          },
          {
            label: 'Response Teams',
            href: '/dashboard/teams',
            description: 'Manage deployment',
            icon: Users
          }
        ]
      }
    ],
    featured: {
      title: 'Emergency Response Protocol',
      description: 'Quick access to emergency procedures and contact information',
      href: '/dashboard/emergency-protocol'
    }
  },
  reports: {
    label: 'Reports',
    href: '/reports',
    sections: [
      {
        title: 'Current Reports',
        items: [
          {
            label: 'Situation Reports',
            href: '/reports/situation',
            description: 'Latest incident reports',
            icon: FileText,
            badge: 'Updated'
          },
          {
            label: 'Daily Summaries',
            href: '/reports/daily',
            description: 'Daily operational summaries',
            icon: FileText
          },
          {
            label: 'Regional Updates',
            href: '/reports/regional',
            description: 'Region-specific reports',
            icon: MapPin
          }
        ]
      },
      {
        title: 'Historical Data',
        items: [
          {
            label: 'Archive',
            href: '/reports/archive',
            description: 'Historical report database',
            icon: FileText
          },
          {
            label: 'Annual Reports',
            href: '/reports/annual',
            description: 'Yearly summaries',
            icon: FileText
          },
          {
            label: 'Statistical Analysis',
            href: '/reports/statistics',
            description: 'Data trends and patterns',
            icon: TrendingUp
          }
        ]
      },
      {
        title: 'Export & Download',
        items: [
          {
            label: 'Generate Report',
            href: '/reports/generate',
            description: 'Create custom reports',
            icon: FileText
          },
          {
            label: 'Download Center',
            href: '/reports/downloads',
            description: 'Access downloadable files',
            icon: Download
          },
          {
            label: 'Export Data',
            href: '/reports/export',
            description: 'Export in various formats',
            icon: Download
          }
        ]
      }
    ]
  },
  resources: {
    label: 'Resources',
    href: '/resources',
    sections: [
      {
        title: 'Documentation',
        items: [
          {
            label: 'User Guide',
            href: '/resources/user-guide',
            description: 'Complete system documentation',
            icon: HelpCircle
          },
          {
            label: 'API Documentation',
            href: '/resources/api-docs',
            description: 'Developer resources',
            icon: FileText
          },
          {
            label: 'Training Materials',
            href: '/resources/training',
            description: 'Educational content',
            icon: FileText
          }
        ]
      },
      {
        title: 'Support',
        items: [
          {
            label: 'Help Center',
            href: '/resources/help',
            description: 'Get assistance and support',
            icon: HelpCircle
          },
          {
            label: 'Contact Support',
            href: '/resources/contact',
            description: 'Reach our support team',
            icon: Mail
          },
          {
            label: 'Emergency Contacts',
            href: '/resources/emergency-contacts',
            description: 'Critical contact information',
            icon: Phone
          }
        ]
      },
      {
        title: 'External Links',
        items: [
          {
            label: 'DSWD Official',
            href: 'https://dswd.gov.ph',
            description: 'Department of Social Welfare',
            icon: ExternalLink,
            external: true
          },
          {
            label: 'NDRRMC',
            href: 'https://ndrrmc.gov.ph',
            description: 'National Disaster Risk Reduction',
            icon: ExternalLink,
            external: true
          },
          {
            label: 'PAGASA',
            href: 'https://pagasa.dost.gov.ph',
            description: 'Weather monitoring',
            icon: ExternalLink,
            external: true
          }
        ]
      }
    ]
  }
};

export function MegaMenu({ className }: MegaMenuProps) {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [timeoutId, setTimeoutId] = useState<NodeJS.Timeout | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  const handleMouseEnter = (menuKey: string) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      setTimeoutId(null);
    }
    setActiveMenu(menuKey);
  };

  const handleMouseLeave = () => {
    const id = setTimeout(() => {
      setActiveMenu(null);
    }, 150);
    setTimeoutId(id);
  };

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(href);
  };

  useEffect(() => {
    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [timeoutId]);

  return (
    <div ref={menuRef} className={cn("hidden lg:flex items-center space-x-1", className)}>
      {/* Home Link */}
      <Link
        href="/"
        className={cn(
          "px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200",
          "hover:bg-gray-100 dark:hover:bg-gray-800",
          "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
          isActive('/') 
            ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300"
            : "text-gray-700 dark:text-gray-300"
        )}
      >
        Home
      </Link>

      {/* Mega Menu Items */}
      {Object.entries(megaMenuConfig).map(([key, config]) => {
        const isMenuActive = isActive(config.href);
        const isOpen = activeMenu === key;

        return (
          <div
            key={key}
            className="relative"
            onMouseEnter={() => handleMouseEnter(key)}
            onMouseLeave={handleMouseLeave}
          >
            <Button
              variant="ghost"
              className={cn(
                "px-3 py-2 text-sm font-medium transition-colors duration-200",
                "hover:bg-gray-100 dark:hover:bg-gray-800",
                "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
                isMenuActive
                  ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300"
                  : "text-gray-700 dark:text-gray-300"
              )}
              aria-expanded={isOpen}
              aria-haspopup="true"
            >
              {config.label}
              <ChevronDown 
                className={cn(
                  "ml-1 w-4 h-4 transition-transform duration-200",
                  isOpen ? "rotate-180" : "rotate-0"
                )}
              />
            </Button>

            {/* Mega Menu Dropdown */}
            {isOpen && (
              <Card className={cn(
                "absolute top-full left-1/2 transform -translate-x-1/2 mt-2 z-50",
                "w-[800px] max-w-[90vw] border border-gray-200 dark:border-gray-700 shadow-xl overflow-hidden",
                "animate-in fade-in-0 zoom-in-95 duration-200"
              )}>
                <div className="p-6">
                  <div className="grid grid-cols-12 gap-6">
                    {/* Menu Sections */}
                    <div className="col-span-9">
                      <div className="grid grid-cols-3 gap-6">
                        {config.sections.map((section) => (
                          <div key={section.title}>
                            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                              {section.title}
                            </h3>
                            <ul className="space-y-2">
                              {section.items.map((item) => {
                                const Icon = item.icon;
                                return (
                                  <li key={item.href}>
                                    <Link
                                      href={item.href}
                                      target={item.external ? '_blank' : undefined}
                                      rel={item.external ? 'noopener noreferrer' : undefined}
                                      className={cn(
                                        "flex items-start p-2 rounded-lg transition-colors duration-150",
                                        "hover:bg-gray-50 dark:hover:bg-gray-800",
                                        "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
                                        "group"
                                      )}
                                      onClick={() => setActiveMenu(null)}
                                    >
                                      <Icon className="w-5 h-5 mt-0.5 mr-3 text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300 flex-shrink-0" />
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                          <span className="font-medium text-gray-900 dark:text-white text-sm">
                                            {item.label}
                                          </span>
                                          {item.badge && (
                                            <span className="px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300 rounded-full">
                                              {item.badge}
                                            </span>
                                          )}
                                          {item.external && (
                                            <ExternalLink className="w-3 h-3 text-gray-400" />
                                          )}
                                        </div>
                                        <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">
                                          {item.description}
                                        </p>
                                      </div>
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Featured Section */}
                    {config.featured && (
                      <div className="col-span-3 border-l border-gray-200 dark:border-gray-700 pl-6">
                        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-4">
                          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                            {config.featured.title}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                            {config.featured.description}
                          </p>
                          <Link
                            href={config.featured.href}
                            className="inline-flex items-center text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
                            onClick={() => setActiveMenu(null)}
                          >
                            Learn more
                            <ChevronDown className="ml-1 w-4 h-4 rotate-[-90deg]" />
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            )}
          </div>
        );
      })}

      {/* Simple Navigation Links */}
      <Link
        href="/registry"
        className={cn(
          "px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200",
          "hover:bg-gray-100 dark:hover:bg-gray-800",
          "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
          isActive('/registry')
            ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300"
            : "text-gray-700 dark:text-gray-300"
        )}
      >
        Registry
      </Link>

      <Link
        href="/news"
        className={cn(
          "px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200",
          "hover:bg-gray-100 dark:hover:bg-gray-800",
          "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
          isActive('/news')
            ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300"
            : "text-gray-700 dark:text-gray-300"
        )}
      >
        News
      </Link>

      <Link
        href="/about"
        className={cn(
          "px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200",
          "hover:bg-gray-100 dark:hover:bg-gray-800",
          "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
          isActive('/about')
            ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300"
            : "text-gray-700 dark:text-gray-300"
        )}
      >
        About
      </Link>
    </div>
  );
}