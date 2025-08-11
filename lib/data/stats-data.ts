export interface StatCard {
  title: string;
  value: number;
  unit: string;
  trend?: 'up' | 'down' | 'stable';
  icon: string;
  description?: string;
  lastUpdated?: Date;
}

export interface DashboardStats {
  activeIncidents: StatCard;
  totalEvacuees: StatCard;
  reliefGoodsDistributed: StatCard;
  responseTeamsDeployed: StatCard;
}

export const dashboardStats: DashboardStats = {
  activeIncidents: {
    title: "Active Incidents",
    value: 23,
    unit: "incidents",
    trend: "down",
    icon: "AlertTriangle",
    description: "Currently monitored disaster incidents across all regions",
    lastUpdated: new Date('2024-01-15T14:30:00Z')
  },
  totalEvacuees: {
    title: "Total Evacuees Assisted",
    value: 45672,
    unit: "individuals",
    trend: "stable",
    icon: "Users",
    description: "People currently in evacuation centers nationwide",
    lastUpdated: new Date('2024-01-15T14:25:00Z')
  },
  reliefGoodsDistributed: {
    title: "Relief Goods Distributed",
    value: 128450,
    unit: "packages",
    trend: "up",
    icon: "Package",
    description: "Food and non-food items distributed this month",
    lastUpdated: new Date('2024-01-15T14:20:00Z')
  },
  responseTeamsDeployed: {
    title: "Response Teams Deployed",
    value: 89,
    unit: "teams",
    trend: "up",
    icon: "Shield",
    description: "Emergency response teams currently active in the field",
    lastUpdated: new Date('2024-01-15T14:15:00Z')
  }
};

export const getStatCards = (): StatCard[] => {
  return Object.values(dashboardStats);
};

export const getStatByKey = (key: keyof DashboardStats): StatCard => {
  return dashboardStats[key];
};

export const formatStatValue = (value: number): string => {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  } else if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }
  return value.toLocaleString();
};

export const getTrendIcon = (trend?: 'up' | 'down' | 'stable'): string => {
  switch (trend) {
    case 'up':
      return 'TrendingUp';
    case 'down':
      return 'TrendingDown';
    case 'stable':
    default:
      return 'Minus';
  }
};

export const getTrendColor = (trend?: 'up' | 'down' | 'stable'): string => {
  switch (trend) {
    case 'up':
      return 'text-green-600';
    case 'down':
      return 'text-red-600';
    case 'stable':
    default:
      return 'text-gray-600';
  }
};