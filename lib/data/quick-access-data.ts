import { 
  Users, 
  MessageSquare, 
  FileText, 
  Shield, 
  Database, 
  Settings, 
  BarChart3, 
  MapPin,
  Phone,
  Download,
  UserPlus,
  Search
} from 'lucide-react';

export interface QuickAccessItem {
  id: string;
  title: string;
  description: string;
  icon: any;
  href: string;
  category: 'public' | 'responder' | 'admin' | 'reports';
  requiresAuth?: boolean;
  roles?: string[];
  isExternal?: boolean;
}

export interface RecentActivity {
  id: string;
  type: 'incident' | 'report' | 'registration' | 'update';
  title: string;
  description: string;
  timestamp: Date;
  region?: string;
  status?: 'active' | 'completed' | 'pending';
}

export const quickAccessItems: QuickAccessItem[] = [
  // Public Access Items
  {
    id: 'responder-registry',
    title: 'Responder Registry',
    description: 'Register as an emergency responder or search for available response teams in your area.',
    icon: Users,
    href: '/registry/responders',
    category: 'public',
    requiresAuth: false
  },
  {
    id: 'e-reklamo',
    title: 'e-Reklamo System',
    description: 'Submit complaints, feedback, or report issues related to disaster response operations.',
    icon: MessageSquare,
    href: '/e-reklamo',
    category: 'public',
    requiresAuth: false
  },
  {
    id: 'situation-reports',
    title: 'Situation Reports',
    description: 'Access current and historical disaster situation reports from all regions.',
    icon: FileText,
    href: '/reports/situation',
    category: 'public',
    requiresAuth: false
  },
  {
    id: 'emergency-contacts',
    title: 'Emergency Contacts',
    description: 'Find emergency hotlines and contact information for disaster response agencies.',
    icon: Phone,
    href: '/contacts/emergency',
    category: 'public',
    requiresAuth: false
  },
  
  // Responder Access Items
  {
    id: 'incident-dashboard',
    title: 'Incident Dashboard',
    description: 'Monitor active incidents, evacuation centers, and response operations in real-time.',
    icon: Shield,
    href: '/dashboard/incidents',
    category: 'responder',
    requiresAuth: true,
    roles: ['responder', 'fo', 'co', 'admin']
  },
  {
    id: 'data-entry',
    title: 'Data Entry Portal',
    description: 'Submit incident reports, evacuation data, and assistance distribution records.',
    icon: Database,
    href: '/dashboard/data-entry',
    category: 'responder',
    requiresAuth: true,
    roles: ['lgu', 'fo', 'co', 'admin']
  },
  {
    id: 'field-reports',
    title: 'Field Reports',
    description: 'Create and submit field assessment reports and damage evaluations.',
    icon: MapPin,
    href: '/dashboard/field-reports',
    category: 'responder',
    requiresAuth: true,
    roles: ['responder', 'fo', 'co', 'admin']
  },
  {
    id: 'team-coordination',
    title: 'Team Coordination',
    description: 'Coordinate with response teams, assign tasks, and track deployment status.',
    icon: UserPlus,
    href: '/dashboard/coordination',
    category: 'responder',
    requiresAuth: true,
    roles: ['fo', 'co', 'admin']
  },
  
  // Reports & Analytics
  {
    id: 'analytics-dashboard',
    title: 'Analytics Dashboard',
    description: 'View comprehensive analytics, trends, and performance metrics for disaster response.',
    icon: BarChart3,
    href: '/dashboard/analytics',
    category: 'reports',
    requiresAuth: true,
    roles: ['fo', 'co', 'admin']
  },
  {
    id: 'report-generator',
    title: 'Report Generator',
    description: 'Generate custom reports for incidents, evacuations, and assistance distribution.',
    icon: Download,
    href: '/reports/generator',
    category: 'reports',
    requiresAuth: true,
    roles: ['fo', 'co', 'admin']
  },
  {
    id: 'data-search',
    title: 'Data Search',
    description: 'Search and filter historical data across all incidents and response operations.',
    icon: Search,
    href: '/dashboard/search',
    category: 'reports',
    requiresAuth: true,
    roles: ['fo', 'co', 'admin']
  },
  
  // Admin Access Items
  {
    id: 'user-management',
    title: 'User Management',
    description: 'Manage user accounts, roles, and permissions for the DROMIC-IS system.',
    icon: Settings,
    href: '/dashboard/users',
    category: 'admin',
    requiresAuth: true,
    roles: ['admin', 'super_admin']
  }
];

export const recentActivities: RecentActivity[] = [
  {
    id: 'activity-001',
    type: 'incident',
    title: 'New Flood Incident Reported',
    description: 'Flash flooding reported in Marikina City, NCR. Emergency response activated.',
    timestamp: new Date('2025-01-09T14:30:00'),
    region: 'NCR',
    status: 'active'
  },
  {
    id: 'activity-002',
    type: 'report',
    title: 'Situation Report Generated',
    description: 'Weekly situation report for Region VIII completed and published.',
    timestamp: new Date('2025-01-09T12:15:00'),
    region: 'Region VIII',
    status: 'completed'
  },
  {
    id: 'activity-003',
    type: 'registration',
    title: 'New Responder Registered',
    description: '5 new emergency responders registered in Davao Region.',
    timestamp: new Date('2025-01-09T10:45:00'),
    region: 'Region XI',
    status: 'completed'
  },
  {
    id: 'activity-004',
    type: 'update',
    title: 'Evacuation Center Status Updated',
    description: 'Capacity and occupancy data updated for 12 evacuation centers in Albay.',
    timestamp: new Date('2025-01-09T09:20:00'),
    region: 'Region V',
    status: 'completed'
  },
  {
    id: 'activity-005',
    type: 'incident',
    title: 'Landslide Monitoring',
    description: 'Landslide risk assessment ongoing in South Cotabato mountainous areas.',
    timestamp: new Date('2025-01-09T08:30:00'),
    region: 'Region XII',
    status: 'pending'
  },
  {
    id: 'activity-006',
    type: 'report',
    title: 'Damage Assessment Completed',
    description: 'Post-typhoon damage assessment report finalized for Cebu Province.',
    timestamp: new Date('2025-01-08T16:45:00'),
    region: 'Region VII',
    status: 'completed'
  }
];

export const getQuickAccessByCategory = (category: QuickAccessItem['category']): QuickAccessItem[] => {
  return quickAccessItems.filter(item => item.category === category);
};

export const getQuickAccessByRole = (userRole?: string): QuickAccessItem[] => {
  if (!userRole) {
    return quickAccessItems.filter(item => !item.requiresAuth);
  }
  
  return quickAccessItems.filter(item => {
    if (!item.requiresAuth) return true;
    if (!item.roles) return false;
    return item.roles.includes(userRole);
  });
};

export const getRecentActivitiesByRegion = (region?: string): RecentActivity[] => {
  if (!region) return recentActivities;
  return recentActivities.filter(activity => activity.region === region);
};

export const getRecentActivitiesByType = (type: RecentActivity['type']): RecentActivity[] => {
  return recentActivities.filter(activity => activity.type === type);
};

export const getLatestActivities = (limit: number = 5): RecentActivity[] => {
  return recentActivities
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
    .slice(0, limit);
};