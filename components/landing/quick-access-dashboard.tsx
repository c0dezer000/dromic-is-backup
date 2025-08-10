'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { QuickAccessCard } from './quick-access-card';
import { ActivityCard } from './activity-card';
import { 
  quickAccessItems, 
  getQuickAccessByCategory, 
  getLatestActivities 
} from '@/lib/data/quick-access-data';
import { 
  Zap, 
  Activity, 
  Users, 
  Shield, 
  BarChart3, 
  Settings,
  ChevronRight,
  ExternalLink
} from 'lucide-react';

interface QuickAccessDashboardProps {
  userRole?: string;
  isAuthenticated?: boolean;
  showRecentActivities?: boolean;
}

export function QuickAccessDashboard({ 
  userRole, 
  isAuthenticated = false, 
  showRecentActivities = true 
}: QuickAccessDashboardProps) {
  const [activeTab, setActiveTab] = useState('all');

  // Get items by category
  const publicItems = getQuickAccessByCategory('public');
  const responderItems = getQuickAccessByCategory('responder');
  const reportsItems = getQuickAccessByCategory('reports');
  const adminItems = getQuickAccessByCategory('admin');
  const latestActivities = getLatestActivities(6);

  // Filter items based on active tab
  const getFilteredItems = () => {
    switch (activeTab) {
      case 'public':
        return publicItems;
      case 'responder':
        return responderItems;
      case 'reports':
        return reportsItems;
      case 'admin':
        return adminItems;
      default:
        return quickAccessItems;
    }
  };

  const filteredItems = getFilteredItems();

  const handleItemClick = (href: string) => {
    // In a real application, this would handle navigation
    console.log('Navigating to:', href);
  };

  const handleActivityClick = (activityId: string) => {
    // In a real application, this would show activity details
    console.log('Viewing activity:', activityId);
  };

  return (
    <section className="py-12 bg-white">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Zap className="h-8 w-8 text-blue-600" />
            <h2 className="text-3xl font-bold text-gray-900">
              Quick Access Dashboard
            </h2>
          </div>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Access essential DROMIC-IS features and services quickly. Get real-time updates and manage disaster response operations efficiently.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Access Items */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">
                Quick Access
              </h3>
              {!isAuthenticated && (
                <Button variant="outline" size="sm" className="gap-2">
                  <ExternalLink className="h-4 w-4" />
                  Login for More Access
                </Button>
              )}
            </div>

            {/* Category Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="all" className="text-xs">
                  All
                </TabsTrigger>
                <TabsTrigger value="public" className="text-xs">
                  <Users className="h-3 w-3 mr-1" />
                  Public
                </TabsTrigger>
                <TabsTrigger value="responder" className="text-xs">
                  <Shield className="h-3 w-3 mr-1" />
                  Responder
                </TabsTrigger>
                <TabsTrigger value="reports" className="text-xs">
                  <BarChart3 className="h-3 w-3 mr-1" />
                  Reports
                </TabsTrigger>
                <TabsTrigger value="admin" className="text-xs">
                  <Settings className="h-3 w-3 mr-1" />
                  Admin
                </TabsTrigger>
              </TabsList>
            </Tabs>

            {/* Quick Access Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredItems.map((item) => (
                <QuickAccessCard
                  key={item.id}
                  item={item}
                  userRole={userRole}
                  isAuthenticated={isAuthenticated}
                  onClick={() => handleItemClick(item.href)}
                />
              ))}
            </div>

            {filteredItems.length === 0 && (
              <div className="text-center py-8">
                <div className="text-gray-400 mb-2">
                  <Settings className="h-12 w-12 mx-auto" />
                </div>
                <h4 className="text-lg font-medium text-gray-900 mb-2">
                  No items available
                </h4>
                <p className="text-gray-600">
                  {activeTab === 'admin' 
                    ? 'Admin features require special permissions.' 
                    : 'No items found in this category.'}
                </p>
              </div>
            )}
          </div>

          {/* Recent Activities Sidebar */}
          {showRecentActivities && (
            <div className="lg:col-span-1">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900">
                  Recent Activities
                </h3>
                <Button variant="ghost" size="sm" className="gap-1">
                  <Activity className="h-4 w-4" />
                  View All
                </Button>
              </div>

              <div className="space-y-3">
                {latestActivities.map((activity) => (
                  <ActivityCard
                    key={activity.id}
                    activity={activity}
                    onClick={() => handleActivityClick(activity.id)}
                  />
                ))}
              </div>

              {/* View More Activities */}
              <div className="mt-6">
                <Button variant="outline" className="w-full gap-2">
                  View All Activities
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Call to Action */}
        <div className="mt-12 text-center">
          <div className="bg-blue-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Need Help Getting Started?
            </h3>
            <p className="text-gray-600 mb-4">
              Access our comprehensive guides and documentation to make the most of DROMIC-IS features.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Button variant="outline">
                User Guide
              </Button>
              <Button>
                Contact Support
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default QuickAccessDashboard;